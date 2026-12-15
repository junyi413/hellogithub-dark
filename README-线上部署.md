# 🚀 线上部署与自动同步说明

本项目已配置好 **GitHub Pages 托管 + GitHub Actions 定时同步**：部署后是一个公开网址，原站数据更新后会自动同步、站点自动重新部署，全程零维护。

> **线上地址**：https://junyi413.github.io/hellogithub-dark/
> **仓库地址**：https://github.com/junyi413/hellogithub-dark

## 工作原理

```
原站公开 API (api.hellogithub.com)
        │  每 30 分钟由 GitHub Actions 在云端拉取（服务端不受 CORS 限制）
        ▼
   sync.js 生成 data-live.js + 下载真实头像
        │  git commit & push 回仓库
        ▼
GitHub Pages 检测到变更 → 自动重新部署
        │
        ▼
你的公开网址显示最新数据 ✅
```

> 为什么不用浏览器直连原站 API？因为原站 API 设置了 CORS 域名白名单，只放行 `hellogithub.com` 自己，其他域名（含 GitHub Pages）在浏览器里直连会被拦截。GitHub Actions 是云端服务端环境，不受此限制，因此用定时任务在云端同步是唯一可靠的自动更新方案。

## 部署步骤（授权 GitHub 后自动完成或按此手动操作）

### 1. 创建仓库并推送

```bash
cd hellogithub-clone
git init
git add .
git commit -m "init: HelloGitHub 暗黑金色主题克隆站"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

### 2. 启用 GitHub Pages

进入仓库 **Settings → Pages**：
- **Source**: `Deploy from a branch`
- **Branch**: 选 `main`，目录选 `/ (root)`
- 保存后等待 1-2 分钟，访问地址形如：`https://<用户名>.github.io/<仓库名>/`

> 项目已内置 `.nojekyll` 文件，确保 `assets/` 目录（真实头像）不被 Jekyll 忽略。

### 3. 自动同步已就绪

文件 `.github/workflows/sync.yml` 已配置：
- ⏰ 每 30 分钟自动同步一次（UTC `*/30 * * * *`）
- 🔘 支持在仓库 **Actions** 页面点 **Run workflow** 手动立即同步
- 📤 数据有变化才提交，无变化不产生冗余 commit
- 🔒 使用 GitHub 内置的 `GITHUB_TOKEN` 推送，无需额外配置密钥

## 调整同步频率

编辑 `.github/workflows/sync.yml` 里的 cron（注意是 **UTC 时间**，北京时间减 8 小时）：

| cron | 含义 |
|------|------|
| `*/15 * * * *` | 每 15 分钟 |
| `*/30 * * * *` | 每 30 分钟（当前） |
| `0 */2 * * *` | 每 2 小时 |
| `0 */1 * * *` | 每 1 小时 |

## 自定义域名（可选）

在仓库根目录新建 `CNAME` 文件，内容为你的域名（如 `hg.example.com`），再到域名 DNS 解析添加一条指向 `<用户名>.github.io` 的 CNAME 记录，并在 Pages 设置里填入该域名、勾选 HTTPS。

## 数据说明

- 线上站点优先加载 `data-live.js`（云端定时同步的真实数据）；
- 若某次同步失败，Actions 不提交，站点保留上一次成功的数据，不会空白；
- 真实头像已下载到 `assets/avatars/`，随仓库一起部署，完全离线可用；
- 同步内容：项目、标签、统计、文章、128 期月刊（最近 24 期完整版）、真实头像。

## 验证自动同步是否生效

1. 打开仓库 **Actions** 标签，应看到「🔄 自动同步 HelloGitHub 数据」工作流；
2. 点 **Run workflow** 手动跑一次，绿色对勾表示成功；
3. 查看最新一条 commit，若为 `chore: 自动同步数据 ...` 说明云端推送正常；
4. 打开站点首页，右侧「关于本站」卡片底部显示 `🔄 数据更新于 xxx` 徽章即为最新数据。
