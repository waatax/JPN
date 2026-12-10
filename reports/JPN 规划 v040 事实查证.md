# 查证确认 JPN 规划主干，仍有十余处待修

**结论先行：** JPN.MD plan-v0.4.0 的事实底座整体可靠。JLPT 合格线与 CEFR 标示、官方词表已停止公布、JFT-Basic 新分级、BJT、マイナ保険証过渡、《敬語の指針》五分类、localStorage／自动播放／ruby／GitHub Pages／WCAG 2.2 等说法，经官方来源核对均**正确**；v0.3.0 那批无来源统计（「30–70% 不自然」「前 8 秒掌握 70%」等），v0.4.0 也已正确降级为待验证假设。但仍有一处**明确错误**和十余处**部分正确或已过时**。错误是「Firefox 不支持语音识别」：Firefox 160（2026-11-10）已在桌面版推出纯本机识别。部分正确或过时的包括：**ts-fsrs 已升至 v6，默认 FSRS-7，并要求 Node ≥ 24**；日本語検定 3 级、2 级的官方目标层级写得不准；汽車的重音应定为 [2]；音读规则第 5、6、7 条缺少重要例外（立 りつ、西 せい、法 huat→ほう）；证据分级把交错练习、即时反馈、双重编码放进了 A 级；§2.4 时数表比唯一公开的估算低约三到四成；「C1+／N1+」超出 JLPT 能认证的上限；CEJC 本体实为付费合约产品；UniDic 授权现已可确认为可商用的三重授权。这些问题多数不影响架构，但会直接出现在教学内容、对外文案或依赖版本里，修正成本低、拖延的风险高。需要注意：查证期间 jlpt.jp 全站维护，JLPT 部分改以日本国际交流基金（JLPT 共同主办方）页面和 JLPT 页面的搜索摘要佐证；N4／N5 的分项基准点（38／19）在网站恢复后仍应复核一次。

---

## 官方检定与日本制度：十项中八项正确，日本語検定与时数表需改

### JLPT 合格线、CEFR 标示与官方词表全部经得起核对

JPN.MD 第 590 行的计分规则正确。**N1–N3 各有三个计分区分，每项 0–60 分、基准点 19 分，总分合格点（满分 180）依次为 N1 100、N2 90、N3 95；N4／N5 有两个计分区分：「言語知識（文字・語彙・文法）・読解」0–120 分、基准点 38，「聴解」0–60 分、基准点 19，总分合格点为 N4 90、N5 80。** 佐证方式是间接的：国际交流基金 2026 年 4 月公布的 CEFR 对照表里，各级最低 CEFR 段的起点恰好等于该级合格点（N5 80+、N4 90+、N3 95+、N2 90+、N1 100+）([JPF](https://www.jpf.go.jp/e/project/japanese/teach/tsushin/news/202601.html))。N1 各项 19 分另见 2010 年官方公告 ([jlpt.jp 2010](https://jlpt.jp/sp/e/topics/201008291283128850.html))。同一页面还写明，**只要有一个计分区分低于基准点，总分再高也不合格** ([JPF](https://www.jpf.go.jp/e/project/japanese/teach/tsushin/news/202601.html))。JPN.MD 没有写出这条「双重门槛」，学习者容易误解。

CEFR 标示同样正确，但细节值得写进规划。**自 2025 年 12 月考试起，只有合格者的成绩单会印 CEFR 参考级别**，由级别和总分共同决定：N5 80+ = A1；N4 90+ = A2；N3 95–103 = A2、104+ = B1；N2 90–111 = B1、112+ = B2；N1 100–141 = B2、142+ = C1。不合格者显示「＊」。对照只涵盖 CEFR 的「语言能力」与「接受」（听、读）类别，不涵盖产出与互动 ([JPF](https://www.jpf.go.jp/e/project/japanese/teach/tsushin/news/202601.html))。这一制度原定 2025 年 7 月起实施，后来改为 12 月，研究也只对应到 C1 为止 ([jlpt.jp CEFR](https://www.jlpt.jp/e/cefrlevel/index.html))。由此推出 JPN.MD 的一个隐性问题：第 182 行 Stage 5 标为「C1+／N1+」，但 **JLPT 不存在「N1+」，能认证的上限是 C1，而且只覆盖接受技能**。认定书（認定書）上是否也印 CEFR 级别，本轮无法确认。

「2010 年改制后不再公布官方词汇与汉字清单」正确。JLPT FAQ 明确说明，不再公开含词汇、汉字、语法清单的「出題基準」，因为这样做「not necessarily appropriate」([JLPT FAQ](https://www.jlpt.jp/e/faq/))。第 657 行的处理（`jlptTag` 一律视为推估）完全合适。

### 学习时数没有官方数据，唯一公开估算高于 §2.4 的假设

JLPT、国际交流基金和 JEES 都**没有公布过学习时数**。广为流传的「有汉字背景／无汉字背景」时数表，源头是民间的 Japan Language Education Center（2010–2015 年数据），经第三方网页转载 ([Wikibooks](https://en.wikibooks.org/wiki/JLPT_Guide/About_JLPT))。该表给有汉字背景学习者的数字是：**N5 250–450、N4 400–700、N3 700–1,100、N2 1,150–1,800、N1 1,700–2,600 小时**；无汉字背景者 N1 需 3,000–4,800 小时。商业学校的估算又各不相同，例如 Coto Academy 估计华语母语者 N2 约 1,475 小时、N1 约 2,150 小时 ([Coto Academy](https://cotoacademy.com/how-long-chinese-speakers-learn-japanese/))。

拿它对照 JPN.MD 第 226–232 行：规划给 Stage 2（A2）200–350 小时、Stage 3（B1）450–700、Stage 4（B2）800–1,300、Stage 5（C1+）1,500+。**每一段都比这份唯一公开的估算低约三到四成。** JPN.MD 已诚实标注为「规划假设值」，这点值得肯定。不过，在已有外部参照的情况下给出明显更乐观的数字，又不说明理由，会削弱 v0.4.0「去过度承诺」的主旨。

### 其余检定与制度项目

| 项目 | 判定 | 正确说法与来源 | 对 JPN.MD 的具体修改 |
|---|---|---|---|
| JFT-Basic（第 587 行） | **正确** | 新闻稿 No.2026-016：**2026 年 8 月起**可判定 A1（145–174 分）、A2.1（175–199）、A2.2（A2）（200–250），总分 10–250；此前只判定 A2，即现在的 A2.2；低于 145 显示「＊」；形式与难度不变；新增用途包括 2027 年 4 月起的育成就労各阶段、在留资格「留学」申请；CBT，原则上每月举行，日本国内考费 ¥10,000 ([JPF 新闻稿](https://www.jpf.go.jp/j/about/press/2026/dl/2026-016.pdf)) | 补上分数段与「＊」规则，以及「2027-04 育成就労」用途，作为生活路线的官方对标说明。四个分科名称（文字語彙／会話表現／聴解／読解）本轮未能从官方页再次确认（该页对抓取返回 403），建议上线前人工核对 |
| 日本語検定（第 585 行） | **部分正确** | 官方目标层级：7 级 小学校 2 年生、6 级 小学校 4 年生、5 级 小学校卒業、4 级 中学校卒業、**3 级 高校卒業～社会人基礎、2 级 大学卒業～社会人中級**、1 级 社会人上級。六领域（敬語・文法・語彙・言葉の意味・表記・漢字）加総合問題正确。**令和 7 年度第 1 回起**：2 级合格线由 75% 降到 70%，准 2 级由 65% 降到 60%，并取消「各领域 50% 以上」的要求；各级另设「準級」([日本語検定 検定概要](https://www.nihongokentei.jp/exam/)、[about](https://www.nihongokentei.jp/about/)) | 把「3 級高中畢業、2 級大學／社會人」改为「3 級 高校卒業～社会人基礎、2 級 大学卒業～社会人中級」；补上準級制度与 FY2025 合格标准变更 |
| 漢検（第 586 行） | **正确** | 官方用语为「小学校○年生修了程度」（10–5 级），4 级 中学校在学、3 级 中学校卒業、準 2 级 高校在学、**2 级「高校卒業・大学・一般程度」**（涵盖全部 2,136 个常用汉字）、準 1／1 级 大学・一般程度（约 3,000／6,000 字）。合格线：10–8 级及 2 级以上约 80%，7 级至準 2 级约 70% ([漢検 各級の概要](https://www.kanken.or.jp/kanken/grades/overview/))。**未发现 2024 年对準 2 级的任何变更**；「2024 年度变更点」只涉及漢検オンライン（団体受検）([漢検 PDF](https://www.kanken.or.jp/kanken/group/data/2024_henkoten.pdf)) | 2 级改写为「高校卒業・大学・一般程度」；可加一栏「対象漢字数」。若有其他文件提到「2024 年準 2 级改制」，应删除 |
| BJT（第 588 行） | **正确** | 主办方为公益財団法人 日本漢字能力検定協会；0–800 分，不设合格／不合格；J1+ 600–800、J1 530–599、J2 420–529、J3 320–419、J4 200–319、J5 0–199；第 1 部 聴解、第 2 部 聴読解、第 3 部 読解；**CBT，经 Pearson VUE 报名**（不是 Prometric）；2026-04-01 起调整考费 ([BJT](https://www.kanken.or.jp/bjt/about/)、[级别](https://www.kanken.or.jp/bjt/english/about/levelguide.html)、[报名](https://www.kanken.or.jp/bjt/apply/)) | 补上主办方、分数段与「Pearson VUE CBT」；第 255 行「N1／BJT J1 級」可保留 |
| マイナ保険証（D271，第 1299 行） | **正确** | 厚生劳动省：**従来の健康保険証已于 2025-12-01 全部失效**；误带过期卡仍按正常负担受理的宽限措施延长一次后，于 **2026-07-31 结束**；现在柜台的标准说法是「マイナ保険証か資格確認書をご提示ください」。资格确认书对没有マイナ保険証的人自动寄发，且**不等于**「資格情報のお知らせ」([MHLW](https://www.mhlw.go.jp/stf/web_magazine/closeup/50.html)、[資格確認書](https://www.mhlw.go.jp/stf/newpage_45470.html)、[大臣会見](https://www.mhlw.go.jp/stf/kaiken/daijin/0000194708_00907.html))。停止新发的日期 2024-12-02 广为记载，但本轮没有在抓取到的页面上看到 | 把第 35 行「紙本健保證」改为厚劳省用语「従来の健康保険証」，并注明「2025-12-01 失效、宽限至 2026-07-31」。可在 D271 附近加一句「資格確認書と資格情報のお知らせは別物」作为生活防雷知识 |
| 《敬語の指針》（第 445 行） | **正确** | 是**文化审议会答申（平成 19 年 2 月 2 日）**，由文化厅发布；分为五类：尊敬語・謙譲語Ⅰ・謙譲語Ⅱ（丁重語）・丁寧語・美化語。答申说明五分类是传统三分类的细化，并不冲突 ([文化庁 PDF](https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf)) | 首次出现时写全称「文化審議会答申《敬語の指針》（2007-02-02）」 |

---

## 网页技术：一处明确错误，ts-fsrs 与语音识别需要更新

网页技术部分最需要更正的是第 28 行。**「Firefox 不支持语音识别」已经过时**。Firefox 160（2026-11-10）在桌面版推出 Web Speech 语音识别，**纯本机运行、支持 40 种语言、不提供云端识别**，但 Android 版不支持 ([MDN Firefox 160](https://developer.mozilla.org/en-US/Firefox/Releases/160)、[Mozilla intent-to-ship](https://groups.google.com/a/mozilla.org/g/dev-platform/c/6f4l8P9hO6o))。「Chrome 把音频送上云端」只说对了默认情况：**Chrome 139（2025-08-05）起，页面可以用 `processLocally`、`SpeechRecognition.available()` 和 `install()` 强制本机识别** ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)、[BCD](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechRecognition.json))。Safari 仍只有带 `webkit` 前缀的 API，没有本机控制。有一个关键未知数：**没有任何来源确认 Chrome 或 Firefox 支持日语本机识别**，Edge 公布的本机语言清单里也没有日语 ([Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-edge/web-platform/speech-recognition-api))。因此 ADR-04 应在「本机 Whisper」和「云端」之间加一层「浏览器本机 Web Speech」：运行时用 `available({langs:['ja-JP'], processLocally:true})` 检测；检测失败时**不得静默退回云端**。

ADR-04 第②层（浏览器内 Whisper）可行但很重。用 Transformers.js 4.3.2 跑 onnx-community 的量化模型，下载量约为：**tiny 41 MB、base 77 MB、small 约 250 MB（int8）、large-v3-turbo 约 560 MB（q4f16）**([HF whisper-small](https://huggingface.co/onnx-community/whisper-small)、[whisper-large-v3-turbo](https://huggingface.co/onnx-community/whisper-large-v3-turbo))。问题在日语准确率：**Whisper tiny 在 FLEURS 日语上的 CER 高达 47.2**，而 27M 参数的 **Moonshine tiny-ja 为 17.87**，ONNX 版本仅约 30–60 MB。但 Moonshine 的授权栏标为「other」，商用前必须读条款 ([HF moonshine-tiny-ja](https://huggingface.co/moonshine-ai/moonshine-tiny-ja)、[ONNX 版](https://huggingface.co/onnx-community/moonshine-tiny-ja-ONNX))。日语专用的 Kotoba-Whisper v2.0（Apache-2.0）目前没有官方的 Transformers.js 版本 ([HF](https://huggingface.co/kotoba-tech/kotoba-whisper-v2.0))。

ts-fsrs 的描述正确，但版本信息过时。**npm 最新稳定版是 6.0.1（2026-11-22）；v6 的 `DefaultScheduler()` 默认采用 FSRS-7**（34 个参数；FSRS-6 为 21 个），仍兼容 FSRS-3 至 FSRS-6；**v6 要求 Node.js ≥ 24**；`createEmptyCard` 已标记为弃用，改用 `scheduler.newCard()`；默认保留率 0.9、D ∈ [1, 10] 都没变 ([npm](https://www.npmjs.com/package/ts-fsrs)、[README](https://github.com/open-spaced-repetition/ts-fsrs/blob/main/README.md)、[default-scheduler.ts](https://github.com/open-spaced-repetition/ts-fsrs/blob/main/packages/fsrs/src/scheduler/default-scheduler.ts))。第 107 行的 fsrs4anki wiki 链接现在会跳转到 awesome-fsrs wiki ([The Algorithm](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm))。FSRS-6 与 FSRS-7 的参数和状态不能互通，所以资料契约必须记录模型版本。

| 项目 | 判定 | 正确说法与来源 | 对 JPN.MD 的具体修改 |
|---|---|---|---|
| Web Speech（第 28、57 行） | **部分正确（Firefox 部分错误）** | 见上文 | 第 28 行改为「Chrome／Edge 默认走云端，139 版起可用 `processLocally` 强制本机（日语本机支持未经证实）；Firefox 桌面 160+ 只做本机识别、Android 不支持；Safari 只有 `webkitSpeechRecognition`，无法控制是否本机」。ADR-04 新增「②b 浏览器本机 Web Speech」 |
| Safari 7 天清除（第 716 行、R5） | **正确，可写得更精确** | WebKit：**7 天没有用户互动**，就删除所有脚本可写入的存储，包括 IndexedDB、localStorage、**Service Worker 注册与 Cache**，以及 JS 设置的 cookie；**主画面 Web App 的第一方域名豁免** ([WebKit](https://webkit.org/tracking-prevention/))。MDN 说明这只发生在 Safari 开启跨站追踪防护时 ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria))。`persist()` 自 Safari 15.2 起支持，但**没有任何一手来源说它能豁免这条 7 天规则** ([WebKit 存储政策](https://webkit.org/blog/14403/updates-to-storage-policy/)) | 「iOS Safari」改为「Safari（iOS 与 macOS）」，「一段时间」改为「7 天」，并注明「离线外壳（SW 与 Cache）也会被清除；`persist()` 不保证豁免」 |
| localStorage 与 IndexedDB（ADR-01） | **正确** | 每个来源 localStorage 5 MiB、sessionStorage 5 MiB，超出时抛 `QuotaExceededError`。IndexedDB 配额：Chrome 每个来源最多可用磁盘的 60%；Firefox 尽力模式取 10% 磁盘与 10 GiB 中较小者；Safari 17+ 约 60%（WKWebView 内嵌约 15%）([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria))。「同步 API」属公认事实，但本轮没有直接引用规范原文 | 可加一句「以 `navigator.storage.estimate()` 显示用量」 |
| 自动播放（第 717 行） | **正确，适用范围更广** | **桌面版同样受限**。Chrome 只在以下情况允许有声自动播放：用户已与该域名互动、桌面 MEI 达到门槛、桌面已安装 PWA，或移动端已加入主画面；在手势之前创建的 `AudioContext` 处于 suspended 状态，必须 `resume()` ([Chrome](https://developer.chrome.com/blog/autoplay))。iOS 10 起有声媒体需要手势，静音视频除外 ([WebKit](https://webkit.org/blog/6784/new-video-policies-for-ios/)) | 「iOS／Android 瀏覽器」改为「所有主流瀏覽器（桌面亦然）」；补一句「每次播放前检查 `ctx.state`」 |
| ts-fsrs（ADR-02、第 107、780–781 行） | **正确但版本过时** | 见上文 | ADR-02 写明「`ts-fsrs@^6`，默认 FSRS-7（如需与 Anki 一致可显式选 FSRS-6）；建置与 CI 需 Node ≥ 24」；`BlitzAndFSRSState` 新增 `fsrsModelVersion` 字段；更新第 107 行链接 |
| 浏览器内 Whisper（ADR-04 ②） | **可行，但需要量化说明** | 见上文 | 写明模型下载量，并把 Moonshine tiny-ja 列为首选候选（前提是授权核可）；由用户主动点「下载模型（xx MB）」；模型从 HF CDN 抓取，不放进仓库（GitHub Pages 站点上限 1 GB） |
| ruby（第 719 行） | **正确；「复制不夹假名」只能尽力而为** | WHATWG 已把 `rb`、`rtc` 列为过时、不合规的元素；规范示例正是 `<ruby>漢<rp>（</rp><rt>かん</rt><rp>）</rp>…` ([HTML Standard](https://html.spec.whatwg.org/multipage/obsolete.html))。`user-select` 在 Safari／iOS 仍需 `-webkit-` 前缀 ([BCD](https://github.com/mdn/browser-compat-data/blob/main/css/properties/user-select.json))；它能否在所有浏览器里把 `<rt>` 排除在复制内容之外，没有一手来源能证实 | 「複製文字不夾雜假名」改为「以 `rt{-webkit-user-select:none;user-select:none}` 尽力排除，并提供『隐藏假名』开关；各浏览器实测后再宣称」 |
| GitHub Pages（第 715、917 行） | **正确** | Hash 路由在子路径下可用；SW 默认作用域是脚本所在目录，`/JPN/sw.js` 的作用域即为 `/JPN/`，而 Pages 无法设置 `Service-Worker-Allowed` 标头 ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register))。站点上限 1 GB、带宽软上限每月 100 GB、部署 10 分钟超时 ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)) | 补上 Vite `base: '/JPN/'`、manifest 的 `scope` 与 `start_url` 设为 `/JPN/`，以及「音档与模型的总量预算必须低于 1 GB」 |
| WCAG 2.2（第 719 行） | **正确** | WCAG 2.2 是现行 W3C 推荐标准（/TR 版本日期 2024-12-12，含勘误）；**WCAG 3.0 仍是工作草案**（最新 2026-09），W3C 表示还要数年才会完成 ([W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)、[WCAG 3](https://www.w3.org/WAI/WCAG3)) | 不用改 |

---

## 学习科学：方向都对，但证据等级被抬高了一级

### 85% 法则只是机器学习模型推导出来的启发式

Wilson 等人（2019）的结论是：对于**二元分类任务、以随机梯度下降学习、噪声为高斯分布**的学习者，最佳训练错误率为 15.87%（即正确率约 85%）。噪声改为拉普拉斯分布时最佳正确率降为 82%，柯西分布时为 75%。验证只用了感知器、MNIST 双层网络和猴子知觉学习模型的模拟，**完全没有人类实验**。作者自己也说，结论还需要推广到多选任务和其他学习算法 ([Wilson et al. 2019](https://doi.org/10.1038/s41467-019-12552-4))。第一作者在媒体采访中表示，它在人类身上最可能适用于**知觉学习** ([Neuroscience News](https://neurosciencenews.com/learning-optimized-15171/))。JPN.MD 的 ADR-10 已经注明「来自学习模型推导……属待验证假设 H-01」，判定为**部分正确**。建议在 ADR-10 补上「二元分类、无人类实验」两个限定。另外，85% 本身取决于噪声假设，所以目标区间放宽到 80–90%、再用自己的保留数据调校，更站得住脚。

### A 级证据只该保留提取练习和间隔重复

第 152 行把六项技术并列为「A｜研究共识」，这与文献的分级不一致。**提取练习和间隔练习**是 Dunlosky 等人（2013）评定的仅有两项「高效用」技术，交错练习只被评为「中等」([Dunlosky et al. 2013](https://doi.org/10.1177/1529100612453266))。交错学习的统合分析显示整体效果 g ≈ 0.42：对辨别相似类别最有效，对词表一类材料效果弱甚至为负 ([Brunmair & Richter 2019](https://doi.org/10.1037/bul0000209))。反馈整体有效，但效果差异很大 ([Wisniewski et al. 2020](https://doi.org/10.3389/fpsyg.2019.03087))，**「即时」也不是一律优于「延迟」**：教室应用研究偏向即时反馈，实验室词表学习却常常是延迟反馈更好（Kulik & Kulik 1988，*Review of Educational Research* 58(1)；本轮未抓取原文）。「双重编码」这个说法本身证据偏弱，较站得住的是 Mayer 的多媒体原则（文字加相关图片优于纯文字），而且 Dunlosky 等人并未评估它。语块（formulaic sequences）对 L2 流利度的作用有扎实的研究基础 ([Boers & Lindstromberg 2012](https://doi.org/10.1017/S0267190512000050))。上述 DOI 文献本轮没有逐篇抓原文核对效应量，发布前应对照摘要复核。第 107 行的两个 PMID（18276894 → Karpicke & Roediger 2008，*Science*；16719566 → Cepeda 等 2006，*Psychological Bulletin*）几乎可以肯定对应正确，但 PubMed 阻挡了自动抓取，本轮未能验证。

### 影子跟读、游戏化与连胜机制

影子跟读放在 B 级是**正确**的。相关研究多为日本的小样本 EFL 课堂研究，结果显示对听力和韵律有帮助，**对较低程度的学习者帮助更大**，但研究结果并不一致 ([Hamada 2018](https://journals.sagepub.com/doi/10.1177/0033688218771380)、[JALT Journal](https://jalt-publications.org/sites/default/files/pdf-article/jj47.1-art1.pdf))。**目前还没有任何汇总效应量的统合分析**，以中文为母语、学日语的学习者的研究本轮也没有检索到。

游戏化的写法属**部分正确，而且方向写反了**。第 153 行说「短期投入效果有证据，长期效果证据较弱」。但 Sailer 与 Homner（2020）的统合分析显示，**最稳健的是认知学习效果（g = .49，k = 19）**，在高严谨度研究中依然成立；动机效果（g = .36）和行为效果在严谨研究中反而不稳定 ([Sailer & Homner 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w))。连胜机制方面，Duolingo 自己承认刻意利用了**损失规避** ([Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit))；有消费者研究指出，断掉连胜的用户更可能整个放弃 ([The Decision Lab](https://thedecisionlab.com/es-ES/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification))。JPN.MD 的「周日缓冲护盾」正好对应这个风险。坊间常引用的「Duolingo 34 小时 = 大学一学期」只测了西班牙语，由公司委托、流失率很高，**不应拿来当日语的成效依据** ([Krashen 评论](https://www.scribd.com/doc/311656246/krashen-does-duolingo-trump-pdf))。

### 时数、语速与阅读速度

美国 FSI 把日语列为英语母语者最难的第 IV 类，约需 88 周、2,200 课时才能达到专业工作能力 ([U.S. Department of State](https://www.state.gov/foreign-language-training/))。该页面拒绝自动抓取，这个数字取自广泛转载的版本；而且它是针对英语母语者校准的。第 224 行「对非汉字圈学习者属最难类别之一」**正确**。v0.4.0 把「52 周到 C1+」降级为「全职密集情境」也**正确**：以 1,700–2,600 小时计算，52 周需要**每周 33–50 小时**，比一般 App 用户的投入量高出一个数量级。

语速方面，「NHK 新闻每分钟 300 字」**查不到 NHK 或放送文化研究所的出处**。可以引用的测量多以音拍计算，例如广播口译速度为每分钟 440–490 拍（约每秒 7.3–8.2 拍）([立教大学论文](https://rikkyo.repo.nii.ac.jp/record/5837/files/AA12405898_05_07.pdf))，但这是口译员的数据，不是主播的。第 362 行把具体数字留待 M3 实测，处理**正确**，可以补上这个参考区间作为锚点。阅读速度方面，「母语者默读每分钟 400–600 字」**没有可靠来源**。眼动研究显示，未受训练的成人在「尽快且理解」的指示下阅读小说，平均每分钟约 **1,237 字**，大学生约 1,193 字 ([Miyata et al. 2012](https://doi.org/10.1371/journal.pone.0036091))；「每分钟三百字为标准」只见于来源不明的旧教育文献 ([广岛大学](https://ir.lib.hiroshima-u.ac.jp/24174/files/41858))。JPN.MD 给学习者设的 350–500 CPM 目标（第 803、881 行）约为上述母语速读值的三到四成，并且要求搭配理解率 ≥ 70%，这个设计是合理的。

### 无来源统计与词汇遭遇次数

四项无来源统计——「50 个功能词参与 90% 以上造句」「自造句 30–70% 不自然」「新闻前 8 秒掌握 70%」「80% 用户会玩完一关」——**在任何来源中都找不到**。v0.4.0 已把它们改为 H-10、H-08、H-07，或直接删除数字，处理**正确**。

「3 次频率捕词」作为**收录门槛**可以成立，但不能当作掌握标准。统合分析显示，重复次数对偶发词汇学习只有中等效果（r = .34），并受词汇量、间隔和视觉支持等因素调节 ([Uchihara et al. 2019](https://doi.org/10.1111/lang.12343))；单项研究显示，约 10 次遭遇才在各知识面上都有明显进步 ([Webb 2007](https://doi.org/10.1093/applin/aml048))。「50% 理解率切换线」（H-05）则把「理解率」和「词汇覆盖率」混为一谈。电视节目研究发现，3,000 词族加专有名词可达 95.45% 覆盖率，作者认为看电视可能约 90% 就够 ([Webb 2010](http://www2.hawaii.edu/~readfl/rfl/April2010/articles/webb.pdf))。这些研究以英语词族为单位，换算到日语时只能当作近似值。

---

## 日语语言与授权：例句大体正确，规则需要补例外，授权需要收紧

### 音读对应规则：五条正确，三条要加例外

用台语预测日语音读，有真实的学术研究支持。佐藤圭司（文藻外语大学）研究入声韵尾与日语音读的对应，目的就是帮助台湾学习者 ([文藻论文](https://wportfolio.wzu.edu.tw/ezfiles/0/1000/academic/13/academic_81978_5698089_16753.pdf))。中泽信幸比较了吴音／汉音与台语文读／白话两个层次 ([山形大学](https://www-hs.yamagata-u.ac.jp/wp-content/uploads/2017/10/kiyou09_04.pdf))，并提出「日台基本汉字」发音对照表 ([山形大学](https://www-hs.yamagata-u.ac.jp/wp-content/uploads/2020/09/ef66be80fb4b9bd1406133ac5fd3803a-1.pdf))。第 557 行应引用这些研究，把「学会 8 条规则」的说法落到实处。还有一个重要提醒：科研费项目报告指出，**部分台语使用者并不能稳定区分 -p／-t／-k 韵尾** ([KAKEN](https://kaken.nii.ac.jp/file/KAKENHI-PROJECT-21520522/21520522seika.pdf))。因此规则 3–5 不能假设每位台湾学习者都能直接受益。

下表中的例外字例属标准汉字音知识，本轮没有逐字到教育部台语辞典 ([sutian.moe.edu.tw](https://sutian.moe.edu.tw/)) 核对，发布前应抽查。

| 规则（第 561–568 行） | 判定 | 需补充的说明 | 修改建议 |
|---|---|---|---|
| 1 -n → ん | **正确** | 华语 -n 有一部分来自中古 -m（三、心、金），台语保留 -m，日语一律是ん | 加注「台语 -m 也对应ん」，当作加分线索 |
| 2 -ng → う／い | **正确** | 前元音之后多为い（生 せい、平 へい），其余多为う | 加注前元音条件 |
| 3 台语 -t → つ／ち | **正确** | ち多为吴音、つ多为汉音；应显示文读音，白话音（一 tsi̍t）对应不上 | 例字一律标示文读 |
| 4 台语 -k → く／き | **正确** | き多出现在前元音之后（式、石、的） | 学 o̍h、力 la̍t 等白话音不适用 |
| 5 台语 -p → う／促音 | **部分正确** | 一批 -p 字的惯用音是つ：**立 りつ、雑 ざつ、圧 あつ、執 しつ、接 せつ** | 改为「多为长音う；复合词在清音前促音化；少数为つ（立、雑、接）」 |
| 6 华语 f- → は行 | **部分正确** | 来自中古浊音 b- 的字，吴音为ば行（分 ぶん、仏 ぶつ）；华语 w-（来自中古 m-）对应ま／ば行（文 もん／ぶん、万 まん／ばん），不能套用本规则 | 加「例外」标签与 w- 警示 |
| 7 华语 h-／x- → か行 | **部分正确（例外最多）** | 华语 x- 有两个来源：来自中古 s- 的字走さ行（**西 せい、新 しん、小 しょう、心 しん**）；台语 h- 也有一部分来自中古 f-，走は行（**法 huat→ほう、福 hok→ふく**）；部分匣母字读わ／お（和 わ、話 わ、黄 おう）；学 がく是吴音，汉音为かく | 改为「华语 x- 先看台语：台语 s- → さ行，台语 h-／k- 多为か行，但台语 h- 也可能是は行」。这条正好是台语学习者的独特优势 |
| 8 吴音／汉音两层 | **正确** | 行另有唐宋音あん（行灯） | 可连结中泽的「文读／白话」类比 |

**新字体对照**（第 572 行）的 16 组对照和两组「形近」陷阱都**正确**，可以再补上者、收／収、狀／状、將／将、戶／戸、角、直等笔画差异（本轮未逐一对照国字标准字体）。**重音**部分，20 个同形词里本轮只实际核对了汽車：大辞林标为 **[2]（尾高型）**([Wiktionary](https://en.wiktionary.org/wiki/汽車))。第 550 行的「[2]／[1]」应改为「[2]」，除非能引出某部标 [1] 的辞典；其余 19 个与标准东京重音一致，但上线前应以 UniDic aType 批次预标，再逐一人工复核并记录来源。**口语缩约**表中被抽查的八项（そりゃ、とこ、やっぱ、んです、なきゃ、んの、たげる、てく）都**正确**；「やっぱ」与「〜たげる」应标为 casual，不要出现在礼貌体练习里。

### 敬语条目：语法判断正确，规范性判断需要说明

电话剧本对电话号码用「でいらっしゃいます」，属于**过度尊敬**，判定**正确**：尊敬语抬高的是人，不是电话号码之类的事物 ([Oggi](https://oggi.jp/6055885))。建议改为「03-XXXX-XXXXでございますね」或「復唱いたします。〜でよろしいでしょうか」([リクナビ](https://job.rikunabi.com/contents/manners/1007/))。「ご苦労様」不可对上司使用，作为现代规范**正确**：文化厅平成 17 年度调查中，对上级说「お疲れ様（でした）」的占 **69.2%**，说「御苦労様」的仅 15.1% ([文化庁 H17](https://www.bunka.go.jp/tokei_hakusho_shuppan/tokeichosa/kokugo_yoronchosa/h17/))。但这是后来形成的规范性用法，第 458 行「上對下專用，對上司失禮！」宜改为「現代職場規範」，语气放缓。「なるほどですね」属**部分正确**：这是商务礼仪书的普遍主张，但没有文化厅的正式裁定，第 477 行应标为「商務禮儀建議」，不要写成语法错误。バイト敬語条目**正确**：平成 8 年度调查中，「ちょうどからお預かりします」让 **61.1%** 的人「在意」，是八个表达中唯一「在意」多于「不在意」的；「千円からお預かりします」约三到四成的人在意 ([文化庁 H8](https://www.bunka.go.jp/tokei_hakusho_shuppan/tokeichosa/kokugo_yoronchosa/h08/))。

### 语料与工具授权：UniDic 可以放心用，CEJC、OJAD、VOICEVOX 要收紧

| 项目 | 判定 | 正确说法与来源 | 对 JPN.MD 的具体修改 |
|---|---|---|---|
| CEJC（第 628、664 行） | **部分正确** | **完整语料是付费版，须签使用合约**；中納言检索免费但须申请，可播放检索结果的音频但不能下载；短单位语汇表 ver.2022.09（约 200 小时）与 2024 年版已公开，但**页面没有写明授权条款**；研究使用须引用指定论文并注明语汇表版本 ([NINJAL CEJC](https://www2.ninjal.ac.jp/conversation/cejc.html)、[说明 PDF](https://www2.ninjal.ac.jp/conversation/cejc/data/0_CEJC短単位語彙表と語数表の解説_ver202209.pdf)) | 「CEJC 本體需另行申請使用」改为「CEJC 本體為有償合約版；站內只使用語彙表衍生統計並註明版本與引用論文，商用前以電郵向 NINJAL 確認語彙表授權」；第 628 行的「語料使用條件」链接改为 CEJC 页面 |
| BCCWJ 频度表 | **未查证** | 本轮没有核对授权条款 | 在 7.4 节列为待确认项目 |
| UniDic（第 656 行） | **正确，可以更明确** | 现代书面语 2.x 以后版本与口语 2.2.x 以后版本采用 **GPLv2／LGPLv2.1／BSD 三重授权，可商用** ([UniDic](https://clrd.ninjal.ac.jp/unidic/en/commerce_use_en.html))；词条带有 aType、aConType 等重音栏位 ([UniDic 手册](https://www.gavo.t.u-tokyo.ac.jp/~mine/japanese/nlp+slp/UNIDIC_manual.pdf)) | 「使用前確認授權」改为「採 BSD 選項授權，可商用」；明确以 aType 预标重音 |
| OJAD（第 110、656、719、743 行） | **第 656 行正确；其他几处措辞有风险** | OJAD 定位为学术与教育用途，并**请求勿用于营利事业** ([OJAD](https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/pages/notes)) | 第 110 行「結合東京大學 OJAD 韻律視覺化」改为「參考 OJAD 的韻律標示慣例（不調用、不爬取）」；如有任何付费功能，「對齊 OJAD」等字样不应出现在对外文案中 |
| NHK 重音辞典 | **正确** | 单项重音属于事实，但系统性复制条目可能侵害编辑著作物或数据库著作物 ([e-Gov 著作権法](https://laws.e-gov.go.jp/law/345AC0000000048))（法律推论，不构成法律意见） | 不用改 |
| TTS／VOICEVOX（第 646 行「TTS 初稿」） | **规划未写明** | VOICEVOX 软件可商用，但**必须标注「VOICEVOX:角色名」**，各角色另有条款；部分角色若要免标注商用，须付费签约 ([VOICEVOX 利用規約](https://voicevox.hiroshiba.jp/term/)) | 若采用 VOICEVOX，在 7.4 授权表加一行，并在每段音频的元数据中记录角色名与 credit |
| Duolingo 商标（ADR-07） | **正确** | 「DUOLINGO」是注册商标 ([Justia](https://trademark.justia.com/887/18/duolingo-88718539.html))；Streak Freeze、Match Madness 等功能名的注册状态本轮无法确认，但它们与 Duolingo 高度关联 | 已改名的做法正确。全文仍有约 10 处「Duolingo-like」（包括第 7 行愿景），应确保只留在内部文件中，不进入 UI 与宣传文案；台湾另有商标法与公平交易法下的仿冒风险 |

---

## 一次提交即可完成的修改清单

下表按风险排序，行号对应当前工作区的 JPN.MD。前五项会直接误导用户或造成依赖错误，应优先处理。

| 优先 | 位置 | 修改 |
|---|---|---|
| 1 | 第 28 行、ADR-04 | 删除「Firefox 不支援」；改写为 Chrome 139+ 可用 `processLocally`、Firefox 160+ 桌面版纯本机识别、Safari 仅有 `webkit` 前缀；新增「浏览器本机识别」层，并规定不得静默退回云端 |
| 2 | ADR-02、第 107 行、`BlitzAndFSRSState` | 固定 `ts-fsrs@^6`、默认 FSRS-7、Node ≥ 24；新增 `fsrsModelVersion` 字段；更新 FSRS wiki 链接 |
| 3 | 第 182、232 行 | 「C1+／N1+」改为「C1（JLPT 认证上限：N1 总分 142 以上，仅限接受技能）」；口语交心目标另立站内评量，不挂 JLPT |
| 4 | 第 590 行 | 写明双重门槛、CEFR 分数段、不合格显示「＊」、最高只到 C1；链接改为 jlpt.jp `/e/cefrlevel/` 与国际交流基金页面 |
| 5 | 第 585 行 | 日本語検定 3 级、2 级改用官方目标层级；补上準級与令和 7 年度合格标准变更 |
| 6 | 第 152–153 行 | A 级只保留提取练习与间隔重复；交错练习、反馈（注明「即时不必然优于延迟」）、多媒体／双重编码、语块降到 B 级；游戏化改为「认知效果较稳健、动机与行为效果在严谨研究中不稳定」 |
| 7 | 第 226–232 行 | 增加「外部参照」一栏，列出 Japan Language Education Center 的汉字背景估算（N2 1,150–1,800 h、N1 1,700–2,600 h，非官方），并说明本表为什么更乐观，或干脆上调 |
| 8 | 第 565–567 行 | 规则 5、6、7 加入例外字例与「例外」标签；第 557 行引用佐藤圭司与中泽信幸的研究，并提醒部分学习者无法区分 -p／-t／-k |
| 9 | 第 550 行 | 汽車改为 `[2]` |
| 10 | 第 628、656、664 行 | CEJC 改为付费合约版的表述；UniDic 写明 BSD 选项可商用；BCCWJ 授权列为待查 |
| 11 | 第 716、717、719 行 | Safari 7 天清除写成「iOS 与 macOS、含 SW 与 Cache、`persist()` 不保证豁免」；自动播放扩及桌面；「复制不夹假名」改为尽力而为加开关 |
| 12 | 第 458、477 行、D271 | ご苦労様、なるほどですね标为「现代商务规范」；保険证改用「従来の健康保険証」，并加注日期 |

---

## 结论

这次查证呈现出一个模式：**JPN.MD 的硬伤已经不在日本官方制度上，而是在变化快的技术栈，以及被说得过满的研究结论上。** 检定和制度类事实九成以上与官方来源一致，几处偏差都只是官方用语不够精确。相比之下，Firefox 语音识别、ts-fsrs v6／FSRS-7 和 Chrome 本机识别这三项，全部是 2025–2026 年才发生的变化，说明 R10「每半年查核一次」的机制只覆盖检定还不够，**浏览器 API 与关键依赖也应纳入同一个查核周期**。学习科学部分的问题不在于引用了错误的文献，而在于把「条件成立才有效」的发现放进了「研究共识」那一级。这正是 v0.4.0 自己设下的证据分级规则想防止的，所以按规则重新分级，就能让规划与自己的主张保持一致。

有两个发现会改变产品方向，不只是改措辞。第一，**目前没有任何来源证实 Chrome 或 Firefox 有日语本机识别**，而 Whisper tiny 的日语字错率接近一半。所以「错误不外传」与「可靠的口说评分」目前很难兼得；在 Moonshine tiny-ja 的授权得到确认之前，M2 的发音层应以本机录音比对和自评为主。第二，**用台语文读音预测日语音读是 JPN 真正独有的优势**，学界也有支持，但规则 7 的例外恰好是台语最能帮上忙的地方：华语 x- 字可以用台语 s- 和 h- 来区分。把这条做成「先看台语」的分流规则，比原来的「华语 h-／x- → か行」更准确，也更能体现产品的差异化。
