#!/usr/bin/env node
/**
 * sync.js — HelloGitHub 数据同步器
 * ------------------------------------------------------------------
 * 作用：从原站公开 API 拉取最新数据，转换成克隆站的数据结构，
 *      生成 data-live.js（网页加载时优先使用，实现"原站更新我自动同步"）。
 *
 * 用法：
 *   node sync.js            # 单次同步
 *   node sync.js --quiet    # 静默模式（定时调用时用）
 *
 * 依赖：Node.js 18+（内置 fetch，无需安装任何包）
 * 说明：原站 API 有 CORS 白名单，浏览器端无法直连，故用 Node 在服务端同步。
 * ==================================================================
 */

const fs = require('fs');
const path = require('path');

const API = 'https://api.hellogithub.com/v1';
const CDN = 'https://img.hellogithub.com';       // 图片 CDN（头像/封面）
const AVATAR_DIR = path.join(__dirname, 'assets', 'avatars');  // 本地头像缓存
const OUT = path.join(__dirname, 'data-live.js');
const QUIET = process.argv.includes('--quiet');
const TIMEOUT = 15000;          // 单次请求超时
const MAX_PAGES = 20;           // 最多拉取页数（20条/页，上限400个项目）
const UA = 'Mozilla/5.0 (compatible; HelloGitHub-Clone-Sync/1.0)';

const log = (...a) => { if (!QUIET) console.log(...a); };

/** 带超时的 fetch JSON */
async function fetchJSON(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** 把 API 项目转换为站点数据结构 */
function toRepo(d) {
  const full = d.full_name || '';
  const [author, name] = full.split('/');
  const lang = d.primary_lang || 'Other';
  // 原站语义：clicks_total=浏览量(Views)，comment_total=讨论数，均非 GitHub star/fork
  const views = Number(d.clicks_total) || 0;
  // 用更新时间推算"几天前"
  const days = d.updated_at
    ? Math.max(0, Math.floor((Date.now() - new Date(d.updated_at).getTime()) / 86400000))
    : 0;
  return {
    name: d.name || name || full,
    owner: d.author || author || 'unknown',
    desc: d.title || d.summary || '暂无描述',
    lang,
    stars: views,                       // 内部沿用 stars 字段名承载浏览量（前端已标注为 Views）
    starText: views >= 1000 ? (views / 1000).toFixed(1) + 'k' : String(views),
    forks: Number(d.comment_total) || 0, // 内部沿用 forks 字段名承载讨论数（前端已标注为讨论）
    days,
    avatar: avatarFor(lang),
    avatarUrl: d.author_avatar_path ? (CDN + d.author_avatar_path) : '',  // 真实头像（CDN）
    color: d.lang_color || '#9aa4b2',
    tags: lang ? [lang] : []
  };
}

/** 根据语言给个头像 emoji（纯展示用） */
function avatarFor(lang) {
  const map = {
    Python: '🐍', JavaScript: '🟨', TypeScript: '🔷', Java: '☕', Go: '🐹',
    Rust: '🦀', 'C++': '⚙️', C: '🔧', Kotlin: '🅺', PHP: '🐘', Swift: '🕊️',
    Dart: '🎯', Vue: '🟢', Shell: '🐚', HTML: '📄', CSS: '🎨', Ruby: '💎',
    'ML & Data Science': '📊', Other: '📦'
  };
  return map[lang] || '📦';
}

/** 下载头像到本地缓存（失败静默跳过，前端会降级到 emoji） */
async function downloadAvatars(repos) {
  try { fs.mkdirSync(AVATAR_DIR, { recursive: true }); } catch (e) { return 0; }
  const queue = repos.filter((r) => r.avatarUrl).slice();
  let saved = 0;
  async function worker() {
    while (queue.length) {
      const r = queue.shift();
      const ext = path.extname(new URL(r.avatarUrl).pathname) || '.png';
      const file = path.join(AVATAR_DIR, r.owner + '_' + r.name + ext);
      try {
        if (fs.existsSync(file)) { saved++; continue; }
        const res = await fetch(r.avatarUrl, {
          headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(TIMEOUT)
        });
        if (!res.ok) continue;
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(file, buf);
        r.avatarLocal = `assets/avatars/${encodeURIComponent(r.owner + '_' + r.name + ext)}`;
        saved++;
      } catch (e) { /* 单张失败跳过 */ }
    }
  }
  await Promise.all(Array.from({ length: 8 }, () => worker()));
  return saved;
}

/** 拉取所有项目（分页） */
async function fetchRepos() {
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `${API}/?sort_by=featured&page=${page}&rank_by=newest&tid=all`;
    const data = await fetchJSON(url);
    if (!data.success || !Array.isArray(data.data)) break;
    all.push(...data.data.map(toRepo));
    log(`  · 第 ${page} 页：${data.data.length} 条${data.has_more ? '' : '（末页）'}`);
    if (!data.has_more) break;
  }
  return all;
}

/** 拉取标签 */
async function fetchTags() {
  const data = await fetchJSON(`${API}/tag/`);
  if (!data.success || !Array.isArray(data.data)) return null;
  const emoji = {
    Python: '🐍', Java: '☕', 'C++': '⚙️', JavaScript: '🟨', TypeScript: '🔷',
    Go: '🐹', Rust: '🦀', PHP: '🐘', Kotlin: '🅺', Swift: '🕊️', Dart: '🎯'
  };
  return data.data.slice(0, 12).map((t) => ({
    name: t.name,
    count: 0, // API 未返回数量，展示用
    emoji: emoji[t.name] || '🔖'
  }));
}

/** 拉取站点统计 */
async function fetchStats() {
  const data = await fetchJSON(`${API}/stats/`);
  if (!data.success) return null;
  return { repoTotal: data.repo_total, userTotal: data.user_total };
}

/** 拉取文章（分页，最多 5 页 / 50 篇） */
async function fetchArticles() {
  const all = [];
  for (let page = 1; page <= 5; page++) {
    const data = await fetchJSON(`${API}/article/?sort_by=last&page=${page}`);
    if (!data.success || !Array.isArray(data.data) || !data.data.length) break;
    all.push(...data.data.map((a) => ({
      title: a.title || '无标题',
      author: a.author || 'HelloGitHub',
      date: (a.publish_at || a.created_at || '').slice(0, 10),
      category: a.is_original ? '原创' : '分享',
      views: Number(a.clicks_count) || 0,
      read: Math.max(1, Math.round((Number(a.pv_count) || 0) / 2000)),
      emoji: a.is_hot ? '🔥' : '📰',
      aid: a.aid || ''
    })));
    log(`  · 文章第 ${page} 页：${data.data.length} 篇${data.has_more ? '' : '（末页）'}`);
    if (!data.has_more) break;
  }
  return all;
}

/** 并发控制拉取每期"完整版"清单（分类+star/fork+描述）：仅最近若干期，控制体积 */
async function fetchVolumeFull(nums) {
  const results = {};           // { 期号: [{category, items:[{name,full_name,stars,forks,desc}]}] }
  const queue = [...nums];
  const CONCURRENCY = 6;
  async function worker() {
    while (queue.length) {
      const num = queue.shift();
      try {
        const data = await fetchJSON(`${API}/periodical/volume/?num=${num}`);
        if (data.success && Array.isArray(data.data)) {
          results[num] = data.data.map((c) => ({
            category: c.category_name,
            items: (c.items || []).map((it) => ({
              name: it.name || '',
              full_name: it.full_name || '',
              stars: Number(it.stars) || 0,
              starText: (Number(it.stars) || 0) >= 1000
                ? ((Number(it.stars) / 1000).toFixed(1) + 'k') : String(Number(it.stars) || 0),
              forks: Number(it.forks) || 0,
              desc: (it.description || '').slice(0, 90),
              image: it.image_path ? (CDN + it.image_path) : ''   // 真实封面（外链，前端降级）
            }))
          }));
        }
      } catch (e) { /* 单期失败留空，前端降级到 bullets */ }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  return results;
}

/** 并发控制拉取每期项目清单（bullets）：全 128 期 */
async function fetchVolumeBullets(nums) {
  const results = {};           // { 期号: [项目...] }
  const queue = [...nums];
  const CONCURRENCY = 8;        // 并发数，实测稳定
  async function worker() {
    while (queue.length) {
      const num = queue.shift();
      try {
        const data = await fetchJSON(`${API}/periodical/volume/bullets/?num=${num}`);
        if (data.success && Array.isArray(data.data)) {
          results[num] = data.data.map((b) => {
            const full = b.full_name || '';
            const [owner, name] = full.split('/');
            return {
              full_name: full,
              owner: owner || '',
              name: name || full,
              title: b.title || b.title_en || '',
              langColor: b.lang_color || '#9aa4b2'
            };
          });
        }
      } catch (e) {
        // 单期失败不影响整体：该期清单留空，前端降级显示
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  return results;
}

/** 拉取月刊期数（真实期号 + 时间，转换为展示结构） */
async function fetchVolumes() {
  const data = await fetchJSON(`${API}/periodical/`);
  if (!data.success || !Array.isArray(data.volumes)) return null;
  const palette = ['#d4af37', '#38bdf8', '#f97316', '#10b981', '#8b5cf6', '#ec4899'];
  const vols = data.volumes.map((v, i) => {
    const d = new Date(v.lastmod);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return {
      vol: 'Vol.' + v.num,
      date: ym,
      num: v.num,
      title: `ShenJiGitHub 第 ${v.num} 期`,
      desc: `本期精选入门级、有趣实用的开源项目，涵盖多个编程语言与领域。`,
      color: palette[i % palette.length]
    };
  });

  // 拉取全 128 期精简清单（项目名/标题/语言色）
  log(`  拉取 ${vols.length} 期项目清单…`);
  const bullets = await fetchVolumeBullets(vols.map((v) => v.num));
  // 最近 24 期额外拉"完整版"（分类 + 真实 star/fork + 描述），控制体积
  const recentNums = vols.slice(0, 24).map((v) => v.num);
  log(`  拉取最近 ${recentNums.length} 期完整版（分类/star/fork）…`);
  const full = await fetchVolumeFull(recentNums);
  vols.forEach((v) => {
    const items = bullets[v.num] || [];
    v.items = items.map((b) => b.name);       // 供卡片标签展示
    v.itemCount = items.length;
    v.hasFull = !!full[v.num];                // 是否有完整版数据
  });
  return { vols, bullets, full };
}

/** 生成 data-live.js 内容 */
function buildFile(repos, tags, stats, articles, volumes, volumeItems, volumeFull) {
  const now = new Date();
  const stamp = now.toLocaleString('zh-CN', { hour12: false });
  const iso = now.toISOString();
  return `/* ============================================================
 * data-live.js — 由 sync.js 自动生成，请勿手动修改
 * 同步时间：${stamp} (${iso})
 * 数据来源：https://api.hellogithub.com/v1
 * 项目：${repos.length} | 文章：${articles.length} | 月刊：${volumes.length} 期 / ${Object.keys(volumeItems || {}).length} 期清单
 * ============================================================ */
var LIVE_SYNC_TIME = ${JSON.stringify(stamp)};
var LIVE_SYNC_ISO = ${JSON.stringify(iso)};
var LIVE_STATS = ${JSON.stringify(stats || { repoTotal: null, userTotal: null })};
var LIVE_REPOS = ${JSON.stringify(repos, null, 2)};
var LIVE_TAGS = ${JSON.stringify(tags || [], null, 2)};
var LIVE_ARTICLES = ${JSON.stringify(articles, null, 2)};
var LIVE_VOLUMES = ${JSON.stringify(volumes, null, 2)};
var LIVE_VOLUME_ITEMS = ${JSON.stringify(volumeItems || {}, null, 2)};
var LIVE_VOLUME_FULL = ${JSON.stringify(volumeFull || {}, null, 2)};
`;
}

/** 主流程 */
async function main() {
  const t0 = Date.now();
  log('=== HelloGitHub 数据同步开始 ===');
  log('时间：' + new Date().toLocaleString('zh-CN', { hour12: false }));

  try {
    log('拉取项目列表…');
    const repos = await fetchRepos();
    if (!repos.length) throw new Error('项目列表为空，同步中止');

    log('下载项目头像到本地（离线可用）…');
    const avatarCount = await downloadAvatars(repos);
    log(`  已缓存 ${avatarCount} 张头像`);

    log('拉取标签…');
    const tags = await fetchTags().catch((e) => { log('  标签拉取失败，保留内置：', e.message); return null; });

    log('拉取站点统计…');
    const stats = await fetchStats().catch((e) => { log('  统计拉取失败，保留内置：', e.message); return null; });

    log('拉取文章列表…');
    const articles = await fetchArticles().catch((e) => { log('  文章拉取失败，保留内置：', e.message); return []; });

    log('拉取月刊期数 + 全期项目清单…');
    const volResult = await fetchVolumes().catch((e) => { log('  月刊拉取失败，保留内置：', e.message); return null; });
    const volumes = volResult ? volResult.vols : [];
    const volumeItems = volResult ? volResult.bullets : {};
    const volumeFull = volResult ? volResult.full : {};

    // 原子写入：先写临时文件再改名，避免写入中途断电导致文件损坏
    const tmp = OUT + '.tmp';
    fs.writeFileSync(tmp, buildFile(repos, tags, stats, articles, volumes, volumeItems, volumeFull), 'utf8');
    fs.renameSync(tmp, OUT);

    log(`✅ 同步完成：${repos.length} 项目 / ${articles.length} 文章 / ${volumes.length} 期月刊（${Object.keys(volumeItems).length} 期清单 / ${Object.keys(volumeFull).length} 期完整版），耗时 ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    log('   输出：' + OUT);
  } catch (e) {
    // 同步失败时保留旧的 data-live.js，网页仍能显示上次成功的数据
    console.error('❌ 同步失败：' + e.message);
    console.error('   已保留上一次成功同步的数据，网页可正常使用。');
    if (!QUIET) process.exitCode = 1;
  }
}

main();
