# 个人主页与作品集改版变更说明（2026-12-25）

## 第二轮修订：包 2 作品集（A1–A13，含 G2/G3 确认）

- 仓库：`/Users/yaoxingyu/文稿/工作面试/xingyu-portfolio-pages`（分支 `feat/portfolio-2026-12-revision`，未提交、未合并、未推送、未部署）
- 门禁状态：**G2 已确认（启用 FinSearch-X 真实数据）**、**G3 已确认（理赔业务数字允许公开）**；未触碰 `cases/bid-assistant.html` 与 `assets/img/bid-assistant/`。
- 截图归档：`/Users/yaoxingyu/Documents/Alma/2026-12-17/chat-mxr18bfb/outputs/任务A-个人主页改版验收/screenshots-round2/`（9 张，`1440×900` 与 `390×844` 浏览器模拟）。

| 条目 | 内容 | 状态 | 说明 |
|---|---|---|---|
| A1 | 删掉「首字响应略微变慢」 | 已完成 | 改写为规划阶段耗时 `1.05–1.63` 秒与完整回答耗时平衡说明 |
| A2 | `0/4 → 4/4` 移出首屏与首页卡片 | 已完成 | 仅保留在第 04 节独立回归表，并补判定标准句与「第四题验证了主动澄清」 |
| A3 | foremen 配图 `card-hero.svg` 移除 `80%` | 已完成 | 改为「隔离历史上下文 · 用代码护栏替代长篇提示词」，并同步去除图内「绝不」；首页引用版本参数升至 `?v=20261225a` |
| A4 | 理赔页去掉 `0.18%` / `3/n` / `三法则` / `盲抽`（G3） | 已完成 | 保留 `2,464 / 0.37% / 99.63% / 1,650 / 25%`，统一为「上线前多轮抽样共 1,650 张，人工核验未发现需识字单据漏检」并删除原统计说明框 |
| A5 | 双目录 / 评测表换行 / 滑到末端提示消失 | 已完成 | `site.js` 遇到 `.fd-sec-nav` 时不再注入 `.fd-mag-toc`；评测表首末列 `nowrap`（9 个表头实测单行 `46px`）；`390×844` 滑到右端时 `data-at-end="true"`，`hintDisplay: none`、`fadeOpacity: 0` |
| A6 | 文案细节（曾 / 隔离 / balance / 删换财年 / 看三个数字） | 已完成 | 已逐句更新 `index.html`、`assets/home-v7.css`、`cases/financial-bot.html` |
| A7 | 去掉绝对化表述并替换 `03-guardrails.webp` 引用 | 已完成 | 清除正文与 SVG 中的「绝不 / 坚决 / 不可绕过」；页面改为双层 HTML 边界卡展示（原图文件保留） |
| A8 | 小于 12px 的说明性文字 | 已完成 | `.fd-to-label code` 调至 `12px` |
| A9 | `og-cover.png` 更新定位 | 已完成 | 更新为「金融 AI 产品经理 · Agent 方向」（`1200×630` 无缝融合背景并已肉眼核验） |
| A10 | `cases/finsearch-x.html` 跳转页口径 | 已完成 | 按 G2/附录 A 更新为 120 题三层隔离评测集演进说明 |
| A11 | 前置研究规划上线状态 | 已完成 | 因包 1 F13 已正式部署（`FINDESK_V46_RESEARCH_PLANNER=1`），无需添加「仅本地验收」提示 |
| A12 | Court Diary 视频点击播放 | 部分完成（本机已验） | 两段视频改为 `preload="metadata"` 并增加居中播放按钮叠加层（实测点击触发播放后隐藏）；iPhone 真机手点待星宇最终确认 |
| A13 | 第 04 节与微调段改用 FinSearch-X 真实数据（G2） | 已完成 | 写入 120 题（Dev 30 / Validation 30 / Blind 60）、未授权数字输出 `8/30→0` / `14/30→3/30` / `Blind 3/60→3/60`，及 Qwen3-4B LoRA `2,000` 条合成数据 `75.5%→100%`（域内结构化）与 60 题跨公司无稳定提升 |
| A14 | 替换简历 PDF 并部署作品集 | 已完成 | 已用定稿通用版 2 页 PDF 覆盖 `assets/xingyu-resume.pdf`，`index.html` 四处版本参数更新为 `?v=20261225b`，已合并 `main` 并推送部署至 GitHub Pages |

---

## 第一轮修订（2026-12-25，保留归档）

- 仓库：`/Users/yaoxingyu/文稿/工作面试/xingyu-portfolio-pages`
- 分支：`feat/portfolio-2026-12-revision`（基于 `af5847e`，未提交、未合并、未推送、未部署）
- 差异统计：11 个已修改文件（+734 / -597）；未触碰 `cases/bid-assistant.html`、`assets/img/bid-assistant/`、`assets/xingyu-resume.pdf` 及 `index.html` 中 4 处简历下载链接版本参数（`?v=20261202g`）。

## 总体结论

### 已完成

1. **首页与第一印象（P0）**
   - 定位更新为「金融 AI 产品经理 · Agent 方向」，辅文「十年金融科技经验，从研发与团队管理到企业 AI 落地和个人投研产品实践。」，保留深圳。
   - 联系区更新为「正在看深圳的金融 AI 产品经理机会，重点关注 Agent 方向。」；公开邮箱统一为 `306131839@qq.com`（可见文本、`mailto:`、`data-copy-email` 三处一致）。
   - 保持 FinDesk 第一、理赔影像分流第二，其余三个实践与年度回顾留在首页；FinDesk 标「独立设计并借助 AI 编程工具开发」，理赔标「主导」。
   - 移除 `ys-tweak-wrap` 面板、`ys-scroll-pct` 进度百分比、`ys-portrait-tag` 头像滚动教学、`ys-mode-hint` 作品切换教学及相关监听/样式；保留头像切换、方向控件、键盘焦点、细进度条与自治滑块演示（`min="0" max="2"`）。
   - 所有真实试用入口统一指向 `https://8.210.189.72.nip.io/landing?lang=zh`（显示地址与 `href` 一致）；实测 `assets/video/findesk-walkthrough.mp4` 时长为 **35.733s**，导览按钮统一为「看 36 秒实录」并标注「历史版本实录」。

2. **FinDesk 案例 `cases/financial-bot.html`（P0）**
   - 首屏、meta/OG/Twitter、指标区、图注与替代文字均已移除无原件支撑的 120 题 / 26.67%→4.3% / 32→5 口径，替换为「拆开核验资料获取、计算和解释」及本地四场景触发复测表（`0/4 → 4/4`，明确标注为触发复测而非线上金融正确率，Planner 样本耗时 `1.05–1.63s`，并注明捕获的 1 处方向表述瑕疵）。
   - 评测章节后新增「为什么我暂停了财务问答微调」（`#why-pause-finetune`），采用定性段，不带未核实数字；同步目录锚点（7 个锚点实测均存在）。
   - 清除写死的 Qwen / SFT / 7B / 默认回退模型、早期 `#from-fsx` 跳转提示与旧版本号（`V3.3` / `V3.4`）；深研统一四阶段口径，Studio 统一表述，四处取舍各补对应实际代价。

3. **理赔影像分流 `cases/image-routing.html`（P0）**
   - 明确本人主导（需求发起、23 类外观标签重构、召回指标、四策略离线选型及验收）与三方分工（算法训练、研发接入、理赔运营盲抽）；注明「仅跳过读字环节 · 原图归档」。
   - 修正淘汰策略为「扩大直接跳过范围的策略因漏检风险超出容忍范围而被淘汰」；移除「三分之一法则」与绝对零风险承诺。
   - 统一数据口径：离线 `2,464` 张样本需识字单据召回率 `99.63%`、漏检率 `0.37%`（分母均为需识字单据）；灰度跳过池盲抽 `1,650` 张未发现漏检，统计说明按三法则 `3/n` 估算单侧 95% 上界约 `0.18%`；深圳分公司全量后非标长尾影像进入 VLM 的日均调用次数较原全送方案下降约 `25%`。

4. **首页「我怎么判断」、年度回顾与其余四个案例（P1）**
   - 「我怎么判断」去掉重复英文前缀，采用 5 个问题并核对对应产品功能；修复观察器阈值与延迟，标题出现后首条立即可见（实测 opacity `1`），`prefers-reduced-motion` 下全部 5 条直接显示（opacity `1`）。
   - 年度回顾首页卡片移除大号 Token 数，保留 17 款体验 / 5 款留下定稿文案及 238 天次要信息；`cases/agent-year.html` 仅补 favicon、description 与 OG/Twitter，正文未动。
   - `cases/foremen/index.html`：拆列 40% / 15% / 20% 而不再相加统称缓存重读，删除「30% 窗口效率最高」普遍结论，统一「主管」「施工队」。
   - `cases/media-to-notes.html`：移除未核实的 823 文件计数，改为「整理课程板书并关联视频时间点」；安装包体积按实测 `13,171` 字节同步为约 `13 KB`；保持现有样例可见范围。
   - `cases/court-diary.html`：更新回链文案；两段有海报视频改 `preload="none"`（实测点击均可正常播放，时长 `164.93s` / `46.13s`）；390px 顶栏仅视觉显示 `05`，并通过 `.case-bar-detail` 保留完整无障碍标题。

5. **字体、宽表格、灯箱与移动端（P1）**
   - 移除 Google Fonts 中文远程字体分片（`Noto Sans SC` / `Noto Serif SC`），改用系统中文字体栈，仅保留 `Geist Mono` / `Instrument Serif`；可读正文字号提升至最小 `12px`。
   - 五个案例宽表格复用已有滚动容器，外包 `.xy-table-shell` 提供滑动提示与不挡触控（`pointer-events: none`）右缘渐隐；实测 390px 下 `data-overflow="true"`、滚至末端后 `data-at-end="true"` 且右缘渐隐消失。
   - 灯箱初始移除空 `src`，实测首次打开赋值、Escape 关闭、重开均正常。
   - 7 个页面在 `390×844` 下均无整页横向溢出（`scrollWidth === innerWidth === 390`），全站控制台 0 error、0 pageerror。

### 部分完成

- **旧图资产未重绘**：因本次工作边界不修改 `assets/*` 现有图片文件，以下含旧数字或术语的原图均保留未删未改，并在页面上替换为可访问的 HTML 证据展示：
  - `assets/img/findesk-v9/04-eval-metrics.webp`（含 `26.67%` / `4.3%` / `120 条`）
  - `assets/img/findesk-v9/02-routing-7b-v2.webp`（含 `7B`）
  - `assets/img/findesk-v9/05-roadmap-v2.webp`（含 `本地 7B 处理`）
  - `assets/img/image-routing-v2/04-eval-blindcheck.webp`（含 `激进高阈值` / `三分之一法则` / `误拦数 = 0`）
  - `assets/img/foremen-v2/00-problem-discovery.webp` 与 `01-multi-agent-isolation.webp`（含 `80% 算力空耗在重读历史`）
- **轻微视觉待优化（非阻塞）**：
  - `cases/financial-bot.html` 首屏同时存在新增的紧凑目录条 `nav.fd-sec-nav` 与原有 `.case-toc` 胶囊目录条，锚点均有效但视觉略微重复；
  - `cases/financial-bot.html` 评测表桌面端「现金流」「规划耗时」列头轻微换行；
  - 宽表格滚至末端后，右缘渐隐已消失，但上方提示文案仍保持可见。

### 未完成 / 缺失依据

- **120 题评测两轮原始明细缺失**：在项目与本地文档中均未找到两轮同题同标准的原始题目及逐题判错记录，故未采用 `32→5` / `26.7%→4.2%` / `26.67%→4.3%` 口径，已按执行稿降级为拆开核验 + 本地四场景触发复测 `0/4 → 4/4`。
- **约 2,000 条微调实验原始记录缺失**：未找到训练记录、`75.5%→100%` 及 `63%` 占比分母原件，故采用定性段收尾。
- **Media to Notes `deep-learning-35ep` 原始板书目录未在本地核验**：未保留 `823` 计数。
- **简历 PDF 替换**：由任务 B 独立交付，本次未覆盖 `assets/xingyu-resume.pdf`，未改动 `index.html` 的 4 处 `?v=20261202g`。

## 改动文件清单

- `index.html`
- `assets/home-yangsir.js`
- `assets/site.js`
- `assets/home-v7.css`
- `assets/styles.css`
- `cases/financial-bot.html`
- `cases/image-routing.html`
- `cases/agent-year.html`
- `cases/foremen/index.html`
- `cases/media-to-notes.html`
- `cases/court-diary.html`
- 新增说明：`CHANGELOG-2026-12-revision.md`

### 保护未动文件

- `assets/xingyu-resume.pdf`（及 `index.html` 内 4 处 `?v=20261202g` 链接参数）
- `cases/bid-assistant.html`（未跟踪原样保留）
- `assets/img/bid-assistant/`（未跟踪原样保留）

## 验收截图交付位置（仓外）

- 目录：`/Users/yaoxingyu/Documents/Alma/2026-12-17/chat-mxr18bfb/outputs/任务A-个人主页改版验收/screenshots/`
- 共 13 张 `deviceScaleFactor: 1`、`fullPage: false` 视口截图：
  - 桌面 `1440×900`：`home-1440-hero.png`、`home-1440-work.png`、`home-1440-judgement.png`、`home-1440-annual.png`、`findesk-1440-hero.png`、`findesk-1440-eval.png`、`findesk-1440-finetune.png`、`image-routing-1440.png`
  - 手机 `390×844`：`home-390.png`、`home-390-nav.png`、`table-390-overflow.png`、`table-390-end.png`、`court-diary-390-bar.png`
