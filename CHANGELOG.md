# Changelog

本项目重要配置演进与桌面端适配变更记录。

## [2027-01-02] 二进制 `.mrs` 规则集迁移至 GitHub Release (`mrs-latest`) 托管

- **`.mrs` 脱离 Git 历史**：从 Git 跟踪中移除 `mrs/*.mrs` 并将 `mrs/` 加入 [`.gitignore`](./.gitignore)，每日由 [`.github/workflows/update-mrs.yml`](./.github/workflows/update-mrs.yml) 编译后直接覆盖上传至固定 Release 标签 `mrs-latest`（`--clobber`），彻底避免二进制规则集膨胀 `.git` 对象库，并恢复每日自动更新。
- **切换主配置固定下载地址**：将 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 中 6 枚自编译 `.mrs` 规则集的 `url` 统一切换为 `https://github.com/lei-hesheng/Windows-Clash-Verge/releases/download/mrs-latest/<文件名>.mrs`。

## [2027-01-02] 去广告扩展规则瘦身与 Git 同步周期优化

- **切换 `OISD Big` → `OISD Small`**：将 [`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py) 中的 `OISD Big`（21.2 万域）替换为轻量版 `OISD Small`（`https://small.oisd.nl/`，7.0 万高频域），在保留 `category-ads-all`、`AWAvenue`、`AdRules` 与 `AdGuard 中文` 覆盖的基础上，将 `mrs/ads_extra.mrs` 从 `3.35 MB`（`365,185` 域）缩减至 **`2.17 MB`（`235,570` 域）**，体积下降约 `35.3%`。
- **优化自动重编同步周期**：将 [`.github/workflows/update-mrs.yml`](./.github/workflows/update-mrs.yml) 的定时任务由每日调整为每 3 天一次（`17 17 */3 * *`），与客户端 `201600s`（2.3 天）拉取周期对齐，大幅降低二进制 `.mrs` 频繁提交造成的 Git 历史膨胀。

## [2027-01-02] 整合 AdRules (`dns.txt`) 与 OISD Big 至 `mrs/ads_extra.mrs`

- **扩展并去重编译去广告规则**：在 [`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py) 中新增 `Cats-Team/AdRules`（`dns.txt`）与 `OISD Big`（`https://big.oisd.nl/`）上游源，与 AdGuard 中文规则、HTTPDNS 及 PCDN 域名合并，自动排除 `@@` 例外、已覆盖 `category-ads-all` / `AWAvenue` 广告域、父子域重复项及私有/系统/苹果/微软等白名单域，重新编译生成 `mrs/ads_extra.mrs`（`365,185` 条去重域名，压缩体积约 `3.35 MB`），随 `update-mrs.yml` 每日自动同步更新。
- **同步更新说明文档**：更新 [`README.md`](./README.md) 中的规则数量统计、去广告扩展规则来源表与开源致谢列表。

## [2027-01-01] 补全全仓库 GNU GPL-3.0 协议头与衍生再分发合规要求

- **补齐源文件与配置协议头**：为 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 与 [`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py) 补充 `SPDX-License-Identifier: GPL-3.0-or-later` 与版权声明头。
- **明确 GPL-3.0 合规条款**：在 [`README.md`](./README.md) License 章节明确同协议开源传染性、版权/致谢保留要求，以及二进制 `mrs/*.mrs` 对应源码与构建脚本（`scripts/build_mrs_rulesets.py`）的随附公开义务。

## [2027-01-01] 仓库开源协议切换为 GNU GPL-3.0

- **切换开源协议至 GPL-3.0**：将仓库 [`LICENSE`](./LICENSE) 替换为官方 `GNU General Public License v3.0` 全文，并同步更新 [`README.md`](./README.md) 中的协议徽章、目录树说明与文末 License 声明。

## [2026-12-31] 统一 `mrs/*.mrs` 命名规范（`<分类>_<用途>.mrs`）

- **统一自编译规则集命名**：将 `mrs/` 下 6 枚自编译二进制规则集统一规范为 `<分类>_<用途>.mrs` 风格：`reject_domain.mrs` → **`ads_extra.mrs`**、`httpdns_ip.mrs` → **`ads_httpdns_ip.mrs`**、`telemetry.mrs` → **`ads_telemetry.mrs`**、`sukka_direct.mrs` → **`direct_extra.mrs`**（与 `ai_extra.mrs`、`ai_voice_ip.mrs` 保持一致），同步更新 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) URL 与 `./ruleset/wcv_*.mrs` 本地缓存路径、[`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py) 与 [`README.md`](./README.md)。

## [2026-12-31] 接入 AdGuard 中文浏览器规则并合并至 `mrs/reject_domain.mrs`

- **合并 AdGuard 中文规则（`filter_224_Chinese`）**：在 [`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py) 中接入 `AdguardTeam/FiltersRegistry` 官方 `filter_224_Chinese`，提取纯域名拦截条目（排除 `@@` 例外、已覆盖广告域及私有/系统/苹果/微软等白名单前缀），与原 HTTPDNS / PCDN 域名合并编译进单一二进制 `mrs/reject_domain.mrs`，随 `update-mrs.yml` 每日 01:17 自动重编同步；同步将 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) Stage 3 中的 `HTTPDNS与PCDN拦截` 更名为 `去广告扩展规则`（统一走 `🚫 广告拦截`）并更新 [`README.md`](./README.md)。

## [2026-12-31] 合并同类型拦截规则集 `httpdns.mrs` + `pcdn.mrs` 为 `reject_domain.mrs`

- **精简合并同行为 `.mrs` 文件**：将同为 `domain` 行为且同走 `🚫 广告拦截` 的 `mrs/httpdns.mrs` 与 `mrs/pcdn.mrs` 合并去重为单一 **`mrs/reject_domain.mrs`**（`97` 项，`1,238 B`），删除两个旧文件，减少一次远程规则集拉取；[`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml)（`36/36 = 100%` `.mrs`）、[`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py)、[`README.md`](./README.md) 与 [`.github/workflows/validate.yml`](./.github/workflows/validate.yml) 同步更新。

## [2026-12-31] 补充中国大陆直连网盘域名与境外热门软件精准分流

- **补充中国大陆直连域名**：经实测核查 `geosite/cn.mrs`（108,628 项）与 `sukka_direct.mrs` 已覆盖 DeepSeek/豆包/Kimi/智谱/阿里/飞书/小红书/抖音等主流国内服务，本次在 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) Stage 5 与 `dns.nameserver-policy`（`#DIRECT`）进一步补齐常用国内网盘直连域（`123pan.com`、`123pan.cn`、`lanzoui.com`、`lanzoux.com`、`lanzn.com`）。
- **补齐境外热门软件分流与 DNS 跟随**：对照 `MetaCubeX` 规则集排查缺口，同步在 Stage 6 与 `dns.nameserver-policy` 补齐：
  - `💬 即时通讯`：`kakao.com`
  - `📸 社交媒体`：`reddit.com`、`redd.it`、`redditstatic.com`、`redditmedia.com`、`pinterest.com`、`pinimg.com`、`tumblr.com`、`quora.com`
  - `📺 国外媒体`：`bilibili.tv`、`paramountplus.com`、`peacocktv.com`、`plex.tv`
  - `🚀 默认节点`（开发/效率软件）：`notion.so`、`notion.site`、`figma.com`、`linear.app`、`vercel.com`、`supabase.com`、`supabase.co`、`brew.sh`、`pypi.org`、`pythonhosted.org`、`stackoverflow.com`、`obsidian.md`、`raycast.com`、`warp.dev`、`1password.com`、`bitwarden.com`

## [2026-12-29] `🚀 节点选择` 重命名为 `🚀 默认节点` 并调整至策略组倒数第 5 位

- **策略组更名与位置调整**：将 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 中全量 `🚀 节点选择`（含 `dns`、`proxy-groups` 与 `rules`）统一重命名为更贴合职责的 **`🚀 默认节点`**，并将其在规则模式可见策略组中的顺序调整至倒数第 5 位（位于 `🌍 其它节点`、`📡 全部节点`、`🚫 广告拦截`、`🎯 全球直连` 之前）；同步更新 [`README.md`](./README.md)。

## [2026-12-29] 精简容灾组：移除 `🛡️ 稳态容灾`，仅保留 `🛡️ 自动容灾` 与 `🌐 非港容灾`

- **精简顶层容灾架构**：彻底移除隐藏组 `🛡️ 稳态容灾` 及各策略组中的引用，全配置仅保留 **`🛡️ 自动容灾`**（五区最低延迟）与 **`🌐 非港容灾`**（新加坡 → 日本 → 美国 → 台湾固定优先级 `fallback` 锁区容灾），同步更新 [`README.md`](./README.md)。

## [2026-12-29] 冷启动与配置重载测速分级加速（核心区优先探活，备用区按需惰性测速）

- **分级 `lazy` 探活策略**：在 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 中保留核心主力组（`🛡️ 自动容灾`、`🌐 非港容灾`、`🇭🇰 香港自动`、`🇸🇬 新加坡自动`、`🇯🇵 日本自动`）为 `lazy: false`（启动/重载即刻探活快速就绪），将低频备用组（`🛡️ 稳态容灾`、`🇹🇼 台湾自动`、`🇺🇸 美国自动`）调整为 `lazy: true`（按需延迟测速），显著降低冷启动与重载时的并发探活峰值，加快初始化速度。

## [2026-12-29] 迁移全部扩展 AI 域名至远程自编译 `mrs/ai_extra.mrs` 并修复 Gemini 提示香港不支持

- **修复 Gemini 提示香港不支持（`HKG`）**：将 `🔍 谷歌服务` 默认首选由 `🛡️ 自动容灾`（易选香港）调整为 **`🌐 非港容灾`**（`🇸🇬 新加坡 → 🇯🇵 日本 → 🇺🇸 美国 → 🇹🇼 台湾`），使 Google 账号认证（`accounts.google.com`）、`clients6.google.com`、`gstatic.com` 与 `🤖 AI服务` 共享同一非港出口区域，避免跨区会话触发 Gemini 香港地区限制。
- **远程自主更新 `mrs/ai_extra.mrs`（`AI扩展域名`）**：在 [`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py) 中接入 `Sukka ai.txt` 与 `MetaCubeX/meta-rules-dat`（`category-ai-!cn.list`）自动差集去重，连同 21 项主流海外 AI 平台域名（`zed.dev`、`augmentcode.com`、`cognition.ai`、`genspark.ai`、`difyai.com`、`udio.com`、`runwayml.com`、`pika.art`、`lumalabs.ai`、`heygen.com`、`ideogram.ai`、`civitai.com`、`together.ai`、`replicate.com`、`fireworks.ai`、`character.ai`、`ai.com`、Google Cloud Code / Jetski AI 域）一并编译为二进制 `mrs/ai_extra.mrs`，由 GitHub Actions `update-mrs.yml` 每周自动重编并推送；同步将 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 中 21 条内联 AI 域名收口为单一远程规则集 `AI扩展域名`（`interval: 1036800`，`37/37 = 100%` `.mrs`），流量与 DNS 均自动跟随 `🤖 AI服务` 远程更新；同时加固 `fetch_text` 为 5 次指数退避重试。

## [2026-12-29] 彻底移除 `lei-hesheng/zhouxingxing` 上游引用，转为纯开源规则独立维护

- **解除上游耦合**：移除 [`.github/upstream-sync.json`](./.github/upstream-sync.json) 与 [`.github/workflows/sync-upstream.yml`](./.github/workflows/sync-upstream.yml)，清理 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 顶部 `# Source:` 及 [`README.md`](./README.md) 中全部 `lei-hesheng/zhouxingxing` 引用。
- **规则集路径规范化与开源来源确认**：将 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 中 6 项自编译 `.mrs` 本地缓存路径由 `./ruleset/zhouxingxing_*.mrs` 重命名为 `./ruleset/wcv_*.mrs`；全部 `36` 项规则集 100% 源自公开开源项目（`MetaCubeX/meta-rules-dat`、`TG-Twilight/AWAvenue-Ads-Rule`、`VirgilClyne/GetSomeFries`、`Sukka Ruleset`），零依赖私有上游仓库。

## [2026-12-29] 合并 `🌐 非港稳态` 与 `🌐 非港容灾` 为单一固定优先级容灾组

- **合并非港容灾策略组**：移除隐藏的 `🌐 非港稳态`，将可见的 `🌐 非港容灾` 统一改为 `type: fallback` 固定优先级故障转移组，按 **`🇸🇬 新加坡自动` → `🇯🇵 日本自动` → `🇺🇸 美国自动` → `🇹🇼 台湾自动`** 顺序调度（`🤖 AI服务` 与 `🎵 TikTok` 均默认首选 `🌐 非港容灾`，手动地区顺序同步保持 `🇸🇬 新加坡节点` → `🇯🇵 日本节点` → `🇺🇸 美国节点` → `🇹🇼 台湾节点`），同步清理各策略组中的冗余 `🌐 非港稳态` 选项并更新 [`README.md`](./README.md)。

## [2026-12-27] DNS 分流按业务跟随对应策略组所选节点出站

- **海外 DoH 解析全量按业务跟随策略组节点（严格对齐分流优先级，消除跨区串线）**：
  - 在 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) `dns.nameserver-policy` 中，按 Stage 2/5/6 分流优先级重排策略顺序并将全部内联 AI 域名（`+.ai.com`、`cloud.zed.dev`、Google Cloud Code / Jetski AI 域、ChatGPT 语音域、`+.copilot.microsoft.com`）及 `苹果智能AI`、`AI国际域名` 置于 `GitHub服务`、`+.gstatic.com`、`谷歌服务域名` 与 `常见代理域名` 之前，确保 Gemini / AI Studio / Gemini 静态资源 / Copilot 等全部严格从 `#🤖 AI服务` 当前所选节点出站（避免被谷歌/通用规则集截胡导致 DNS 与节点跨区）；
  - 同步将 `YouTube服务`（含与谷歌重合的 173 项域名）置于 `谷歌服务域名` 之前，将内联海外流媒体（Netflix / Disney+ / Spotify / Prime Video / HBO / 巴哈姆特）置于 `常见代理域名` 之前，确保所有业务 DNS 出口与其选中节点区域 100% 一致；同步更新 [`README.md`](./README.md) 说明。

## [2026-12-27] 移除不再使用的 `override.js` 扩展脚本并精简 CI 流程

- **删除 `override.js`**：鉴于实际使用采用「远程主配置 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) + 本地 Merge 覆写」方案（无需在客户端挂载 JS 扩展脚本），移除冗余的 `override.js` 以降低后续配置维护与上游同步成本。
- **同步精简 CI 与文档**：清理 [`.github/workflows/validate.yml`](./.github/workflows/validate.yml) 与 [`.github/workflows/update-mrs.yml`](./.github/workflows/update-mrs.yml) 中的 Node.js / `override.js` 等价性校验步骤，并同步更新 [`.github/workflows/sync-upstream.yml`](./.github/workflows/sync-upstream.yml)、[`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py) 与 [`README.md`](./README.md) 中的相关说明。

## [2026-12-27] 策略组图标无损清晰度与运行内存深度优化（`-75%` 位图内存）

- **24 枚策略组图标无损面积积分优化（`512×512` → `256×256` `*-256.png`）**：
  - 针对 Clash Verge Rev（WebView2 / Chromium）按像素尺寸解码为 32 位 `BGRA` 位图与 GPU 纹理的内存机制，采用与矢量像素覆盖严格一致的 **2×2 面积积分（`Image.Resampling.BOX`）** 对全部 `24` 枚图标精确整数倍下采样至 **`256×256`**（在 Windows `100%`–`400%` HiDPI 界面图标尺寸下保留 >5 倍过采样余量，视觉清晰度无损、无 Sinc 振铃光晕），并保留 32 位全彩 RGBA 无渐变色带、归零纯透明像素 `(0,0,0,0)` 并以自适应 PNG 行滤波与最大 zlib 压缩封装。
  - 实测 `24` 枚图标的解码位图与显存理论占用由 **`24.00 MiB`** 降至 **`6.00 MiB`（`-75.00%`）**，磁盘与网络传输总体积由 **`564,734 B`** 降至 **`273,881 B`（`-51.50%`）**。
- **缓存隔离与引用收敛**：
  - 重命名为 `*-256.png` 并清理旧版 `*-hd.png` 文件，彻底绕过 Clash Verge Rev 仅按 URL 末段文件名缓存的旧 `512×512` 本地缓存；同时将 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 与 [`override.js`](./override.js) 全部 `32` 处策略组图标 URL 统一指向 `main/icons/*-256.png`（消除过时固定提交哈希与冗余常量）。

## [2026-12-27] 100% 二进制 `.mrs` 编译、24 小时防旁路加固、Gemini 修复与云端自主更新

- **修复 Gemini 误判 `HKG` 问题与优化非港 AI 稳态默认策略**：
  - 实测定位部分台湾跨境节点会被 Cloudflare 识别为 `TW` 但被 Google 地理库判为 `HKG` 导致 Gemini 解锁失败；将 `🌐 非港稳态` 与 `🌐 非港容灾` 优先级调整为 **`🇸🇬 新加坡自动` → `🇯🇵 日本自动` → `🇺🇸 美国自动` → `🇹🇼 台湾自动`**，并将 `🤖 AI服务` 与 `AI国际域名`/`苹果智能AI` DNS 出站默认指向 **`🌐 非港稳态`**，确保 Gemini (`SGP`)、Claude (`SG`)、ChatGPT (`SG`) 24 小时稳定解锁且不因延迟抖动频繁切 IP（同步更新 [`override.js`](./override.js)）。

- **全量规则集 100% 二进制 `.mrs` 化（`36 / 36 = 100%` `.mrs`，免加载 `ASN.mmdb`）**：
  - 同步上游 [`lei-hesheng/zhouxingxing`](https://github.com/lei-hesheng/zhouxingxing) 最新编译体系并针对 Windows 桌面端适配，新增 [`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py)，将上游 HTTPDNS / PCDN / 遥测 / Sukka 直连 / AI 语音 IP 规则去重编译为 `mrs/` 下 `6` 枚二进制 `MRSv1` 文件（`43,100 B` 缩减至 `5,578 B`，`-87.1%`），并移除已被 `微软服务域名`（`microsoft.mrs`）100% 覆盖的 `微软国内CDN` 与已被 Anthropic CIDR 覆盖的 `IP-ASN,399358`，彻底消除运行时 `ASN.mmdb` 与 `Country.mmdb` 加载；所有 `36` 项规则集错峰间隔严格 `>= 28800s`（8 小时）。
- **24 小时防旁路与系统通道加固（Windows Mihomo 无损适配）**：
  - Stage 2 新增 Apple FaceTime / Game Center STUN 豁免（`AND,((NETWORK,UDP),(DST-PORT,3478-3479),(IP-CIDR,17.0.0.0/8,no-resolve))`）；Stage 3 接入 `HTTPDNS拦截`、`HTTPDNS拦截IP`、`PCDN拦截`、`遥测丢弃` 及 `DOMAIN-SUFFIX` 门控 `DOMAIN-WILDCARD` 规则（同时保留未被上游收录的 `edge.mountaintoys.cn` 并移除 Stash 专属 `,no-track`）；Stage 4 并入第三方 DoT/DoQ `853` 端口阻断；`hosts` 补齐 `dns.pub`；`fake-ip-filter`、`nameserver-policy` 与 Stage 5 同步补齐 Apple 推送（`+.push.apple.com`）、OTA、时间同步、VoWiFi 及招行/迅雷等高频例外；清理 `49` 条已被前置 `.mrs` 100% 覆盖的重复内联域名，并在 Stage 7 收口 Sukka 9 条学术关键词至单一 `OR` 门控规则，同步更新 [`override.js`](./override.js) 保持 100% 深度等价。
- **GitHub Actions 云端无人值守自主更新闭环**：
  - 新增 [`.github/workflows/update-mrs.yml`](./.github/workflows/update-mrs.yml)（每周定时重编 `mrs/*.mrs`，在推送前执行 `override.js` 等价与最新 Mihomo `-t` 校验后自动推送 `main`）与 [`.github/workflows/sync-upstream.yml`](./.github/workflows/sync-upstream.yml)（每日比对 [`.github/upstream-sync.json`](./.github/upstream-sync.json) 与上游 `zhouxingxing.yaml` 最新提交，发现上游结构更新即自动生成/更新追踪 Issue），并强化 [`.github/workflows/validate.yml`](./.github/workflows/validate.yml) 的本地 `.mrs` 校验与错峰间距断言。

## [2026-12-27] 体积、运行内存、加载速度与 24 小时稳态无损优化

- **重构 [`override.js`](./override.js)（体积 ↓ ~48%，消除运行时 `JSON.stringify`/`JSON.parse` 深拷贝）**：提取 DoH 列表、规则源前缀、策略组排序与正则常量为共享配置与纯工厂函数，按需直接构建独立配置对象并移除 8 次 `JSON.parse(JSON.stringify(...))` 序列化克隆；文件体积由 `60,044` 字节（`1,664` 行）精简至 `31,172` 字节（`807` 行），同时保持每次调用返回互不污染的独立对象且与主配置 YAML 100% 深拷贝等价。
- **规则热路径与内核低内存参数显式锁定**：在 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 模块 03 显式声明 `geodata-loader: memconservative` 与 `geosite-matcher: succinct`；将 Stage 4 WebRTC 12 分支 `OR` 端口树合并为单条多范围匹配 `DST-PORT,3478-3479/5348-5349/19302-19309,REJECT-DROP`（经 `verge-mihomo v1.19.35` 实测端口范围匹配精确一致），保留全量 `lazy: false` 主动探活保障 24 小时无人值守不间断运行。
- **增强 CI 多调用引用隔离与上游载荷巡检**：在 [`.github/workflows/validate.yml`](./.github/workflows/validate.yml) 增加对 `override.js` 连续调用并篡改首份输出的隔离断言，以及 61 条远程规则集/Geo/图标的真实载荷头校验（拦截假 200 HTML 页面）；同步为 [`override.js`](./override.js) 与 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) `proxy-providers` 补充 `max-failed-times: 2` 24 小时主动故障重测。

## [2026-12-27] 对标开源顶尖配置补齐全套高阶功能、扩展脚本与自动化巡检

- **内核稳定性与增量缓存增强**：新增 `global-ua: clash.meta`、`etag-support: true`（HTTP 304 省流增量更新）并预置内置 `ntp:` 配置块（`ntp.aliyun.com`、`write-to-system: false`；经实测 `verge-mihomo v1.19.35` 在 Windows TUN 严格路由下双栈 UDP 绑口易超时，默认置 `enable: false` 避免告警日志，非 TUN 场景按需开启）；在 `tun` 中显式配置 `mtu: 1500`、`disable-icmp-forwarding: false` 及防 DNS 泄露说明版 `route-exclude-address` 注释。
- **抗抖动防风控容灾与协议清洗**：保持 24 枚可见组与统一高清图标不变，将 `🌐 非港容灾` 容差提升至 `100ms`、5 个区域 `*-自动` 组容差提升至 `50ms`，并新增隐藏 `type: fallback` 稳态故障转移组 **`🛡️ 稳态容灾`** 与 **`🌐 非港稳态`**（严选 0 抖动固定区序列，专治 Claude / ChatGPT / 海外支付账号频繁切 IP 风控）；所有通配选节点组补充 `exclude-type: 'Direct|Reject'`。
- **Stage 6 高频海外金融与学术规则补齐**：在 `common` / `Match` 之前补充 PayPal（`paypal.com`、`paypalobjects.com`）、Stripe、Wise（`wise.com`、`transferwise.com`）与 `arxiv.org` 直达分流，避免落入 `🐟 漏网之鱼`。
- **新增 `override.js` 扩展脚本与 GitHub Actions CI**：新增原生适配 Clash Verge Rev 的 [`override.js`](./override.js)（支持直接保留原机场订阅与流量条注入全套配置）及 [`.github/workflows/validate.yml`](./.github/workflows/validate.yml)（每次提交与每周定期自动执行最新 Mihomo 内核 `-t` 校验、`override.js` 等价比对，以及全部 `33` 项规则集、`4` 项 Geo URL 和 `24` 枚图标的 HTTP 存活巡检）。

## [2026-12-27] 规范主配置注释结构，文字注释全部独立置于代码上方

- **全局模块化纯文字注释与零行尾注释**：为 `Windows-Clash-Verge.yaml` 全部 11 个主模块、子块与 8 阶段规则漏斗补充独立文字注释并空行分隔，移除装饰分割线及所有与代码同行的行尾 `#` 注释（含 `prefer-h3`、`respect-rules`、节点模板示例与 `README.md` 示例块），保持 `yaml.safe_load` 解析结果与原配置 100% 等价。
- **统一 DNS 出站参数引号格式**：将 `proxy-server-nameserver`、`direct-nameserver`、`nameserver` 下的 `#DIRECT` 与 `#🚀 节点选择` 地址统一加上单引号并与 `nameserver-policy` 对齐，防止编辑器将出站绑定语法误高亮为行内注释，并补充提示说明。

## [2026-12-27] 无损 `.mrs` 规则升级、免 `Country.mmdb` 与热路径优化

- **`苹果国内CDN` 无损切换为二进制 `.mrs`**：改用 `MetaCubeX/meta-rules-dat` 的 `apple-cn.mrs`（165 条规则，经集合比对 100% 覆盖原 Sukka `apple_cdn.txt` 且补充 6 条国内 Apple CDN 域名）；其余 `3` 项 Sukka 文本规则集（`AI语音IP段`、`微软国内CDN`、`Sukka直连规则`）因包含独有规则或 `classical` 混合语法而完整保留，全配置二进制 `.mrs` 比例提升至 `30 / 33`。
- **新增 `局域网IP段`（`geoip/private.mrs`）并消除 `GEOIP,LAN` / `GEOIP,CN`**：在 Stage 2 保留 13 条核心内联 `IP-CIDR`/`IP-CIDR6` 离线保底的基础上，追加 `MetaCubeX/meta-rules-dat` `geoip/private.mrs`（28 条全量私网与保留段）；在 Stage 5 QUIC 阻断与 Stage 8 兜底中移除与 `中国大陆IP段`（`geoip/cn.mrs`）重复的 `GEOIP,CN`，使配置运行不再加载 `Country.mmdb`。
- **Stage 3.5 UDP `AND` 条件短路优化**：将微信 / QQ / 企微 / Discord / Telegram 6 条进程 UDP 规则统一调整为 `(NETWORK,UDP)` 前置的 `(AND,((NETWORK,UDP),(PROCESS-NAME,...)))`，使海量普通 TCP 连接在内核规则匹配阶段无需触发 Windows 进程查表即可直接短路跳过。
- **同步更新 `README.md`**：更新 `33` 项规则集清单、Mermaid 分流图与首次导入手动更新规则集说明；实测无 `Country.mmdb` 热缓存稳态 `WorkingSet` ~47 MB、`Private` ~80 MB、20 域名 DoH 基准 20/20 (`0.90s`)、零明文 DNS 与零错误/警告日志。

## [2026-12-26] 补全所有引用开源项目的上游致谢

- **完善 `README.md` 第八节上游致谢**：按「配置母本与生态支撑」「规则集与 GeoIP/GeoSite 开源数据上游」「策略组矢量图标资产与构建工具」三大类补全全部引用的开源项目（含 `SukkaW/Surge`、`felixonmars/dnsmasq-china-list`、`devicons`、`Bootstrap Icons`、`twemoji`、`resvg`、`Pillow`、`numpy`、`Stash` 等）。

## [2026-12-26] 补充冷启动 10 秒热身期与直连延迟显示说明

- **完善 `README.md` 使用说明**：在第四节补充软件冷启动前 ~10 秒内嵌 `url-test` `fastSingle` 热身期（方案 A 保持极简 5 项 / 4 项面板与 `empty-fallback: REJECT`）以及 Clash Verge Rev 对 `DIRECT` 预设项隐藏延迟数字的说明，并同步校准第七节 DoH 出口组描述。

## [2026-12-26] 明确仓库定位为“DNS 防泄露”配置模板

- **文档与仓库简介语义校准**：将 `README.md`、GitHub 仓库简介与 `TUN` 注释中的泛称“防泄露”统一调整为更精准的“DNS 防泄露”。

## [2026-12-26] 24 小时主动保活探活与非港 DNS 出口对齐优化

- **全面启用主动周期探活（`lazy: false`）**：将 `🛡️ 自动容灾`、`🌐 非港容灾`、5 个区域 `url-test` 子组及 `proxy-providers` 示例模板统一由 `lazy: true` 改为 `lazy: false`，防止系统空闲 >10 分钟后跳过后台健康检查导致备用地区延迟与存活状态过期，确保 24 小时无人干预故障秒级切换。
- **非港服务 DNS 出口对齐**：在 `dns.nameserver-policy` 中将 `苹果智能AI`、`AI国际域名` 与 `TikTok服务` 规则集的海外 DoH 出站由 `#🚀 节点选择` 改为 `#🌐 非港容灾`，使 DNS 解析出口地域与非港代理策略保持一致。

## [2026-12-26] 新增 `🌐 非港容灾` 策略组（台/新/日/美 24 小时自动容灾）

- **新增 `🌐 非港容灾`（`url-test`）**：固定包含 `🇹🇼 台湾自动`、`🇸🇬 新加坡自动`、`🇯🇵 日本自动`、`🇺🇸 美国自动` 4 个非港核心区自动选择组（严格排除香港，屏蔽 `>=1.5x` 高倍率及实验/信息节点，统一继承 `empty-fallback: REJECT` 与 `204` 严格探活）。
- **`🎵 TikTok` 与 `🤖 AI服务` 默认切换至 `🌐 非港容灾`**：支持台/新/日/美四区 24 小时自动跨区容灾并保留手动指定单区入口，同时严格维持不含 `🇭🇰 香港节点`、`🛡️ 自动容灾` 与 `🚀 节点选择`。
- **其余策略组与配套图标同步**：为 `🚀 节点选择`、各常规海外业务组及 `GLOBAL` 补充 `🌐 非港容灾` 备选（默认策略不变）；新增统一 `512×512` 高清圆角矢量图标 `icons/failover-nonhk-hd.png`。

## [2026-12-26] 精简自动容灾面板为五大核心区最低延迟自动组

- **`🛡️ 自动容灾` 面板极简化（5 项）**：将 `🛡️ 自动容灾` 从直接平铺 37 个节点收拢为固定 5 个核心地区自动选择组（`🇭🇰 香港自动`、`🇺🇸 美国自动`、`🇸🇬 新加坡自动`、`🇹🇼 台湾自动`、`🇯🇵 日本自动`），面板仅呈现各区当前最低延迟节点且保持 24 小时跨区自动容灾。
- **冷启动防泄漏加固（`empty-fallback: REJECT`）**：为 5 个隐藏区域 `url-test` 子组统一增加 `empty-fallback: REJECT`，消除嵌套 `url-test` 在订阅加载窗口期回退 `COMPATIBLE`（等效 `DIRECT`）的问题。

## [2026-12-26] 面向 24 小时不间断运行重构自动容灾与非港台湾默认策略

### Changed / Optimized
- **`🛡️ 自动容灾` 严格聚焦五大核心区（香港 / 美国 / 新加坡 / 台湾 / 日本）**：采用扁平化直采测速（规避 Mihomo `url-test` 嵌套代理组在冷启动时的 `COMPATIBLE` 竞态回退），排除 `>=1.5x` 高倍率与实验/公告节点，不因 AI 策略而自动排除香港；常规海外业务与 `GLOBAL` 默认首位均选 `🛡️ 自动容灾`。
- **移除额外隐藏组 `🛡️ 非港容灾` / `🛡️ 台湾优先容灾`，`🤖 AI服务` 与 `🎵 TikTok` 直接默认选择 `🇹🇼 台湾节点`**：并从其候选列表剔除 `🇭🇰 香港节点`、`🛡️ 自动容灾` 与 `🚀 节点选择`，从源头防止香港节点进入 AI / TikTok，同时由 `🇹🇼 台湾节点` 首项 `🇹🇼 台湾自动` 保障 1x 台湾线路自动优选与故障转移。
- **24 小时不间断运行加固**：
  - 为 `🛡️ 自动容灾`、5 个地区隐藏自动组及模板 `health-check` 启用 `expected-status: 204`（防止假 200/302/502 劫持误判存活）、`timeout: 3000`、`max-failed-times: 2`（连续 2 次失败即强制重测切换），地区自动组 `tolerance` 调整为 `20ms` 减少不必要抖动。
  - 将 TCP Keep-Alive 调优为 `keep-alive-idle: 120`、`keep-alive-interval: 30`、`disable-keep-alive: false`，降低运营商/路由器 NAT 超时导致的 24 小时挂机长连接无声断线。
  - 开启 `geo-auto-update: true`（`geo-update-interval: 168` 每周自动更新 GeoIP / GeoSite / ASN），并在 `proxy-server-nameserver` 补充 `https://dns.alidns.com/dns-query#DIRECT` 形成阿里 + DNSPod 双厂商 IP/域名冗余。

---

## [2026-12-26] 自动容灾仅保留五大核心区，AI / TikTok 自动排除香港

### Changed
- **`🛡️ 自动容灾` 仅保留五大核心区**（香港 / 新加坡 / 日本 / 台湾 / 美国）节点，且**包含香港**，不再受 AI 类“排除香港”策略影响；仍屏蔽 `>=1.5x` 高倍率、实验与信息节点，`url-test` · `interval: 600` · `lazy: true` 按需测速。
- **新增隐藏组 `🛡️ 非港容灾`**（`hidden: true`，与自动容灾参数一致但**自动排除香港**）：`🤖 AI服务` 与 `🎵 TikTok` 默认选用它，既能享受自动容灾，又避开香港节点的 AI / TikTok 风控；其余业务组仍默认 `🛡️ 自动容灾`。

---

## [2026-12-26] 优化自动容灾节点过滤（屏蔽高倍率）与默认首位对齐

### Changed / Fixed
- **`🛡️ 自动容灾` 与 5 个地区自动子组屏蔽 `>=1.5x` 高倍率节点**：沿用上游 `exclude-filter` 规则过滤高倍率家宽、实验及信息节点，保持 `type: url-test`、`interval: 600s`、`tolerance: 50ms`、`lazy: true`（按需测速、闲时自动休眠），优先分配香港等低延迟 1x 稳定节点并自动容灾；同时保留手动 `select` 组内的家宽/高倍率选项供按需点选。
- **非 AI/TikTok 业务默认首位统一回 `🛡️ 自动容灾`**：将 `💬 即时通讯`、`🔍 谷歌服务`、`▶️ YouTube`、`📸 社交媒体`、`🐱 GitHub`、`📺 国外媒体`、`🏎️ 测速工具`、`🐟 漏网之鱼` 的首项默认改为 `🛡️ 自动容灾`（`🚀 节点选择` 置为第二项以便随时整体手动切换）；`🤖 AI服务` 与 `🎵 TikTok` 继续保持默认台湾 / 日本以避开香港风控。

---

## [2026-12-26] 重构手动切换节点与全局总控策略组架构

### Changed / Fixed
- **新增顶层 `🚀 节点选择` 总控（`select`）并配齐 512×512 高清图标（`icons/proxy-hd.png`）**：作为 `proxy-groups` 首位可见策略组，聚合 `🛡️ 自动容灾`、`📡 全部节点`、5 大地区组、`🌍 其它节点` 与 `🎯 全球直连`，并放在 `🍎 苹果服务` 之前避免触发 Clash Verge 自动联动误切苹果服务。
- **消除「孤岛死组」与区域未联动问题**：将 `📡 全部节点` 与 `🌍 其它节点` 接入 `🚀 节点选择` 及各业务分流组，在其中手动选节点可立即生效并全网跟随。
- **5 大地区组改回 `select` + 隐藏地区自动测速子组（`hidden: true`）**：`🇭🇰 香港节点`、`🇸🇬 新加坡节点`、`🇯🇵 日本节点`、`🇹🇼 台湾节点`、`🇺🇸 美国节点` 均改为 `select`，首项放置对应的 `url-test` 隐藏子组，既能默认自动优选低延迟，也能手动稳定固定单节点不出现 `url-test` 点击二次 `unfix` 或钉死无响应节点的问题；同时将 `🛡️ 自动容灾` 改为直接筛选 5 大地区节点测速（避免嵌套 `url-test` 初始化竞争问题）。
- **DNS 与常规代理规则全面跟随总控**：将 `dns.nameserver`、海外 `nameserver-policy` 的 `#` 出站标记以及 Stage 1/6/7 通用代理规则从 `#🛡️ 自动容灾` / `🛡️ 自动容灾` 统一迁至 `#🚀 节点选择` / `🚀 节点选择`。
- **显式补齐 `GLOBAL` 策略组顺序**：首项指向 `🚀 节点选择`，防止顶部切换至「全局」模式时默认落入 `DIRECT` 导致外网无法连接。

---

## [2026-12-26] 升级 512×512 高清纯矢量统一图标并清理无用图标

### Changed / Cleaned
- **全量纯矢量高清重制（`512×512`）**：摒弃低分辨率位图放大方案，改用官方矢量 SVG（`simple-icons`、`lipis/flag-icons` 与定制几何矢量路径）经 `resvg` 原生高精度渲染生成全部 22 个 `512×512` PNG 图标（统一圆角白底微边框卡片、统一视觉比例与圆形地区旗帜框）。
- **彻底绕过客户端本地旧缓存**：针对 Clash Verge Rev（`use-icon-cache.ts`）按 URL 末段文件名缓存的机制，将 22 个图标文件重命名为 `*-hd.png` 并更新 `Windows-Clash-Verge.yaml` 全部引用（指向提交 `ae73f84c`），更新订阅后客户端即可自动拉取新图标。
- **清理无用图标**：删除仓库 `icons/` 目录及 GitHub 远端全部 22 个旧版 `256×256` 图标，远端与本地仅保留配置实际引用的 22 个高清图标文件。

---

## [2026-12-26] 重构防 DNS 泄露体系与 Windows TUN 严格路由适配

### Changed / Fixed
- **全加密 DNS 与出站隔离重构**：
  - `default-nameserver` 升级为纯 IP 加密 DoT/DoH（`tls://223.5.5.5`、`tls://1.12.12.12`、`https://223.5.5.5/dns-query`、`https://1.12.12.12/dns-query`），彻底移除明文 `UDP/53`。
  - `proxy-server-nameserver` 与 `direct-nameserver` 显式追加 `#DIRECT` 标签走中国大陆加密 DoH，配合 `respect-rules: true`、`prefer-h3: false` 与 `listen: 127.0.0.1:1053`、`fake-ip-filter-mode: blacklist` 避免自举与规则死锁。
  - `nameserver` 显式将 Google（`8.8.8.8` / `dns.google`）与 Cloudflare（`1.1.1.1` / `cloudflare-dns.com`）加密 DoH 绑定 `#🛡️ 自动容灾`，并在 `hosts` 中预设 4 个 DoH 域名 IP，防止启动与冷缓存阶段回退直连或自举泄密。
- **精细化重构 `nameserver-policy` 分层**：
  - 剔除原本指向国内 DNS 但内含大量境外域名的宽泛规则集（`苹果服务域名`、`微软服务域名`、`游戏下载CDN`、`BT下载Tracker`）与私网规则误导，改用精准的国内规则集（`中国大陆域名`、`苹果国内CDN`、`微软中国服务`、`国内游戏平台`、`NTP授时服务`）及明确的 Steam / 网易 / Office 国内 CDN；
  - 将境外规则集（`AI国际域名`、`TikTok服务`、`常见代理域名`、`AppleTV流媒体`、`苹果智能AI`）与常见 DNS/IP 泄露检测域名置于国内规则之前强制走代理加密 DNS，同时在 `.cn` 与 `中国大陆域名` 之后承接 `IP归属地检测` 与 `网速测试服务`，兼顾防泄露与国内工具访问。
  - 为 `*.internal`、`*.mshome.net`、`host.docker.internal`、`+.in-addr.arpa`、`+.ip6.arpa` 指定 `system` 解析。
- **TUN、Stage 1 与 Stage 2 加固**：新增 `tun` 配置段（`enable: true`、`stack: mixed`、`auto-route: true`、`strict-route: true`、`dns-hijack: [any:53, tcp://any:53]`）；Stage 1 补充 `8.8.4.4`、`1.0.0.1` 及对应 IPv6 / `DOMAIN-SUFFIX` 规则；Stage 2 为 `AI语音IP段` 补充 `,no-resolve` 防止触发额外 DNS 解析。
- **文档补充**：在 `README.md` 补充 Clash Verge Rev Windows 防 DNS 泄露客户端 UI 必查清单（严格路由、关闭 UI IPv6 联动覆写、服务模式、关闭浏览器独立安全 DNS）。

---

## [2026-12-26] 统一策略组视觉图标（圆角白底微边框卡片风）

### Changed
- 基于 `Koolson/Qure`（Color）同源图标统一重制并托管 22 个 `256×256`「圆角白底微边框卡片风」策略组图标至 `icons/` 目录（统一内边距、圆角半径与边框，并为旗帜图标补充细腻描边以防白底融边）。
- 完整保留策略组名称与 Emoji 兼容手机端规则，将 `Windows-Clash-Verge.yaml` 全部 22 处 `icon:` 链接指向本仓库固定 Commit Hash，避免 Clash Verge 本地缓存残留旧图。
- 同步更新 `README.md` 目录结构、优化说明与 `Koolson/Qure` 上游致谢。

---

## [2026-12-26] Windows 桌面端全量优化

### Added / Changed
- **基础与连接参数优化**：显式启用 `unified-delay: true`、`find-process-mode: strict`、`keep-alive-idle: 600`、`keep-alive-interval: 60` 与 `profile` 状态持久化（`store-selected: true`、`store-fake-ip: true`）。
- **DNS 防泄露与缓存强化**：补充 `direct-nameserver`（阿里 / DNSPod DoH）与 `direct-nameserver-follow-policy: true`，避免 `respect-rules: true` 下未在 `nameserver-policy` 中列出的直连域名回退走海外 DNS；开启 `cache-algorithm: arc` 缓存算法。
- **桌面端 `fake-ip-filter` 补充**：新增 `+.in-addr.arpa`、`+.ip6.arpa`、`time.windows.com`、`time.*.com`、`time.*.gov`、`pool.ntp.org`、`localhost.work.weixin.qq.com`、`+.steamcontent.com`、`+.steamserver.net`、`*.mshome.net`、`host.docker.internal`。
- **Sniffer 细化**：全局保持 `override-destination: false`，单独对明文 `HTTP` 启用 `override-destination: true`，补充流媒体 `force-domain` 与 `dlg.io.mi.com` 跳过项。
- **桌面端进程例外与下载防跑流量（Stage 3.5）**：
  - 放行腾讯会议（`wemeetapp.exe`）、ToDesk / 向日葵远程桌面直连；
  - 针对微信 / QQ / 企微仅放行 `UDP`（保留内置浏览器网页走广告/代理分流），针对 `Discord.exe` / `Telegram.exe` 仅放行 `UDP` 走 `💬 即时通讯`，防止 Stage 4 WebRTC `REJECT-DROP` 误杀桌面音视频通话；
  - 新增 `qBittorrent`、`aria2c`、`Motrix`、百度网盘、迅雷进程直连，防止大文件/P2P 下载消耗代理流量。
- **节点模板示例增强**：在 `proxies` 与 `proxy-providers` 注释示例中补充 Mihomo v1.19+ 规范的 `client-fingerprint`、`dialer-proxy` 链式代理与 `override` 用法（经实测验证，Mihomo v1.19.35 已移除全局 `global-client-fingerprint`，需按节点或 Provider 覆写配置）。
- **文档模板完善**：在 `README.md` 补充完整的 Clash Verge Merge 覆写注入模板（含 `proxy: DIRECT`、`header` 与 `health-check`）、本地 `proxies`（SS / VLESS / Hysteria2）节点模板以及 `providers/nodes.yaml` 外部文件模板说明。

---

## [2026-12-26] 初始化仓库与基础迁移

### Added
- 从上游 Stash 配置 [`lei-hesheng/zhouxingxing`](https://github.com/lei-hesheng/zhouxingxing) 迁移生成 `Windows-Clash-Verge.yaml`：移除 `,no-track` 与 `PROTOCOL,STUN`，迁移 `follow-rule` → `respect-rules`、`proxy-hosts` → `hosts`，补充 `sniffer`，改写 `proxy-providers` 模板并保留 32 项规则集与 22 个策略组。
- 添加 `README.md`、`MIT LICENSE` 与 `.gitignore`。
