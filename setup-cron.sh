#!/usr/bin/env bash
# ============================================================
# setup-cron.sh — Linux / macOS 一键注册定时同步（cron）
# 用法：bash setup-cron.sh [分钟数，默认10]
# ============================================================
set -e

DIR="$(cd "$(dirname "$0")" && pwd)"
MINUTES="${1:-10}"
NODE="$(command -v node || true)"

if [ -z "$NODE" ]; then
  echo "❌ 未检测到 Node.js，请先安装 Node.js 18+"; exit 1
fi

# cron 表达式：每 N 分钟
if [ "$MINUTES" -eq 60 ]; then
  CRON="0 * * * *"
else
  CRON="*/$MINUTES * * * *"
fi

# 任务行，带标记便于更新/删除
MARK="# HelloGitHub-Clone-Sync"
TASK="$CRON cd \"$DIR\" && \"$NODE\" \"$DIR/sync.js\" --quiet >> \"$DIR/sync.log\" 2>&1 $MARK"

# 移除旧的同标记任务，再追加新任务
(crontab -l 2>/dev/null | grep -v "HelloGitHub-Clone-Sync" || true; echo "$TASK") | crontab -

echo "✅ 已注册定时任务：每 $MINUTES 分钟自动同步一次"
echo "   任务：$TASK"
echo "   日志：$DIR/sync.log"
echo "   查看任务：crontab -l | grep HelloGitHub"
echo "   取消任务：crontab -l | grep -v HelloGitHub-Clone-Sync | crontab -"
