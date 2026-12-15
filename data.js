/* ============================================================
 * data.js — 全站模拟数据（内联，file:// 直接可用，无网络请求）
 * 说明：真实站点数据来自 api.hellogithub.com，这里用结构一致的
 *      静态数据完整还原所有频道的展示与交互。
 * ============================================================ */

var LANG_COLORS = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5',
  Go: '#00ADD8', Rust: '#dea584', Java: '#b07219', PHP: '#4F5D95',
  'C++': '#f34b7d', Kotlin: '#A97BFF', Shell: '#89e051', Vue: '#41b883',
  Swift: '#F05138', Dart: '#00B4AB', HTML: '#e34c26', Other: '#9aa4b2'
};

var TAGS = [
  { name: 'AI', count: 539, emoji: '🤖' }, { name: 'Python', count: 243, emoji: '🐍' },
  { name: 'JavaScript', count: 191, emoji: '🟨' }, { name: 'typescript', count: 115, emoji: '🔷' },
  { name: 'Java', count: 74, emoji: '☕' }, { name: 'Go', count: 63, emoji: '🐹' },
  { name: 'Rust', count: 52, emoji: '🦀' }, { name: 'Kotlin', count: 22, emoji: '🅺' },
  { name: 'Docker', count: 18, emoji: '🐳' }, { name: 'NLP', count: 11, emoji: '📝' },
  { name: 'Game', count: 8, emoji: '🎮' }, { name: 'ML & Data Science', count: 6, emoji: '📊' }
];

var REPOS = [
  { name: 'LongChat', owner: 'longchat', desc: '轻量级、易用的大语言模型聊天前端，支持多种模型与插件扩展。', lang: 'TypeScript', stars: 4300, starText: '4.3k', forks: 10, days: 18, avatar: '💬', color: '#0ea5e9', tags: ['AI', 'typescript'] },
  { name: 'metty', owner: 'metty-ai', desc: '集成 AI 助手的远程控制工具，Remote Control Tool with Integrated AI Assistant。', lang: 'Go', stars: 4200, starText: '4.2k', forks: 16, days: 19, avatar: '🖥️', color: '#6366f1', tags: ['AI', 'Go'] },
  { name: 'ghidra-chinese', owner: 'ghidra-cn', desc: 'Ghidra 界面汉化与功能增强，让逆向工程更顺手。', lang: 'Java', stars: 3800, starText: '3.8k', forks: 22, days: 18, avatar: '🔩', color: '#f59e0b', tags: ['Java'] },
  { name: 'ArcKit', owner: 'arckit', desc: '具有 Arc 浏览器风格的 Markdown 编辑器。', lang: 'TypeScript', stars: 3500, starText: '3.5k', forks: 8, days: 18, avatar: '✏️', color: '#8b5cf6', tags: ['typescript'] },
  { name: 'longjing-mcp', owner: 'longjing', desc: '龙井 DeepSeek R1 蒸馏工具集，开箱即用的 MCP 服务。', lang: 'Python', stars: 3400, starText: '3.4k', forks: 1, days: 19, avatar: '🍵', color: '#10b981', tags: ['AI', 'Python'] },
  { name: 'Fize', owner: 'fize-team', desc: '可视化拖拽式框架连接器，快速搭建数据流。', lang: 'PHP', stars: 3400, starText: '3.4k', forks: 5, days: 18, avatar: '🧩', color: '#64748b', tags: [] },
  { name: 'node-tts', owner: 'node-tts', desc: '免费开源的语音合成框架与解决方案。', lang: 'TypeScript', stars: 3300, starText: '3.3k', forks: 1, days: 21, avatar: '🔊', color: '#ec4899', tags: ['typescript', 'AI'] },
  { name: 'video-tohandout', owner: 'ai-tools', desc: 'AI 将产品视频自动转为结构化讲义。', lang: 'Python', stars: 3200, starText: '3.2k', forks: 13, days: 21, avatar: '🎬', color: '#ef4444', tags: ['AI', 'Python', 'NLP'] },
  { name: 'HelloGitHub', owner: '521xueweihan', desc: 'AI 开源案例精选：Tools、Claude Code for Codex 等热门实战项目合集。', lang: 'TypeScript', stars: 8000, starText: '8.0k', forks: 0, days: 60, avatar: '👋', color: '#d4af37', tags: ['typescript', 'AI'] },
  { name: 'HoosimiLinux', owner: 'hoosimi', desc: '简化日常操作的 Linux 命令行工具。', lang: 'Rust', stars: 3100, starText: '3.1k', forks: 1, days: 21, avatar: '🐧', color: '#d97706', tags: ['Rust'] },
  { name: 'Suparmind', owner: 'suparmind', desc: '一键理解上百页文档的智能工具。', lang: 'TypeScript', stars: 3100, starText: '3.1k', forks: 2, days: 18, avatar: '🧠', color: '#0ea5e9', tags: ['AI', 'typescript'] },
  { name: 'dock', owner: 'dock-labs', desc: '用键盘掌控应用与文件，Control Multiple Apps and Files。', lang: 'Go', stars: 3000, starText: '3.0k', forks: 22, days: 18, avatar: '⌨️', color: '#14b8a6', tags: ['Go'] },
  { name: 'tartial', owner: 'tartial', desc: '自建的个性化视频播放中心，Apple TV 风格。', lang: 'C++', stars: 2900, starText: '2.9k', forks: 8, days: 14, avatar: '📺', color: '#f43f5e', tags: [] },
  { name: 'wordland', owner: 'wordland', desc: '面向 Visual Studio Code 的智能写作助手。', lang: 'TypeScript', stars: 2800, starText: '2.8k', forks: 2, days: 16, avatar: '📖', color: '#6366f1', tags: ['typescript'] },
  { name: 'DirectPC', owner: 'directpc', desc: '安卓手机与电脑无缝互联工具。', lang: 'Kotlin', stars: 2800, starText: '2.8k', forks: 1, days: 18, avatar: '📱', color: '#a855f7', tags: ['Kotlin'] },
  { name: 'web-agent-plan', owner: 'agent-hub', desc: 'Claude Code 图像生成插件合集。', lang: 'JavaScript', stars: 2700, starText: '2.7k', forks: 1, days: 18, avatar: '🖼️', color: '#eab308', tags: ['JavaScript', 'AI'] },
  { name: 'secrets-pro', owner: 'secops', desc: '自托管数据的安全测试与凭证管理工具。', lang: 'TypeScript', stars: 2700, starText: '2.7k', forks: 3, days: 18, avatar: '🔐', color: '#22c55e', tags: ['typescript'] },
  { name: 'stak', owner: 'stak-org', desc: '轻量易用的实时图形界面库。', lang: 'Rust', stars: 2600, starText: '2.6k', forks: 3, days: 18, avatar: '🪟', color: '#f97316', tags: ['Rust'] },
  { name: 'everything-claude-code', owner: 'everything-cc', desc: '为 Claude Code 全面增强的技能集合。', lang: 'TypeScript', stars: 2600, starText: '2.6k', forks: 1, days: 18, avatar: '⚡', color: '#0ea5e9', tags: ['typescript', 'AI'] },
  { name: 'CodeFuse', owner: 'codefuse-ai', desc: '开源智能体编程工具集。', lang: 'TypeScript', stars: 2500, starText: '2.5k', forks: 2, days: 18, avatar: '🤖', color: '#3b82f6', tags: ['AI', 'typescript'] },
  { name: 'hello-agents', owner: 'datawhale', desc: '从零开始的智能体工程教程。', lang: 'Python', stars: 2500, starText: '2.5k', forks: 4, days: 17, avatar: '📚', color: '#10b981', tags: ['AI', 'Python'] },
  { name: 'traxy', owner: 'traxy-dev', desc: '跨平台快速调试开发工具。', lang: 'C++', stars: 2400, starText: '2.4k', forks: 1, days: 17, avatar: '🐛', color: '#f34b7d', tags: [] },
  { name: 'clicen', owner: 'clicen-ai', desc: '用截图让 AI 帮你修改网页。', lang: 'TypeScript', stars: 2400, starText: '2.4k', forks: 1, days: 17, avatar: '📷', color: '#8b5cf6', tags: ['AI', 'typescript'] },
  { name: 'subagent', owner: 'subagent-hub', desc: '轻量运行超大参数模型。', lang: 'Python', stars: 2300, starText: '2.3k', forks: 1, days: 17, avatar: '🪶', color: '#3572A5', tags: ['AI', 'Python'] },
  { name: 'nbe', owner: 'nbe-engine', desc: '从零构建光栅图形引擎。', lang: 'Go', stars: 2300, starText: '2.3k', forks: 1, days: 17, avatar: '🔲', color: '#00ADD8', tags: ['Go'] },
  { name: 'nuxt-build', owner: 'nuxt-community', desc: 'Nuxt 生态实用模块全家桶。', lang: 'TypeScript', stars: 2200, starText: '2.2k', forks: 2, days: 17, avatar: '🟢', color: '#41b883', tags: ['typescript'] },
  { name: 'browser-use', owner: 'browser-use', desc: '让 AI 智能体替你操作浏览器。', lang: 'Python', stars: 2200, starText: '2.2k', forks: 2, days: 17, avatar: '🌐', color: '#10b981', tags: ['AI', 'Python'] },
  { name: 'Blink', owner: 'blink-os', desc: '跨设备投屏与互联新体验。', lang: 'Swift', stars: 2200, starText: '2.2k', forks: 0, days: 17, avatar: '💡', color: '#F05138', tags: [] },
  { name: 'hollow', owner: 'hollow-audio', desc: '面向实时音乐的可视化合成器。', lang: 'TypeScript', stars: 2100, starText: '2.1k', forks: 2, days: 17, avatar: '🎵', color: '#ec4899', tags: ['typescript'] },
  { name: 'password', owner: 'pass-sso', desc: '简洁的云端单点登录方案。', lang: 'Go', stars: 2100, starText: '2.1k', forks: 1, days: 16, avatar: '🔑', color: '#0d9488', tags: ['Go'] },
  { name: 'go-patch', owner: 'gopatch', desc: 'Go 项目补丁管理实用工具。', lang: 'Go', stars: 2000, starText: '2.0k', forks: 0, days: 16, avatar: '🩹', color: '#00ADD8', tags: ['Go'] },
  { name: 'hup', owner: 'hup-tools', desc: 'U 盘快速安装启动 Linux。', lang: 'Shell', stars: 2000, starText: '2.0k', forks: 0, days: 16, avatar: '💾', color: '#89e051', tags: ['Shell'] },
  { name: 'wander-walkthrough', owner: 'wander-ai', desc: 'Windows 平台 AI 智能体工具包。', lang: 'TypeScript', stars: 1900, starText: '1.9k', forks: 1, days: 15, avatar: '🎒', color: '#0ea5e9', tags: ['AI', 'typescript'] },
  { name: 'agent-skills', owner: 'agent-skills', desc: '用 AI 智能体驱动设计系统。', lang: 'Other', stars: 1900, starText: '1.9k', forks: 0, days: 15, avatar: '🎨', color: '#94a3b8', tags: ['AI'] },
  { name: 'picpic', owner: 'picpic-app', desc: '跨平台的图片压缩与格式转换工具。', lang: 'Rust', stars: 1800, starText: '1.8k', forks: 4, days: 20, avatar: '🖼️', color: '#dea584', tags: ['Rust'] },
  { name: 'dayflow', owner: 'dayflow', desc: '极简的时间追踪与效率管理应用。', lang: 'Dart', stars: 1700, starText: '1.7k', forks: 2, days: 22, avatar: '⏳', color: '#00B4AB', tags: [] },
  { name: 'tiny-server', owner: 'tinysrv', desc: '单文件、零依赖的轻量 HTTP 服务器。', lang: 'Go', stars: 1600, starText: '1.6k', forks: 6, days: 25, avatar: '🌐', color: '#00ADD8', tags: ['Go'] },
  { name: 'vue-puzzle', owner: 'vue-puzzle', desc: '基于 Vue3 的拖拽拼图组件库。', lang: 'Vue', stars: 1500, starText: '1.5k', forks: 3, days: 28, avatar: '🧩', color: '#41b883', tags: ['JavaScript'] },
  { name: 'swift-notes', owner: 'swiftnotes', desc: '优雅的 Markdown 笔记应用（iOS / macOS）。', lang: 'Swift', stars: 1400, starText: '1.4k', forks: 2, days: 30, avatar: '📝', color: '#F05138', tags: [] },
  { name: 'html-mini', owner: 'htmlmini', desc: '不到 10KB 的迷你前端框架。', lang: 'HTML', stars: 1300, starText: '1.3k', forks: 5, days: 40, avatar: '📄', color: '#e34c26', tags: [] }
];

// 月刊
var PERIODICALS = [
  { vol: 'Vol.88', date: '2026-11', title: 'AI 智能体爆发元年', desc: '本期带来了 Claude Code、MCP 生态、智能体框架等热门开源项目，一起感受 AI 编程的魅力。', color: '#d4af37', items: ['everything-claude-code', 'CodeFuse', 'hello-agents', 'longjing-mcp'] },
  { vol: 'Vol.87', date: '2026-10', title: '开发效率工具精选', desc: '从终端工具到编辑器插件，这些项目能让你的日常开发效率翻倍。', color: '#38bdf8', items: ['dock', 'ArcKit', 'wordland', 'hup'] },
  { vol: 'Vol.86', date: '2026-09', title: 'rust 生态巡礼', desc: 'Rust 正在成为系统编程的新宠，本期精选了几个高质量的 Rust 开源项目。', color: '#f97316', items: ['HoosimiLinux', 'stak', 'picpic'] },
  { vol: 'Vol.85', date: '2026-08', title: '自托管爱好者的狂欢', desc: '搭建属于你自己的服务，数据掌握在自己手中。', color: '#10b981', items: ['tartial', 'password', 'tiny-server'] },
  { vol: 'Vol.84', date: '2026-07', title: '趣味前端合集', desc: '好看又好玩的前端项目，让写代码变成一种享受。', color: '#8b5cf6', items: ['vue-puzzle', 'hollow', 'clicen'] },
  { vol: 'Vol.83', date: '2026-06', title: 'Python 实用工具', desc: 'Python 生态中那些小而美、解决实际问题的开源库。', color: '#3572A5', items: ['browser-use', 'video-tohandout', 'subagent'] }
];

// 文章
var ARTICLES = [
  { title: '如何用 AI 智能体重构你的开发工作流？', author: 'ShenJiGitHub', date: '2026-12-08', category: 'AI', views: 12800, read: 8, emoji: '🤖' },
  { title: 'MCP 协议入门：让大模型连接万事万物', author: 'xueweihan', date: '2026-12-02', category: 'AI', views: 9600, read: 12, emoji: '🔌' },
  { title: 'Rust 语言：为什么越来越多项目选择它？', author: 'rustacean', date: '2026-11-25', category: '教程', views: 8200, read: 10, emoji: '🦀' },
  { title: '从零搭建属于自己的博客系统', author: 'coder-zhang', date: '2026-11-18', category: '实战', views: 7500, read: 15, emoji: '📝' },
  { title: 'GitHub Actions 自动化部署完全指南', author: 'devops-cn', date: '2026-11-10', category: '教程', views: 6800, read: 9, emoji: '⚙️' },
  { title: '那些让我爱不释手的命令行工具', author: 'ShenJiGitHub', date: '2026-11-01', category: '分享', views: 11200, read: 6, emoji: '🖥️' },
  { title: '前端性能优化：从 3 秒到 0.5 秒的实践', author: 'fe-expert', date: '2026-10-22', category: '实战', views: 5900, read: 14, emoji: '⚡' },
  { title: '开源许可证科普：MIT、Apache、GPL 怎么选？', author: 'opensource-guide', date: '2026-10-15', category: '科普', views: 4400, read: 7, emoji: '📜' }
];

// 通知
var NOTIFICATIONS = [
  { id: 1, type: '系统', title: '欢迎加入 ShenJiGitHub', content: '感谢你的支持！在这里发现有趣、入门级的开源项目。', time: '2 小时前', read: false, emoji: '👋' },
  { id: 2, type: '项目', title: '你收藏的项目有新动态', content: 'LongChat 发布了新版本，新增了多项实用功能。', time: '1 天前', read: false, emoji: '⭐' },
  { id: 3, type: '回复', title: '你的反馈已收到', content: '我们已认真阅读你的建议，会在后续版本中改进。', time: '3 天前', read: true, emoji: '💬' },
  { id: 4, type: '系统', title: '每日签到奖励', content: '恭喜获得 5 贡献值，坚持签到有惊喜！', time: '5 天前', read: true, emoji: '🎁' }
];

// 友情链接
var FRIEND_LINKS = [
  { name: '小红书', emoji: '📕', url: 'https://www.xiaohongshu.com/user/profile/662371840000000003030326', desc: '小红书号 JY0000413 · 扫码关注' },
  { name: '神☯机 · SHENJI免费资源大全', emoji: '🎁', url: 'https://shenji-resource-workbench-09920.app.workbuddy.host/?sharecode=D3KACNHCUW', desc: '免费资源一站式大全' },
  { name: '神☯机▪SHENJI爆款选题工作台', emoji: '🔥', url: 'https://viral-topic-distill-26900.app.workbuddy.host/?sharecode=ZHYWZ2LMR5', desc: '爆款选题灵感工作台' },
  { name: '神☯机▪SHENJI▪IP品牌', emoji: '🏷️', url: 'https://shenji-website.app.workbuddy.host/?sharecode=4LURJKPOSR', desc: 'IP 品牌官方主页' },
  { name: '雅思备考网', emoji: '📖', url: 'https://a775025d3fb18ebee.app.workbuddy.host/?sharecode=ZPAPPTY4KA', desc: '雅思备考资料与工具' },
  { name: '神☯机▪SHENJI Skill 商店', emoji: '🛠️', url: 'https://skillpay.alipay.com/public/shenji-1314', desc: 'SHENJI Skill 技能商店' },
  { name: '一卦天机 · 八字排盘', emoji: '☯️', url: 'https://cyber-fortune-27815.app.workbuddy.host/?sharecode=55KSUQ7TI5', desc: '八字排盘 · 一卦天机' },
  { name: '神机·SHENJI·小豆码池', emoji: '🫘', url: 'https://xiaodou-code-pool-e54blnpc9ma.qoder.website/', desc: '小豆码池 · 资源分享' },
  { name: '神☯机•SHENJI中小学智慧教育平台', emoji: '🎓', url: 'https://adda3229596a4f040.app.workbuddy.host/?source=pwa', desc: 'K12 智慧教育平台' },
  { name: '神☯机▪SHENJI聊天助手', emoji: '💬', url: 'https://jev-chat-assistant.app.workbuddy.host/?sharecode=F5OLMAJWYQ#top', desc: 'SHENJI AI 聊天助手' },
  { name: '神☯机▪IPFinal · IP 纯度检测', emoji: '🧪', url: 'https://ip-purity-check-31772.app.workbuddy.host/?sharecode=D26FJQPDM4', desc: 'IP 纯度检测工具' },
  { name: 'AI漫剧全自动流水线', emoji: '🎬', url: 'https://lingfeng-ai-workbench.app.workbuddy.host/?sharecode=6HXGEIRCI3', desc: 'AI 漫剧全自动流水线' },
  { name: 'AI资源聚合平台社区', emoji: '🤖', url: 'https://shenji4131.cc.cd', desc: 'AI 资源聚合平台社区' }
];

// 赞助商
var SPONSORS = [
  { name: 'ucloud', label: '云计算' }, { name: 'rustfs', label: '云存储' },
  { name: 'SerpApi', label: '搜索 API' }, { name: 'JetBrains', label: '开发工具' }
];
