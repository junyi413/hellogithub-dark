# HelloGitHub 克隆站 · 自动同步说明

## 原理

原站数据接口 `api.hellogithub.com/v1` 有 CORS 域名白名单（只放行 `hellogithub.com` 自己），
所以浏览器里双击打开的网页**无法直接联网读取**（会被跨域策略拦截）。

解决方案：用一个本地的 Node 脚本在后台定时拉取原站数据，生成 `data-live.js`；
网页打开时自动加载这个文件里的**最新真实数据**，从而做到"原站更新 → 本站同步更新"。

```
原站 API  ──(定时拉取)──>  sync.js  ──生成──>  data-live.js  ──(网页加载)──>  克隆站显示最新数据
```

## 三种启用方式（任选其一）

### 方式一：一键注册系统定时任务（推荐，最省心）

- **Linux / macOS**：终端执行 `bash setup-cron.sh`（默认每 10 分钟同步一次，可传参数如 `bash setup-cron.sh 30` 改为 30 分钟）
- **Windows**：双击 `setup-task.bat`（默认每 10 分钟；如非管理员运行失败，右键→以管理员身份运行）

注册后系统会**后台自动同步**，无需再手动操作。日志写入 `sync.log`。

取消自动同步：
- Linux/macOS：`crontab -l | grep -v HelloGitHub-Clone-Sync | crontab -`
- Windows：`schtasks /delete /tn "HelloGitHub-Clone-Sync" /f`

### 方式二：运行守护进程（不想配系统任务时）

终端执行：

```bash
node daemon.js        # 每 10 分钟同步一次，启动后立即同步一次
node daemon.js 30     # 自定义为每 30 分钟
```

保持终端窗口开启即可，按 `Ctrl+C` 停止。

### 方式三：手动同步

```bash
node sync.js
```

需要更新数据时手动跑一次。

## 环境要求

- **Node.js 18+**（脚本用的是内置 fetch，无需 `npm install` 任何依赖）
- 查看 Node 版本：`node -v`

## 数据说明

- 网页**优先显示** `data-live.js` 里的实时数据；若该文件不存在（比如刚下载还没同步），
  自动回退到 `data.js` 的内置快照，保证双击网页永远可用。
- 首页右侧"关于本站"卡片会显示 **"🔄 数据更新于 xxx"**，可直观看到数据新鲜度。
- 同步内容为公开数据：项目列表（最多 400 个）、标签、站点统计、**文章列表、月刊期数（全部 128 期，含每期真实项目清单）**——首页/榜单/文章/月刊四个频道全部实时同步。
- 月刊详情弹窗：最近 24 期展示**完整版**（按语言分类 + 真实 Stars/Forks + 中文描述），全部 128 期均有精简清单兜底，可点击跳转 GitHub；首页项目卡片点击可查看详情弹窗。
- 数据语义已按原站纠正：`clicks_total` 为浏览量（Views，眼睛图标）、`comment_total` 为讨论数——原站卡片不显示 GitHub 的 Star/Fork。月刊完整版中的 Stars/Forks 是原站月刊页的真实字段，与首页语义不同。
- 真实头像：同步时自动下载 100 个项目头像到 `assets/avatars/`（本地缓存，离线可用），前端按「本地图→CDN→emoji」三级降级；月刊完整版项目含真实封面图 URL。
- 榜单由同步的项目数据按热度实时计算排序（原站榜单无独立 API）。
- 若某次同步失败（如断网），脚本会**保留上一次成功的数据**，网页照常显示，下次周期自动重试。

## 文件清单

| 文件 | 作用 |
|------|------|
| `sync.js` | 核心同步器：拉数据 → 转换 → 生成 `data-live.js` |
| `daemon.js` | 常驻守护进程，定时调用 sync.js |
| `setup-cron.sh` | Linux/macOS 一键注册定时任务 |
| `setup-task.bat` | Windows 一键注册定时任务 |
| `data-live.js` | 自动生成的最新数据（无需手动改） |
| `data.js` | 内置兜底数据快照 |
| `sync.log` | 同步日志（运行后生成） |
