#!/usr/bin/env node
/**
 * daemon.js — 常驻同步守护进程
 * ------------------------------------------------------------------
 * 启动后每隔 INTERVAL_MINUTES 分钟自动执行一次 sync.js。
 * 适合不想配置系统定时任务、只想运行一个程序的场景。
 *
 * 用法：
 *   node daemon.js              # 前台常驻（默认每 10 分钟同步一次）
 *   node daemon.js 30           # 自定义间隔 30 分钟
 *
 * 停止：Ctrl+C
 * ==================================================================
 */

const { spawnSync } = require('child_process');
const path = require('path');

const minutes = Number(process.argv[2]) || 10;
const INTERVAL = minutes * 60 * 1000;
const SYNC = path.join(__dirname, 'sync.js');

function runSync() {
  const time = new Date().toLocaleString('zh-CN', { hour12: false });
  console.log(`\n[${time}] 触发定时同步…`);
  const r = spawnSync(process.execPath, [SYNC, '--quiet'], { stdio: 'inherit' });
  if (r.status === 0) console.log('[守护] 本轮同步完成');
  else console.error('[守护] 本轮同步失败，将在下个周期重试');
}

console.log('=== HelloGitHub 数据同步守护进程 ===');
console.log(`同步间隔：每 ${minutes} 分钟`);
console.log('按 Ctrl+C 停止\n');

runSync(); // 启动时立即同步一次
setInterval(runSync, INTERVAL);
