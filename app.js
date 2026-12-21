/* ============================================================
 * app.js — ShenJiGitHub 全功能 SPA
 * 路由：hash 路由；存储：localStorage（含 file:// 降级内存存储）
 * 所有功能纯前端实现，双击 index.html 即可使用。
 * ============================================================ */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 存储封装（file:// 下降级内存） ---------- */
  const memory = {};
  const store = {
    get(k, def) {
      try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); }
      catch (_) { return k in memory ? memory[k] : def; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); }
      catch (_) { memory[k] = v; }
    }
  };

  /* ---------- 图标 ---------- */
  const I = {
    star: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
    fork: '<svg class="icon" viewBox="0 0 24 24"><circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7M12 13v4"/></svg>',
    views: '<svg class="icon" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    comments: '<svg class="icon" viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/></svg>',
    clock: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    bookmark: '<svg class="icon" viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>',
    edit: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    refresh: '<svg class="icon" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/></svg>',
    trash: '<svg class="icon" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>'
  };

  /* ---------- 全局状态 ---------- */
  const state = {
    tab: 'newest',
    keyword: '',
    tag: '',
    rankType: 'monthly',
    articleCat: '全部',
    recommendSeed: 0,
    user: store.get('hg_user', null)
  };

  /* ---------- 站主联系方式（真实码图，替换原站假二维码） ---------- */
  const CONTACT_EMAIL = '744556604@qq.com';
  const CONTACT_QS = [
    { key: 'reward', file: 'reward.jpg', title: '赞赏码', label: '扫码赞赏 · 支持创作' },
    { key: 'wechat', file: 'wechat.jpg', title: '微信', label: '扫码添加微信好友' },
    { key: 'xiaohongshu', file: 'xiaohongshu.jpg', title: '小红书', label: '小红书号：JY0000413' }
  ];

  /* ---------- Toast ---------- */
  function toast(msg, ms = 2200) {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; }, ms - 200);
    setTimeout(() => el.remove(), ms);
  }

  /* ---------- 弹窗 ---------- */
  function openModal(html) {
    $('#modalRoot').innerHTML = html;
    $('#modalRoot').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    $('#modalRoot').hidden = true;
    $('#modalRoot').innerHTML = '';
    document.body.style.overflow = '';
  }
  function modalShell(title, inner, wide = false) {
    return `<div class="modal ${wide ? 'wide' : ''}">
      <button class="modal-close" data-act="closeModal" aria-label="关闭">&times;</button>
      <h2>${title}</h2>${inner}</div>`;
  }

  /* ---------- 通用片段 ---------- */
  /** 真实头像：优先本地缓存 → CDN → emoji 三级降级 */
  function avatarHtml(r, extraClass = '') {
    const bg = `background:linear-gradient(135deg,${r.color || '#d4af37'},${(r.color || '#d4af37')}aa)`;
    const emoji = r.avatar || '📦';
    const local = r.avatarLocal;
    const cdn = r.avatarUrl;
    if (!local && !cdn) return `<div class="repo-avatar ${extraClass}" style="${bg}">${emoji}</div>`;
    // onerror 逐级降级：本地失败→CDN，CDN失败→emoji（用 data 属性记录当前级别）
    const start = local || cdn;
    const onerror = `var img=this;if(img.dataset.lvl!=='cdn'&&'${esc(cdn)}'){img.dataset.lvl='cdn';img.src='${esc(cdn)}'}else{img.style.display='none';img.nextElementSibling.style.display='grid'}`;
    return `<div class="repo-avatar ${extraClass}" style="${bg};position:relative;overflow:hidden">
      <img src="${esc(start)}" alt="" data-lvl="${local ? 'local' : 'cdn'}" onerror="${onerror}"
           style="width:100%;height:100%;object-fit:cover;display:block;position:absolute;inset:0">
      <span style="display:none;place-items:center;width:100%;height:100%">${emoji}</span>
    </div>`;
  }

  function repoCard(r, i = 0) {
    const saved = store.get('hg_saved', []).includes(r.name);
    return `<article class="repo-card" style="animation-delay:${Math.min(i * 16, 280)}ms">
      ${avatarHtml(r)}
      <div class="repo-body">
        <div class="repo-title-row">
          <a href="https://github.com/${esc(r.owner)}/${esc(r.name)}" data-external="${esc(r.owner + '/' + r.name)}" class="repo-name">${esc(r.name)}</a>
          <span class="repo-owner">${esc(r.owner)}</span>
        </div>
        <p class="repo-desc" data-act="repoDetail" data-name="${esc(r.name)}" title="查看详情">${esc(r.desc)}</p>
        <div class="repo-meta" data-act="repoDetail" data-name="${esc(r.name)}" title="查看详情">
          <span class="meta-item"><span class="lang-dot" style="background:${LANG_COLORS[r.lang] || LANG_COLORS.Other}"></span>${esc(r.lang)}</span>
          <span class="meta-item" title="浏览量">${I.views}${esc(r.starText)}</span>
          <span class="meta-item" title="讨论数">${I.comments}${r.forks}</span>
          <span class="meta-item">${I.clock}${r.days} 天前</span>
        </div>
      </div>
      <button class="repo-bookmark ${saved ? 'saved' : ''}" data-act="bookmark" data-name="${esc(r.name)}" title="${saved ? '取消收藏' : '收藏'}">${I.bookmark}</button>
    </article>`;
  }

  function pageHeader(emoji, title, desc) {
    return `<div class="page-header"><h1><span class="header-emoji">${emoji}</span>${title}</h1><p>${desc}</p></div>`;
  }

  function filterRepos() {
    let list = REPOS.slice();
    switch (state.tab) {
      case 'monthly': list = list.filter((r) => r.days <= 30); break;
      case 'yearly': list = list.filter((r) => r.days <= 365); break;
      case 'featured': list = list.filter((r) => r.stars >= 2800); break;
    }
    if (state.keyword) {
      const kw = state.keyword.toLowerCase();
      list = list.filter((r) => [r.name, r.owner, r.desc, r.lang].join(' ').toLowerCase().includes(kw));
    }
    if (state.tag) {
      const t = state.tag.toLowerCase();
      list = list.filter((r) => {
        const hay = [r.name, r.desc, r.lang, (r.tags || []).join(' ')].join(' ').toLowerCase();
        if (t === 'ai' || t === 'nlp' || t === 'ml & data science')
          return /ai|智能|模型|agent|learning|gpt|claude|nlp/i.test(hay);
        return hay.includes(t);
      });
    }
    return list;
  }

  /* ============================================================
   * 视图：首页
   * ============================================================ */
  function viewHome() {
    const list = filterRepos();
    const recs = [...REPOS].sort(() => Math.random() - .5).slice(0, 3);
    return `<div class="home-layout">
      <aside class="sidebar-left">
        <div class="side-card">
          <div class="side-head"><h3>热门标签</h3>
            <a href="#/profile" class="side-link">${I.edit}管理</a></div>
          <ul class="tag-list">${TAGS.map((t) => `
            <li class="tag-item ${state.tag === t.name ? 'active' : ''}" data-act="tag" data-tag="${esc(t.name)}">
              <span class="tag-emoji">${t.emoji}</span>
              <span class="tag-name">${esc(t.name)}</span>
              <span class="tag-count">${t.count}</span>
            </li>`).join('')}</ul>
        </div>
        <div class="side-footnote"><p>发现有趣、入门级的开源项目</p></div>
      </aside>

      <section class="content">
        <div class="feed-tabs" id="feedTabs">
          ${[['newest','最新'],['monthly','月度'],['yearly','年度'],['featured','精选'],['all','全部']]
            .map(([k, label]) => `<button class="feed-tab ${state.tab === k ? 'active' : ''}" data-act="tab" data-tab="${k}">${label}</button>`).join('')}
        </div>
        <div class="repo-list" id="repoList">
          ${list.length ? list.map(repoCard).join('') : emptyState('🔍', '没有找到匹配的项目', '换个关键词或标签试试吧')}
        </div>
        <div class="feed-bottom"><span>到底啦！登录可查看更多内容</span>
          <button class="btn btn-outline-gold btn-sm" data-act="login">立即登录</button></div>
      </section>

      <aside class="sidebar-right">
        <div class="side-card login-card">
          ${state.user
            ? `<p class="login-tip">欢迎回来，<b style="color:var(--gold-light)">${esc(state.user.name)}</b></p>
               <a href="#/profile" class="btn btn-gold btn-block">我的主页</a>`
            : `<p class="login-tip">加入 ShenJiGitHub 社区</p>
               <button class="btn btn-gold btn-block" data-act="login">登录 / 注册</button>`}
        </div>
        <div class="side-card">
          <div class="recommend-head"><h3>推荐项目</h3>
            <button class="change-btn" data-act="changeRec">${I.refresh}换一换</button></div>
          ${recs.map((r) => `<div class="recommend-item">
            <span class="r-emoji">${r.avatar}</span>
            <div class="r-info"><div class="r-name">${esc(r.name)}</div>
              <div class="r-desc">${esc(r.desc)}</div></div>
            <a href="https://github.com/${esc(r.owner)}/${esc(r.name)}" data-external="${esc(r.owner + '/' + r.name)}" style="color:var(--gold)">↗</a>
          </div>`).join('')}
        </div>
        <div class="side-card coffee-card">
          <div class="coffee-head"><span class="coffee-emoji">☕</span>
            <div><strong>支持作者</strong><p>扫码赞赏 · 关注作者</p></div></div>
          <div class="contact-tabs" id="contactTabs">
            ${CONTACT_QS.map((q, i) => `<button class="contact-tab${i === 0 ? ' active' : ''}" data-qr="${q.key}">${esc(q.title)}</button>`).join('')}
          </div>
          <div class="qr-real"><img id="contactQrImg" src="./assets/qr/${CONTACT_QS[0].file}" alt="${esc(CONTACT_QS[0].title)}" /></div>
          <p class="qr-caption" id="contactQrCaption">${esc(CONTACT_QS[0].label)}</p>
          <a class="contact-mail" href="mailto:${CONTACT_EMAIL}">✉ ${CONTACT_EMAIL}</a>
          <div class="sponsor-logos">${SPONSORS.map((s) => `<span class="sp-logo">${esc(s.name)}</span>`).join('')}</div>
        </div>
        <div class="side-card about-card">
          <div class="about-stats">
            <div class="stat"><span class="stat-num">${LIVE_STATS_APPLIED ? (LIVE_STATS_APPLIED.userTotal / 10000).toFixed(1) + 'w' : '7.1w'}</span><span class="stat-label">用户总数</span></div>
            <div class="stat"><span class="stat-num">${LIVE_STATS_APPLIED ? LIVE_STATS_APPLIED.repoTotal : '4567'}</span><span class="stat-label">开源项目</span></div>
          </div>
          <h3 class="about-title">关于本站</h3>
          <p class="about-desc">ShenJiGitHub 是一个发现和分享有趣、入门级开源项目的平台。希望大家能够在这里找到编程的快乐、轻松搞定问题的技术方案、大呼过瘾的开源神器，顺其自然地开启开源之旅。</p>
          ${LIVE_SYNC_APPLIED ? `<div class="sync-badge" title="数据由 sync.js 自动同步">🔄 数据更新于 ${esc(LIVE_SYNC_APPLIED)}</div>` : ''}
        </div>
        <div class="side-card links-card">
          <div class="link-grid">
            <a href="#/feedback">问题反馈</a><a href="#/feedback">商务合作</a>
            <a href="#/links">友情链接</a><a href="#/feedback">用户协议</a>
            <a href="https://github.com/junyi413/hellogithub-dark" data-external="社区源码">社区源码</a><a href="#/">站点地图</a>
          </div>
        </div>
        <div class="footer-meta"><p>© 2027 靐神☯机▪SHENJI</p></div>
      </aside>
    </div>`;
  }

  function emptyState(emoji, title, sub) {
    return `<div class="empty-state"><span class="empty-emoji">${emoji}</span><h3>${title}</h3><p>${sub}</p></div>`;
  }

  /* ============================================================
   * 视图：月刊
   * ============================================================ */
  function viewPeriodical() {
    return `${pageHeader('📖', '开源月刊', `每月精选有趣、入门级的开源项目 · 共 ${PERIODICALS.length} 期（实时同步）`)}
      <div class="periodical-grid">
      ${PERIODICALS.map((p) => `<div class="periodical-card" data-act="periodical" data-vol="${esc(p.vol)}">
        <div class="periodical-cover" style="background:linear-gradient(135deg,${p.color},#1a1a1a)">
          <span class="cover-date">${esc(p.date)}</span><span class="cover-vol">${esc(p.vol)}</span>
        </div>
        <div class="periodical-body"><h3>${esc(p.title)}</h3>
          <p>${p.itemCount ? `本期收录 <b style="color:var(--gold)">${p.itemCount}</b> 个开源项目 · ${esc(p.date)}` : esc(p.desc)}</p>
          ${p.items && p.items.length
            ? `<div class="p-items">${p.items.slice(0, 3).map((n) => `<span class="p-item-tag">${esc(n)}</span>`).join('')}${p.itemCount > 3 ? `<span class="p-item-tag">+${p.itemCount - 3}</span>` : ''}</div>`
            : `<div class="p-items"><span class="p-item-tag">📅 ${esc(p.date)} 发布</span></div>`}
        </div></div>`).join('')}
      </div>`;
  }

  /* ============================================================
   * 视图：榜单
   * ============================================================ */
  function viewRank() {
    let list = REPOS.slice();
    if (state.rankType === 'monthly') list = list.filter((r) => r.days <= 30);
    if (state.rankType === 'yearly') list = list.filter((r) => r.days <= 365);
    list.sort((a, b) => b.stars - a.stars);
    return `${pageHeader('🏆', '开源榜单', '根据热度与浏览数排名的优秀开源项目。')}
      <div class="section-bar"><div class="chip-row">
        ${[['monthly','月度榜'],['yearly','年度榜'],['all','总榜']].map(([k, l]) =>
          `<button class="chip ${state.rankType === k ? 'active' : ''}" data-act="rankType" data-type="${k}">${l}</button>`).join('')}
      </div></div>
      <div class="rank-list">
      ${list.map((r, i) => {
        const numClass = i === 0 ? 'top1' : i === 1 ? 'top2' : i === 2 ? 'top3' : 'normal';
        return `<div class="rank-row">
          <div class="rank-num ${numClass}">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + (i + 1)}</div>
          ${avatarHtml(r)}
          <div class="rank-main"><div class="r-name">${esc(r.name)} <span style="color:var(--text-3);font-weight:400;font-size:12px">${esc(r.owner)}</span></div>
            <div class="r-desc">${esc(r.desc)}</div></div>
          <div class="rank-stars" title="浏览量">${I.views}${esc(r.starText)}</div>
        </div>`;
      }).join('')}
      </div>`;
  }

  /* ============================================================
   * 视图：文章
   * ============================================================ */
  function viewArticle() {
    const cats = ['全部', ...Array.from(new Set(ARTICLES.map((a) => a.category)))];
    if (!cats.includes(state.articleCat)) state.articleCat = '全部';
    const list = state.articleCat === '全部' ? ARTICLES : ARTICLES.filter((a) => a.category === state.articleCat);
    const fmtViews = (v) => Number(v) >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(v);
    return `${pageHeader('📰', '技术文章', '优质技术文章与开源故事，数据实时同步自开源社区。')}
      <div class="section-bar"><div class="chip-row">
        ${cats.map((c) => `<button class="chip ${state.articleCat === c ? 'active' : ''}" data-act="articleCat" data-cat="${c}">${c}</button>`).join('')}
      </div></div>
      <div class="article-grid">
      ${list.map((a) => `<div class="article-card"
        ${a.aid ? `data-external="https://hellogithub.com/article/${esc(a.aid)}"` : `data-act="article" data-title="${esc(a.title)}"`}>
        <div class="article-top"><div class="article-emoji">${a.emoji}</div>
          <span class="article-cat">${esc(a.category)}</span></div>
        <h3>${esc(a.title)}</h3>
        <div class="article-meta"><span>✍️ ${esc(a.author)}</span><span>📅 ${esc(a.date)}</span>
          <span>👀 ${fmtViews(a.views)}</span><span>⏱️ ${a.read} 分钟</span></div>
      </div>`).join('')}
      </div>`;
  }

  /* ============================================================
   * 视图：搜索
   * ============================================================ */
  function viewSearch() {
    const q = state.keyword;
    const kw = q.toLowerCase();
    const list = q ? REPOS.filter((r) => [r.name, r.owner, r.desc, r.lang, (r.tags || []).join(' ')]
      .join(' ').toLowerCase().includes(kw)) : [];
    return `${pageHeader('🔎', '搜索结果', q ? `关于「<b style="color:var(--gold-light)">${esc(q)}</b>」的项目，共 ${list.length} 个` : '在上方搜索框输入关键词搜索开源项目')}
      <div class="repo-list">
      ${list.length ? list.map(repoCard).join('') : (q ? emptyState('😕', '没有找到相关项目', '试试其他关键词，如 AI、Python、Rust') : emptyState('🔍', '开始搜索', '输入关键词发现有趣的开源项目'))}
      </div>`;
  }

  /* ============================================================
   * 视图：提交项目
   * ============================================================ */
  function viewSubmit() {
    return `${pageHeader('🚀', '提交项目', '推荐或自荐开源项目，通过审核后会在首页展示。')}
      <div class="form-card"><form id="submitForm" class="form-grid" novalidate>
        <div class="field">
          <label>项目地址 <span class="req">*</span></label>
          <input type="text" id="fUrl" placeholder="https://github.com/owner/repo" />
          <div class="hint">👆 仅接受 GitHub 上的开源项目（https://github.com 开头）</div>
          <div class="err" id="eUrl"></div>
        </div>
        <div class="field">
          <label>标题 <span class="req">*</span></label>
          <input type="text" id="fTitle" placeholder="标题：请用一句话介绍项目" />
          <div class="counter" id="cTitle">0 / 50</div><div class="err" id="eTitle"></div>
        </div>
        <div class="field">
          <label>描述 <span class="req">*</span></label>
          <textarea id="fDesc" placeholder="描述：请从它是什么、解决了什么痛点等方面介绍项目……"></textarea>
          <div class="counter" id="cDesc">0 / 300</div><div class="err" id="eDesc"></div>
        </div>
        <div class="form-actions">
          <a href="#/submissions" class="btn btn-ghost">审核进度</a>
          <button type="submit" class="btn btn-gold">提交</button>
        </div>
      </form></div>`;
  }

  /* ============================================================
   * 视图：审核进度
   * ============================================================ */
  function viewSubmissions() {
    const subs = store.get('hg_submissions', []);
    return `${pageHeader('📋', '审核进度', '查看你提交项目的审核状态。')}
      <div class="info-card"><h3>我的提交 <span class="badge wait">共 ${subs.length} 条</span></h3>
      ${subs.length ? `<ul class="simple-list">${subs.map((s) => `
        <li><div><b>${esc(s.title)}</b><div class="muted">${esc(s.url)} · ${esc(s.time)}</div></div>
          <span class="badge ${s.status === '通过' ? 'pass' : s.status === '拒绝' ? 'reject' : 'wait'}">${esc(s.status)}</span></li>
      `).join('')}</ul>` : emptyState('📭', '暂无提交记录', '去提交一个开源项目吧')}
      </div>
      <a href="#/submit" class="btn btn-outline-gold">+ 提交新项目</a>`;
  }

  /* ============================================================
   * 视图：我的主页
   * ============================================================ */
  function viewProfile() {
    if (!state.user) {
      return `${pageHeader('👤', '我的主页', '登录后查看个人信息与收藏。')}
        <div class="info-card" style="max-width:520px;text-align:center;padding:50px 20px">
          <div style="font-size:52px;margin-bottom:14px">🔒</div>
          <h3 style="color:var(--text-2);margin-bottom:8px">请先登录</h3>
          <p style="color:var(--text-3);margin-bottom:20px">登录后即可查看收藏夹、提交记录与贡献值</p>
          <button class="btn btn-gold" data-act="login">立即登录</button></div>`;
    }
    const collections = store.get('hg_collections', []);
    const saved = store.get('hg_saved', []);
    const subs = store.get('hg_submissions', []);
    const myTags = store.get('hg_myTags', ['AI', 'Python', 'Go', 'Rust']);
    return `${pageHeader('👤', '我的主页', '管理你的收藏夹、提交记录与关注的标签。')}
      <div class="profile-hero">
        <div class="profile-avatar">😎</div>
        <div class="profile-info"><h2>${esc(state.user.name)}</h2>
          <p>通过 ${esc(state.user.platform)} 登录 · ShenJiGitHub 社区成员</p>
          <div class="profile-stats">
            <div class="ps"><b>${collections.length}</b><span>收藏夹</span></div>
            <div class="ps"><b>${saved.length}</b><span>收藏项目</span></div>
            <div class="ps"><b>${subs.length}</b><span>提交项目</span></div>
            <div class="ps"><b>${store.get('hg_contrib', 128)}</b><span>贡献值</span></div>
          </div></div>
      </div>
      <div class="two-col">
        <div class="info-card"><h3>我的收藏夹
          <button class="btn btn-outline-gold btn-sm" data-act="newCollect">+ 新建</button></h3>
          ${collections.length ? `<div class="collect-grid" style="grid-template-columns:1fr">
            ${collections.map((c) => `<div class="collect-card">
              <div class="cc-head"><div class="cc-icon">📁</div><h3>${esc(c.name)}</h3></div>
              <p>${esc(c.desc || '暂无描述')}</p>
              <div class="cc-foot"><span>${c.private ? '🔒 私有' : '🌐 公开'} · ${(c.repos || []).length} 个项目</span>
                <button class="btn btn-danger btn-sm" data-act="delCollect" data-id="${c.id}">${I.trash}</button></div>
            </div>`).join('')}</div>` : emptyState('📁', '还没有收藏夹', '点击「新建」创建一个吧')}
        </div>
        <div>
          <div class="info-card"><h3>我收藏的项目</h3>
            ${saved.length ? `<ul class="simple-list">${saved.map((n) => {
              const r = REPOS.find((x) => x.name === n);
              return `<li><span>${r ? r.avatar + ' ' : ''}<b>${esc(n)}</b></span>
                <button class="btn btn-ghost btn-sm" data-act="bookmark" data-name="${esc(n)}">取消</button></li>`;
            }).join('')}</ul>` : emptyState('⭐', '暂无收藏', '在首页点击书签图标收藏项目')}
          </div>
          <div class="info-card"><h3>关注的标签
            <button class="btn btn-outline-gold btn-sm" data-act="manageTags">${I.edit}管理</button></h3>
            <div class="chip-row">${myTags.map((t) => `<span class="chip active">${esc(t)}</span>`).join('')}</div>
            <div class="hint" style="margin-top:10px">点击「管理」选择标签并拖拽排序</div>
          </div>
        </div>
      </div>`;
  }

  /* ============================================================
   * 视图：消息中心
   * ============================================================ */
  function viewNotifications() {
    const nots = store.get('hg_notifications', NOTIFICATIONS);
    const unread = nots.filter((n) => !n.read).length;
    return `${pageHeader('🔔', '消息中心', unread ? `你有 ${unread} 条未读消息` : '所有消息均已读')}
      <div class="section-bar"><button class="btn btn-ghost btn-sm" data-act="readAll">全部标为已读</button></div>
      <div class="notification-list">
      ${nots.length ? nots.map((n) => `<div class="notification-item ${n.read ? '' : 'unread'}" data-act="readOne" data-id="${n.id}">
        <div class="n-emoji">${n.emoji}</div>
        <div class="n-body"><div class="n-title">${esc(n.title)} <span class="n-type">#${esc(n.type)}</span></div>
          <div class="n-content">${esc(n.content)}</div><div class="n-time">${esc(n.time)}</div></div>
      </div>`).join('') : emptyState('📭', '暂无消息', '')}
      </div>`;
  }

  /* ============================================================
   * 视图：管理中心
   * ============================================================ */
  function viewAdmin() {
    const subs = store.get('hg_submissions', []);
    return `${pageHeader('⚙️', '管理中心', '管理员视图：审核用户提交的项目。')}
      <div class="info-card"><h3>待审核项目 <span class="badge wait">${subs.filter((s) => s.status === '待审核').length}</span></h3>
      ${subs.length ? `<ul class="simple-list">${subs.map((s) => `
        <li><div><b>${esc(s.title)}</b><div class="muted">${esc(s.url)}</div></div>
          <div style="display:flex;gap:8px;align-items:center">
            <span class="badge ${s.status === '通过' ? 'pass' : s.status === '拒绝' ? 'reject' : 'wait'}">${esc(s.status)}</span>
            <button class="btn btn-gold btn-sm" data-act="approve" data-url="${esc(s.url)}">通过</button>
            <button class="btn btn-danger btn-sm" data-act="reject" data-url="${esc(s.url)}">拒绝</button>
          </div></li>`).join('')}</ul>` : emptyState('✅', '暂无待审核项目', '所有提交都已处理')}
      </div>`;
  }

  /* ============================================================
   * 视图：反馈
   * ============================================================ */
  function viewFeedback() {
    return `${pageHeader('💬', '意见反馈', '你的每一条建议我们都会认真阅读。')}
      <div class="form-card"><form id="feedbackForm" class="form-grid" novalidate>
        <div class="field"><label>反馈类型</label>
          <select id="fbType"><option value="建议">建议改善</option><option value="问题反馈">问题反馈</option>
            <option value="商务">商务合作</option><option value="其它">畅所欲言</option></select></div>
        <div class="field"><label>反馈内容 <span class="req">*</span></label>
          <textarea id="fbContent" placeholder="请在这里留下您反馈的详情，我们会认真阅读并及时做出响应。"></textarea>
          <div class="counter" id="cFb">0 / 1000</div><div class="err" id="eFb"></div></div>
        <div class="field"><label>联系方式（选填）</label>
          <input type="text" id="fbContact" placeholder="微信 / 手机号 / 邮箱" /></div>
        <div class="hint">你也可以直接联系作者：邮箱 ${CONTACT_EMAIL} · 微信 / 小红书见首页侧栏「支持作者」</div>
        <div class="form-actions"><button type="submit" class="btn btn-gold">提交反馈</button></div>
      </form></div>`;
  }

  /* ============================================================
   * 视图：友情链接
   * ============================================================ */
  function viewLinks() {
    return `${pageHeader('🔗', '友情链接', '与优秀的社区一起，共建开源生态。')}
      <div class="friend-grid">${FRIEND_LINKS.map((f, i) => `
        <a class="friend-card" ${f.url.startsWith('http') ? `href="${f.url}" data-external="${esc(f.name)}" target="_blank"` : 'href="#"'}>
          <div class="f-logo">${f.emoji || ['🌐','📣','💻','⚡','🥝','📚'][i % 6]}</div>
          <div><h4>${esc(f.name)}</h4><p>${esc(f.desc)}</p></div>
        </a>`).join('')}</div>
      <div class="info-card" style="margin-top:20px;text-align:center"><p style="color:var(--text-3)">虚位以待，欢迎优质站点互换友链</p></div>`;
  }

  /* ============================================================
   * 路由
   * ============================================================ */
  const ROUTES = {
    '/': viewHome, '/periodical': viewPeriodical, '/rank': viewRank,
    '/article': viewArticle, '/search': viewSearch, '/submit': viewSubmit,
    '/submissions': viewSubmissions, '/profile': viewProfile,
    '/notifications': viewNotifications, '/admin': viewAdmin,
    '/feedback': viewFeedback, '/links': viewLinks
  };

  function currentPath() {
    const h = location.hash.replace(/^#/, '') || '/';
    return h.split('?')[0] || '/';
  }

  function render() {
    const path = currentPath();
    const view = ROUTES[path] || viewHome;
    // 路由切换时关闭残留弹窗，避免遮罩遮挡新页面
    if ($('#modalRoot')) { $('#modalRoot').hidden = true; $('#modalRoot').innerHTML = ''; document.body.style.overflow = ''; }
    $('#app').innerHTML = view();
    // 导航高亮
    const navMap = { '/': 'home', '/periodical': 'periodical', '/rank': 'rank', '/article': 'article' };
    $$('.nav-link').forEach((l) => l.classList.toggle('active', l.dataset.nav === navMap[path]));
    // 搜索框同步
    if (path === '/search') $('#searchInput').value = state.keyword;
    window.scrollTo(0, 0);
    bindViewEvents();
  }

  /* ============================================================
   * 视图内事件（每次渲染后绑定）
   * ============================================================ */
  function bindViewEvents() {
    // 提交项目表单
    const sf = $('#submitForm');
    if (sf) sf.addEventListener('submit', onSubmitProject);

    // 反馈表单
    const ff = $('#feedbackForm');
    if (ff) ff.addEventListener('submit', onSubmitFeedback);

    // 字数计数
    const bindCounter = (id, cid, max) => {
      const el = $(id), c = $(cid);
      if (el && c) { const up = () => c.textContent = `${el.value.length} / ${max}`; el.addEventListener('input', up); up(); }
    };
    bindCounter('#fTitle', '#cTitle', 50);
    bindCounter('#fDesc', '#cDesc', 300);
    bindCounter('#fbContent', '#cFb', 1000);
  }

  /* ---------- 表单：提交项目 ---------- */
  function onSubmitProject(e) {
    e.preventDefault();
    const url = $('#fUrl').value.trim();
    const title = $('#fTitle').value.trim();
    const desc = $('#fDesc').value.trim();
    let ok = true;
    const setErr = (id, msg, inputId) => {
      $(id).textContent = msg;
      if (inputId) $(inputId).classList.toggle('invalid', !!msg);
      if (msg) ok = false;
    };
    setErr('#eUrl', '', '#fUrl'); setErr('#eTitle', '', '#fTitle'); setErr('#eDesc', '', '#fDesc');

    if (!url) setErr('#eUrl', '地址不能为空', '#fUrl');
    else if (!url.startsWith('https://github.com/')) setErr('#eUrl', '地址必须是 https://github.com 开头', '#fUrl');
    else if (REPOS.some((r) => url.toLowerCase().includes((r.owner + '/' + r.name).toLowerCase())))
      setErr('#eUrl', '该项目已存在，换一个试试吧~', '#fUrl');
    else if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(url)) setErr('#eUrl', '地址不合规', '#fUrl');

    if (title.length < 5) setErr('#eTitle', '标题不能少于 5 个字', '#fTitle');
    else if (title.length > 50) setErr('#eTitle', '标题不能超过 50 个字', '#fTitle');

    if (desc.length < 10) setErr('#eDesc', '描述不能少于 10 个字', '#fDesc');
    else if (desc.length > 300) setErr('#eDesc', '描述不能超过 300 个字', '#fDesc');

    if (!ok) { toast('请检查表单填写内容'); return; }

    const subs = store.get('hg_submissions', []);
    subs.unshift({ url, title, summary: desc, status: '待审核', time: new Date().toLocaleString('zh-CN') });
    store.set('hg_submissions', subs);
    store.set('hg_contrib', store.get('hg_contrib', 128) + 10);
    e.target.reset();
    $('#cTitle').textContent = '0 / 50'; $('#cDesc').textContent = '0 / 300';
    toast('感谢您的分享！提交成功 🎉');
    setTimeout(() => { location.hash = '#/submissions'; }, 700);
  }

  /* ---------- 表单：反馈 ---------- */
  function onSubmitFeedback(e) {
    e.preventDefault();
    const content = $('#fbContent').value.trim();
    const err = $('#eFb');
    if (content.length < 1) { err.textContent = '内容不能为空'; $('#fbContent').classList.add('invalid'); return; }
    if (content.length > 1000) { err.textContent = '内容不能超过 1000 个字'; $('#fbContent').classList.add('invalid'); return; }
    err.textContent = ''; $('#fbContent').classList.remove('invalid');
    const fbs = store.get('hg_feedbacks', []);
    fbs.unshift({ type: $('#fbType').value, content, contact: $('#fbContact').value.trim(), time: new Date().toLocaleString('zh-CN') });
    store.set('hg_feedbacks', fbs);
    e.target.reset(); $('#cFb').textContent = '0 / 1000';
    toast('提交成功，感谢你的反馈！💬');
  }

  /* ============================================================
   * 全局事件委托
   * ============================================================ */
  function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      const t = e.target;

      // 关闭弹窗
      if (t.closest('[data-act="closeModal"]') || t.id === 'modalRoot') { closeModal(); return; }

      // 外链跳转提示
      const ext = t.closest('[data-external]');
      if (ext) {
        e.preventDefault();
        // 兼容两类外链元素：<a href=... data-external=名称> 与 <div data-external=URL>（如文章卡片）
        const url = ext.getAttribute('href') || ext.dataset.external;
        showRedirect(url, ext.dataset.external);
        return;
      }

      const act = t.closest('[data-act]');
      if (!act) return;
      switch (act.dataset.act) {
        case 'tab':
          state.tab = act.dataset.tab;
          $$('.feed-tab').forEach((b) => b.classList.toggle('active', b === act));
          $('#repoList').innerHTML = (() => {
            const list = filterRepos();
            return list.length ? list.map(repoCard).join('') : emptyState('🔍', '没有找到匹配的项目', '换个关键词或标签试试吧');
          })();
          break;
        case 'tag':
          state.tag = state.tag === act.dataset.tag ? '' : act.dataset.tag;
          render();
          break;
        case 'bookmark': {
          const name = act.dataset.name;
          const saved = store.get('hg_saved', []);
          const i = saved.indexOf(name);
          if (i >= 0) { saved.splice(i, 1); toast('已取消收藏'); }
          else { saved.push(name); toast('收藏成功 ⭐'); }
          store.set('hg_saved', saved);
          $$(`[data-act="bookmark"][data-name="${CSS.escape(name)}"]`).forEach((b) => {
            const isSaved = saved.includes(name);
            b.classList.toggle('saved', isSaved);
            if (b.closest('.repo-card')) b.innerHTML = I.bookmark;
            else if (b.classList.contains('btn')) b.textContent = isSaved ? '★ 已收藏' : '☆ 收藏项目';
          });
          if (currentPath() === '/profile') render();
          break;
        }
        case 'changeRec':
          state.recommendSeed++;
          render();
          break;
        case 'login': openLogin(); break;
        case 'newCollect': openCollectModal(); break;
        case 'delCollect': {
          const cs = store.get('hg_collections', []).filter((c) => c.id !== act.dataset.id);
          store.set('hg_collections', cs); render(); toast('收藏夹已删除'); break;
        }
        case 'manageTags': openTagManager(); break;
        case 'rankType': state.rankType = act.dataset.type; render(); break;
        case 'articleCat': state.articleCat = act.dataset.cat; render(); break;
        case 'periodical': openPeriodical(act.dataset.vol); break;
        case 'repoDetail': openRepoDetail(act.dataset.name); break;
        case 'article': toast('文章详情演示：' + act.dataset.title); break;
        case 'readAll': {
          const nots = store.get('hg_notifications', NOTIFICATIONS).map((n) => ({ ...n, read: true }));
          store.set('hg_notifications', nots); render(); toast('已全部标为已读'); break;
        }
        case 'readOne': {
          const nots = store.get('hg_notifications', NOTIFICATIONS).map((n) =>
            n.id == act.dataset.id ? { ...n, read: true } : n);
          store.set('hg_notifications', nots); act.closest('.notification-item').classList.remove('unread'); break;
        }
        case 'approve':
        case 'reject': {
          const status = act.dataset.act === 'approve' ? '通过' : '拒绝';
          const subs = store.get('hg_submissions', []).map((s) =>
            s.url === act.dataset.url ? { ...s, status } : s);
          store.set('hg_submissions', subs); render();
          toast(status === '通过' ? '已通过审核 ✅' : '已拒绝该提交'); break;
        }
        case 'pickTag': act.classList.toggle('selected'); break;
        case 'removeTag': act.closest('.tag-sort-item').remove(); break;
        case 'saveTags': saveTagManager(); break;
        case 'saveCollect': saveCollect(); break;
      }
    });

    // 搜索
    $('#searchInput').addEventListener('input', (e) => {
      state.keyword = e.target.value.trim();
    });
    $('#searchInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        state.keyword = e.target.value.trim();
        location.hash = '#/search';
        if (currentPath() === '/search') render();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' &&
          document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault(); $('#searchInput').focus();
      }
      if (e.key === 'Escape') { closeModal(); $('#redirectModal').hidden = true; }
    });

    // 主题切换
    $('#themeToggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      store.set('hg_theme', next);
      toast(next === 'dark' ? '已切换到暗黑金色主题 🌙' : '已切换到明亮主题 ☀️');
    });

    // 语言切换
    $('#langSwitch').addEventListener('click', () => toast('已切换至 English（演示模式）'));

    // 登录按钮 / 用户菜单
    $('#loginBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      if (!state.user) openLogin();
      else toggleUserMenu();
    });
    document.addEventListener('click', (e) => {
      const dd = $('#userDropdown');
      if (dd && !e.target.closest('.user-menu')) dd.remove();
      // 登录弹窗内：tab 切换 / 切换登录注册 / 提交按钮
      const authTab = e.target.closest('[data-auth-mode]');
      if (authTab) { authMode = authTab.dataset.authMode; renderAuthModal(); return; }
      const authSwitch = e.target.closest('[data-auth-switch]');
      if (authSwitch) {
        e.preventDefault();
        authMode = authMode === 'login' ? 'register' : 'login';
        renderAuthModal();
        return;
      }
      // 联系方式码图切换
      const qrTab = e.target.closest('[data-qr]');
      if (qrTab) {
        const q = CONTACT_QS.find((x) => x.key === qrTab.dataset.qr);
        if (q) {
          $$('#contactTabs .contact-tab').forEach((b) => b.classList.toggle('active', b === qrTab));
          const img = $('#contactQrImg');
          if (img) { img.src = './assets/qr/' + q.file; img.alt = q.title; }
          const cap = $('#contactQrCaption');
          if (cap) cap.textContent = q.label;
        }
        return;
      }
      const menuItem = e.target.closest('[data-menu]');
      if (menuItem) {
        $('#userDropdown')?.remove();
        const m = menuItem.dataset.menu;
        if (m === 'logout') doLogout();
        else location.hash = '#/' + m;
      }
    });
    // 登录/注册表单提交（事件委托，覆盖弹窗重渲染后的表单）
    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'authForm') handleAuthSubmit(e);
    });

    // 外链跳转弹窗按钮
    $('#redirectCancel').addEventListener('click', () => { $('#redirectModal').hidden = true; });

    // 回到顶部
    const bt = $('#backToTop');
    window.addEventListener('scroll', () => bt.classList.toggle('show', window.scrollY > 400), { passive: true });
    bt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // hash 变化
    window.addEventListener('hashchange', render);
  }

  /* ---------- 用户菜单 ---------- */
  function toggleUserMenu() {
    $('#userDropdown')?.remove();
    const dd = document.createElement('div');
    dd.id = 'userDropdown'; dd.className = 'dropdown';
    dd.innerHTML = `
      <a href="#/profile" data-menu="profile">👤 我的主页</a>
      <a href="#/notifications" data-menu="notifications">🔔 消息中心</a>
      <a href="#/submissions" data-menu="submissions">📋 审核进度</a>
      <a href="#/admin" data-menu="admin">⚙️ 管理中心</a>
      <div class="divider"></div>
      <button data-menu="logout">🚪 退出登录</button>`;
    $('#userMenu').appendChild(dd);
  }

  /* ---------- 注册 / 登录（本地真实账号体系） ---------- */
  // 账号存于 localStorage：hg_accounts = [{ name, email, pass }]
  // 纯前端演示：密码仅做简单编码，不用于真实敏感场景。
  const ACCOUNTS_KEY = 'hg_accounts';
  const encodePass = (p) => { // 轻量编码（非加密，仅避免明文存储）
    try { return btoa(unescape(encodeURIComponent(p))); } catch (_) { return p; }
  };
  const getAccounts = () => store.get(ACCOUNTS_KEY, []);

  let authMode = 'login'; // 'login' | 'register'

  function openLogin(mode = 'login') {
    authMode = mode;
    renderAuthModal();
  }

  function renderAuthModal(errMsg = '') {
    const isLogin = authMode === 'login';
    openModal(`<div class="modal auth-modal">
      <button class="modal-close" data-act="closeModal" aria-label="关闭">&times;</button>
      <div class="modal-logo"><img src="./assets/logo.svg" alt=""/></div>
      <h2>${isLogin ? '登录 ShenJiGitHub' : '注册 ShenJiGitHub'}</h2>
      <div class="auth-tabs">
        <button class="auth-tab${isLogin ? ' active' : ''}" data-auth-mode="login">登录</button>
        <button class="auth-tab${!isLogin ? ' active' : ''}" data-auth-mode="register">注册</button>
      </div>
      <form id="authForm" class="modal-form" novalidate>
        ${!isLogin ? `<div class="field"><label>昵称 <span class="req">*</span></label>
          <input type="text" id="authName" placeholder="怎么称呼你" autocomplete="nickname" /></div>` : ''}
        <div class="field"><label>邮箱 <span class="req">*</span></label>
          <input type="email" id="authEmail" placeholder="you@example.com" autocomplete="email" /></div>
        <div class="field"><label>密码 <span class="req">*</span></label>
          <input type="password" id="authPass" placeholder="${isLogin ? '请输入密码' : '至少 6 位'}" autocomplete="${isLogin ? 'current-password' : 'new-password'}" /></div>
        ${!isLogin ? `<div class="field"><label>确认密码 <span class="req">*</span></label>
          <input type="password" id="authPass2" placeholder="再次输入密码" autocomplete="new-password" /></div>` : ''}
        <div class="err auth-err" id="authErr">${esc(errMsg)}</div>
        <button type="submit" class="btn btn-gold btn-block">${isLogin ? '登录' : '注册并登录'}</button>
      </form>
      <p class="modal-sub">${isLogin ? '还没有账号？' : '已有账号？'}<a href="#" data-auth-switch>${isLogin ? '立即注册' : '去登录'}</a></p>
    </div>`);
  }

  function handleAuthSubmit(e) {
    e.preventDefault();
    const email = ($('#authEmail')?.value || '').trim().toLowerCase();
    const pass = $('#authPass')?.value || '';
    const accounts = getAccounts();
    const errEl = $('#authErr');
    const fail = (msg) => { if (errEl) errEl.textContent = msg; };
    if (!email || !pass) return fail('请填写邮箱和密码');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('邮箱格式不正确');

    if (authMode === 'register') {
      const name = ($('#authName')?.value || '').trim();
      const pass2 = $('#authPass2')?.value || '';
      if (!name) return fail('请填写昵称');
      if (pass.length < 6) return fail('密码至少 6 位');
      if (pass !== pass2) return fail('两次密码不一致');
      if (accounts.some((a) => a.email === email)) return fail('该邮箱已注册，请直接登录');
      accounts.push({ name, email, pass: encodePass(pass) });
      store.set(ACCOUNTS_KEY, accounts);
      finishLogin({ name, email, platform: '邮箱注册' }, `注册成功，欢迎 ${name}！`);
    } else {
      const acc = accounts.find((a) => a.email === email && a.pass === encodePass(pass));
      if (!acc) return fail('邮箱或密码错误，请重试');
      finishLogin({ name: acc.name, email: acc.email, platform: '邮箱登录' }, `欢迎回来，${acc.name}！`);
    }
  }

  function finishLogin(user, msg) {
    state.user = user;
    store.set('hg_user', user);
    closeModal();
    updateLoginBtn();
    toast(msg);
    if (currentPath() === '/profile') render();
  }

  function doLogout() {
    state.user = null;
    store.set('hg_user', null);
    updateLoginBtn();
    toast('已退出登录');
    if (currentPath() === '/profile') render();
  }
  function updateLoginBtn() {
    const btn = $('#loginBtn');
    btn.textContent = state.user ? state.user.name : '登录';
    btn.classList.toggle('logged', !!state.user);
  }

  /* ---------- 收藏夹弹窗 ---------- */
  function openCollectModal() {
    openModal(modalShell('新建收藏夹', `<div class="modal-form">
      <div class="field"><label>名称 <span class="req">*</span></label>
        <input type="text" id="colName" placeholder="请输入收藏夹名称" /></div>
      <div class="field"><label>描述</label>
        <input type="text" id="colDesc" placeholder="请输入收藏描述（选填）" /></div>
      <div class="field"><label>可见性</label>
        <select id="colPrivate"><option value="false">🌐 公开</option><option value="true">🔒 私有</option></select></div>
      <div class="modal-actions"><button class="btn btn-ghost" data-act="closeModal">取消</button>
        <button class="btn btn-gold" data-act="saveCollect">确定</button></div>
    </div>`));
  }
  function saveCollect() {
    const name = $('#colName').value.trim();
    if (!name) { toast('请输入收藏夹名称'); return; }
    const cs = store.get('hg_collections', []);
    cs.unshift({ id: 'c_' + Date.now(), name, desc: $('#colDesc').value.trim(),
      private: $('#colPrivate').value === 'true', repos: [] });
    store.set('hg_collections', cs);
    closeModal(); render(); toast('新建成功 ✅');
  }

  /* ---------- 标签管理弹窗 ---------- */
  function openTagManager() {
    const selected = store.get('hg_myTags', ['AI', 'Python', 'Go', 'Rust']);
    const pool = TAGS.filter((t) => !selected.includes(t.name));
    openModal(modalShell('管理标签', `
      <p class="modal-sub" style="text-align:left;margin-bottom:14px">操作提示：点击左侧标签为「选择」，拖拽右侧已选标签可「排序」（最多 6 个）</p>
      <div class="tag-manager">
        <div class="tag-col"><h4>可选标签</h4>
          <div class="tag-pool">${pool.map((t) => `<span class="tag-pill" data-act="pickTag" data-tag="${esc(t.name)}">${t.emoji} ${esc(t.name)}</span>`).join('')}</div>
        </div>
        <div class="tag-col"><h4>已选标签（拖拽排序）</h4>
          <div class="tag-selected-list" id="tagSelected">
            ${selected.map((t) => `<div class="tag-sort-item" draggable="true"><span class="drag-handle">⠿</span><span>${esc(t)}</span>
              <button class="remove-tag" data-act="removeTag" title="移除">✕</button></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="modal-actions"><button class="btn btn-ghost" data-act="closeModal">取消</button>
        <button class="btn btn-gold" data-act="saveTags">保存</button></div>`, true));
    bindTagDrag();
  }
  function bindTagDrag() {
    const list = $('#tagSelected');
    if (!list) return;
    let dragEl = null;
    list.addEventListener('dragstart', (e) => {
      dragEl = e.target.closest('.tag-sort-item');
      if (dragEl) { dragEl.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; }
    });
    list.addEventListener('dragend', () => { if (dragEl) dragEl.classList.remove('dragging'); dragEl = null; });
    list.addEventListener('dragover', (e) => {
      e.preventDefault();
      const after = getDragAfter(list, e.clientY);
      if (!dragEl) return;
      if (after == null) list.appendChild(dragEl); else list.insertBefore(dragEl, after);
    });
  }
  function getDragAfter(container, y) {
    const els = [...container.querySelectorAll('.tag-sort-item:not(.dragging)')];
    return els.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      return offset < 0 && offset > closest.offset ? { offset, element: child } : closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }
  function saveTagManager() {
    // 处理新选中的标签
    $$('#modalRoot .tag-pill.selected').forEach((p) => {
      const name = p.dataset.tag;
      const item = document.createElement('div');
      item.className = 'tag-sort-item'; item.draggable = true;
      item.innerHTML = `<span class="drag-handle">⠿</span><span>${esc(name)}</span>
        <button class="remove-tag" data-act="removeTag" title="移除">✕</button>`;
      $('#tagSelected').appendChild(item);
    });
    const names = $$('#tagSelected .tag-sort-item span:nth-child(2)').map((s) => s.textContent.trim());
    if (names.length > 6) { toast('最多只能选择 6 个标签！'); return; }
    store.set('hg_myTags', names);
    closeModal(); toast('保存成功！');
    if (currentPath() === '/profile') render();
  }

  /* ---------- 月刊详情 ---------- */
  function openPeriodical(vol) {
    const p = PERIODICALS.find((x) => x.vol === vol);
    if (!p) return;
    const full = VOLUME_FULL[p.num] || [];       // 最近期：完整版（分类+star/fork）
    const slim = VOLUME_ITEMS[p.num] || [];      // 全期：精简清单
    const total = full.length
      ? full.reduce((n, g) => n + g.items.length, 0)
      : slim.length;

    // 完整版：按语言分类分组，展示真实 star/fork/描述
    const fullHtml = full.length ? `<div class="vol-groups">${full.map((g) => `
        <div class="vol-group">
          <div class="vol-group-title">${esc(g.category)} <span>${g.items.length}</span></div>
          <ul class="vol-item-list">${g.items.map((it) => `
            <li class="vol-item">
              <div class="vol-item-main">
                <a class="vol-item-name" href="https://github.com/${esc(it.full_name)}"
                   data-external="${esc(it.full_name)}" target="_blank">${esc(it.name)}</a>
                <span class="vol-item-title">${esc(it.desc)}</span>
              </div>
              <div class="vol-item-stats">
                <span title="Stars">★ ${esc(it.starText)}</span>
                <span title="Forks">⑂ ${it.forks}</span>
              </div>
            </li>`).join('')}</ul>
        </div>`).join('')}</div>` : '';

    // 精简版兜底：仅项目名/语言色
    const slimHtml = (!full.length && slim.length) ? `<ul class="vol-item-list">${slim.map((it) => `
        <li class="vol-item">
          <span class="vol-lang-dot" style="background:${esc(it.langColor || '#9aa4b2')}"></span>
          <div class="vol-item-main">
            <a class="vol-item-name" href="https://github.com/${esc(it.full_name)}"
               data-external="${esc(it.full_name)}" target="_blank">${esc(it.name)}</a>
            <span class="vol-item-title">${esc(it.title)}</span>
          </div>
        </li>`).join('')}</ul>` : '';

    openModal(modalShell(`${esc(p.vol)} · ${esc(p.title)}`, `
      <p class="modal-sub" style="text-align:left">${esc(p.date)} 发布 · 本期收录 <b style="color:var(--gold)">${total}</b> 个开源项目（实时同步${full.length ? ' · 含 Stars/Forks' : ''}）</p>
      ${fullHtml || slimHtml || `<div class="info-card" style="box-shadow:none;text-align:center;padding:20px">
             <div style="font-size:36px;margin-bottom:8px">📖</div>
             <p style="color:var(--text-2)">第 ${esc(p.num || p.vol)} 期 · ${esc(p.date)} 发布</p>
             <p class="muted" style="margin-top:6px">本期清单暂未同步，前往原站查看</p>
           </div>`}
      <div class="modal-actions"><button class="btn btn-gold" data-act="closeModal">我知道了</button></div>`, true));
  }

  /* ---------- 项目详情弹窗 ---------- */
  function openRepoDetail(name) {
    const r = REPOS.find((x) => x.name === name || x.full_name === name);
    if (!r) return;
    const saved = store.get('hg_saved', []).includes(r.name);
    const langColor = r.color || LANG_COLORS[r.lang] || LANG_COLORS.Other;
    openModal(modalShell(`${r.avatar || '📦'} ${esc(r.name)}`, `
      <div class="repo-detail-head">
        ${avatarHtml(r)}
        <div class="repo-detail-title">
          <div class="repo-detail-full">${esc(r.owner)} / ${esc(r.name)}</div>
          <div class="repo-detail-badges">
            <span class="badge" style="border-color:${langColor};color:${langColor}"><span class="lang-dot" style="background:${langColor}"></span>${esc(r.lang)}</span>
            ${(r.tags || []).slice(0, 4).map((t) => `<span class="badge">#${esc(t)}</span>`).join('')}
          </div>
        </div>
      </div>
      <p class="repo-detail-desc">${esc(r.desc)}</p>
      <div class="repo-detail-stats">
        <div><b>${esc(r.starText || r.stars)}</b><span>浏览量</span></div>
        <div><b>${esc(r.forks)}</b><span>讨论数</span></div>
        <div><b>${r.days} 天前</b><span>更新于</span></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-act="bookmark" data-name="${esc(r.name)}">${saved ? '★ 已收藏' : '☆ 收藏项目'}</button>
        <a class="btn btn-gold" href="https://github.com/${esc(r.owner)}/${esc(r.name)}"
           data-external="${esc(r.owner + '/' + r.name)}" target="_blank">在 GitHub 查看 ↗</a>
      </div>`, true));
  }

  /* ---------- 外链跳转 ---------- */
  function showRedirect(href, label) {
    $('#redirectUrl').textContent = href || label;
    const go = $('#redirectGo');
    go.href = href && href !== '#' ? href : '#';
    if (!href || href === '#') go.removeAttribute('href'), go.style.pointerEvents = 'none', go.style.opacity = '.5';
    else go.removeAttribute('style');
    $('#redirectModal').hidden = false;
  }

  /* ============================================================
   * 实时数据覆盖：若 sync.js 已生成 data-live.js，则用最新数据
   * 覆盖内置快照。局部变量引用同名全局（var 提升到 window）。
   * ============================================================ */
  function applyLiveData() {
    if (typeof LIVE_REPOS !== 'undefined' && Array.isArray(LIVE_REPOS) && LIVE_REPOS.length) {
      REPOS = LIVE_REPOS; // 用真实项目覆盖内置快照
      if (typeof LIVE_TAGS !== 'undefined' && LIVE_TAGS.length) {
        // 用内置标签的数量映射保住展示数字，真实标签没有的用 API 值/0
        const countMap = {};
        (TAGS || []).forEach((t) => { countMap[t.name] = t.count; });
        TAGS = LIVE_TAGS.map((t) => ({ ...t, count: countMap[t.name] || t.count || 0 }));
      }
      if (typeof LIVE_STATS !== 'undefined') LIVE_STATS_APPLIED = LIVE_STATS;
      if (typeof LIVE_ARTICLES !== 'undefined' && LIVE_ARTICLES.length) ARTICLES = LIVE_ARTICLES;
      if (typeof LIVE_VOLUMES !== 'undefined' && LIVE_VOLUMES.length) PERIODICALS = LIVE_VOLUMES;
      if (typeof LIVE_VOLUME_ITEMS !== 'undefined') VOLUME_ITEMS = LIVE_VOLUME_ITEMS;
      if (typeof LIVE_VOLUME_FULL !== 'undefined') VOLUME_FULL = LIVE_VOLUME_FULL;
      LIVE_SYNC_APPLIED = (typeof LIVE_SYNC_TIME !== 'undefined') ? LIVE_SYNC_TIME : '';
    }
  }
  let LIVE_STATS_APPLIED = null;
  let LIVE_SYNC_APPLIED = '';
  let VOLUME_ITEMS = {};   // { 期号: [{full_name,name,title,langColor}] }，精简清单（全128期）
  let VOLUME_FULL = {};    // { 期号: [{category,items:[{name,starText,forks,desc}]}] }，完整版（最近24期）

  /* ============================================================
   * 初始化
   * ============================================================ */
  function init() {
    applyLiveData();
    const theme = store.get('hg_theme', 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    updateLoginBtn();
    bindGlobalEvents();
    render();
  }
  init();
})();
