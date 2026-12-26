<div align="center">

# Windows-Clash-Verge

**面向 Windows 端 Clash Verge Rev（Mihomo / Clash.Meta 内核）的高性能、防泄露、纯规则分流配置模板**

[![Client](https://img.shields.io/badge/Client-Clash%20Verge%20Rev-blue?style=flat-square)](https://github.com/clash-verge-rev/clash-verge-rev)
[![Core](https://img.shields.io/badge/Core-Mihomo%20(Clash.Meta)-orange?style=flat-square)](https://github.com/MetaCubeX/mihomo)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)
[![Rule Providers](https://img.shields.io/badge/Rule%20Providers-32-orange?style=flat-square)](#六32-项远程规则集与错峰周期)
[![Proxy Groups](https://img.shields.io/badge/Proxy%20Groups-22-purple?style=flat-square)](#五22-个策略组架构说明)

</div>

---

## 一、项目定位与核心特性

`Windows-Clash-Verge` 是基于上游 Stash 配置母本 [`lei-hesheng/zhouxingxing`](https://github.com/lei-hesheng/zhouxingxing) 完整复刻并适配 Windows 端 **Clash Verge Rev（Mihomo / Clash.Meta 内核）** 的开源分流配置模板（**不含任何私人机场节点，已预留本地添加位置**）：

- **🚀 8 阶段规则引擎漏斗（高命中 `O(L)` 前置）**
  - 核心远程规则采用二进制 `.mrs` Radix Trie 字典树，匹配复杂度与域名长度相关，与规则体量无关。
  - 通过 `中国大陆域名`（`cn.mrs`）在中段提前截断大多数国内常见流量，绕开后方 `国际游戏平台`、30 条低频 IP 检测规则，以及仅剩的 2 个非 IP `classical` 顺序扫描规则集（`微软国内CDN`、`Sukka直连规则`）。
  - 保留受关键字门控的正则规则（`AND,((DOMAIN-KEYWORD,turn),(DOMAIN-REGEX,...))`），避免常规流量触发全局正则回溯。
- **🔒 DNS、Sniffer 与 WebRTC 全链路防泄露**
  - 启用 `Fake-IP` + `respect-rules: true`（由原 Stash `follow-rule: true` 转换），配合静态 `hosts` 引导解析阿里 / DNSPod DoH 与 `services.googleapis.cn` 域名重写。
  - 启用 `sniffer`（HTTP / TLS / QUIC 域名嗅探）复刻 Stash 默认域名探测能力，确保 Windows TUN 模式下域名规则与非 CN QUIC（`UDP/443`）阻断精准生效，同时跳过向日葵、ToDesk、米家、Apple 推送与微信/QQ 域名。
  - WebRTC 采用 5 项关键词预拦截 + `turn` 门控正则 + 单一扁平 12 端口 `REJECT-DROP` 阻断树，防止真实公网 IP 泄露。
- **🔋 32 项远程规则错峰更新（1 ~ 14 天）**
  - 全部 32 个 `rule-providers` 的 `interval` 从 `86400s`（1 天）到 `1209600s`（14 天）错峰分布，避免集中拉取引发更新超时或限流。
- **🎯 纯净占位与自动地区选路**
  - 模板保持 `proxies: []` 纯净结构，预留本地直填与 `proxy-providers` 两种接入方式；地区组均开启 `include-all-proxies: true` 与 `include-all-providers: true`，并内置无效信息节点正则过滤。

---

## 二、分流漏斗工作流

```mermaid
flowchart TD
    Req["客户端连接 / DNS 请求"] --> Stage1["1. DNS 通道分流 & 2. 局域网 / NTP / AI 语音例外"]
    Stage1 -->|局域网 / 国内 DoH / NTP| Direct1["🎯 全球直连"]
    Stage1 -->|未命中| Stage3["3. iCloud 降级 / PCDN / 去广告 (.mrs)"]
    Stage3 -->|广告 & 追踪| Reject1["🚫 广告拦截 / REJECT"]
    Stage3 -->|正常流量| Stage4["4. WebRTC 防泄露 (关键词 + 门控正则 + 12 端口 OR)"]
    Stage4 -->|STUN / WebRTC| Drop1["REJECT-DROP"]
    Stage4 -->|正常流量| Stage5["5. 系统探活 / 国内 Direct CDN / 非 .cn NAS & QUIC 阻断"]
    Stage5 -->|海外 UDP:443| RejectQ["QUIC REJECT (豁免国内域名/IP)"]
    Stage5 -->|TCP 或 已放行| Stage6["6. 高频海外核心服务 (O(L) .mrs + 内联 AI + 流媒体 + 测速)"]
    Stage6 -->|命中海外业务| Proxy["对应业务策略组"]
    Stage6 -->|未命中| Stage7CN["7a. 中国大陆域名 (cn.mrs 提前截断)"]
    Stage7CN -->|国内流量| Direct2["🎯 全球直连"]
    Stage7CN -->|剩余流量| Stage7Tail["7b. 国际游戏 -> 微软服务 -> IP 检测 -> 2 项 classical"]
    Stage7Tail -->|命中| TailPol["🎮 游戏 / 🛡️ 自动容灾 / 🎯 直连"]
    Stage7Tail -->|未命中| Stage8["8. 兜底: 国外流媒体 -> IP-CIDR(no-resolve) -> GEOIP,CN -> MATCH"]
    Stage8 --> Final["🐟 漏网之鱼"]
```

---

## 三、仓库目录结构

```text
Windows-Clash-Verge/
├── Windows-Clash-Verge.yaml  # Clash Verge Rev (Mihomo) 适配配置母本
├── README.md                 # 项目说明文档、使用指南、策略组与规则集清单
├── LICENSE                   # MIT 开源许可证
└── .gitignore                # 本地私有节点与运行缓存目录忽略规则
```

---

## 四、快速上手（如何本地添加代理节点）

配置文件 Raw 直链（纯母本，不含任何私有节点）：

```text
https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/main/Windows-Clash-Verge.yaml
```

> [!WARNING]
> **切勿将带有你个人节点密码或订阅 Token 的配置上传到公开 GitHub 仓库！** 请仅在本地客户端配置文件副本或私有本地路径中填写节点信息。

### 导入与添加节点步骤

1. 打开 **Clash Verge Rev** → **配置（Profiles）** → **新建（New）**：
   - 可下载 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 选择 **Local** 本地导入（或直接拖入界面）；
   - 也可选择 **Remote** 填入上方 Raw 直链导入（需确保当前可访问 GitHub）。
2. 右键导入的配置 → **编辑文件**，找到 `proxies: []` 所在位置，按以下任一方式添加节点：
   - **方式一（直接写入本地节点，推荐）**：
     将 `proxies: []` 末尾的 `[]` 删除（改为 `proxies:`），在下方按 YAML 列表格式粘贴你的节点：
     ```yaml
     proxies:
       - name: "🇭🇰 香港节点 01"
         type: ss
         server: your-server.com
         port: 443
         cipher: aes-256-gcm
         password: "your-password"
     ```
     > 节点名包含 `香港/HK`、`新加坡/SG`、`日本/JP`、`台湾/TW`、`美国/US` 会自动归入对应地区自动测速组；其余地区/自定义名称会归入 `🌍 其它节点` 与 `📡 全部节点`。
   - **方式二（引入外部本地节点文件或订阅）**：
     取消文件中 `# proxy-providers:` 段落的注释，填写本地节点文件路径（`type: file`）或机场订阅链接（`type: http`），已按 Mihomo 格式改写好 `health-check` 与 `header`。
3. 保存后选中启用即可。首次启用需有可用代理节点（或在有外网环境下）以下载 `./ruleset/` 规则集缓存。

---

## 五、22 个策略组架构说明

| 策略组 | 类型 | 测速 / 筛选机制 | 说明与默认倾向 |
| :--- | :--- | :--- | :--- |
| `🛡️ 自动容灾` | `url-test` | `interval: 600s` · `tolerance: 50ms` · `lazy: true` | 聚合 5 大常用地区组，负责常规海外流量、IP 检测、通用代理与 DNS 代理通道 |
| `🤖 AI服务` | `select` | 手选（含台 / 日 / 新 / 美） | 覆盖 OpenAI/ChatGPT、Claude、Gemini/Antigravity、Apple Intelligence、OpenRouter 等（默认避开香港节点防封控） |
| `💬 即时通讯` | `select` | 手选（5 地区 + 自动容灾） | Telegram（含 IP 段）、Discord、WhatsApp 等海外通讯工具 |
| `🔍 谷歌服务` | `select` | 手选（自动容灾 + 5 地区） | Google Search、Google Play、Firebase、`services.googleapis.cn` 与 Google IP 段 |
| `▶️ YouTube` | `select` | 手选（自动容灾 + 5 地区） | YouTube 主站、音频、CDN 与相关媒体播放 |
| `📸 社交媒体` | `select` | 手选（5 地区 + 自动容灾） | X (Twitter)、Instagram、Facebook、Reddit、Threads 等 |
| `🎵 TikTok` | `select` | 手选（日 / 台 / 新 / 美） | TikTok 专用分流组（默认避开香港节点） |
| `🐱 GitHub` | `select` | 手选（5 地区 + 自动容灾） | GitHub 主站、Raw、Releases 与 GitHub API |
| `🐟 漏网之鱼` | `select` | 手选（自动容灾 / 全球直连 / 5 地区） | 未被前置规则、CN 域名及 CN GeoIP 匹配的最终兜底流量 |
| `🇭🇰 香港节点` | `url-test` | `interval: 600s` · `tolerance: 10ms` · `lazy: true` | 正则匹配香港节点，屏蔽到期/流量/官网等无效信息节点 |
| `🇸🇬 新加坡节点` | `url-test` | `interval: 600s` · `tolerance: 10ms` · `lazy: true` | 正则匹配新加坡/狮城节点，屏蔽无效信息节点 |
| `🇯🇵 日本节点` | `url-test` | `interval: 600s` · `tolerance: 10ms` · `lazy: true` | 正则匹配日本节点，屏蔽无效信息节点 |
| `🇹🇼 台湾节点` | `url-test` | `interval: 600s` · `tolerance: 10ms` · `lazy: true` | 正则匹配台湾/台北/新北节点，屏蔽无效信息节点 |
| `🇺🇸 美国节点` | `url-test` | `interval: 600s` · `tolerance: 10ms` · `lazy: true` | 正则匹配美国节点，屏蔽无效信息节点 |
| `📺 国外媒体` | `select` | 手选（自动容灾 + 5 地区） | 整合 Netflix、Disney+、HBO/Max、Prime Video、Spotify、Hulu、巴哈姆特、Apple TV+ 等 |
| `🍎 苹果服务` | `select` | 手选（默认直连，支持切换代理） | Apple 国际与商店非 CDN 核心域名（`苹果国内CDN` 已先行直连） |
| `🎮 游戏平台` | `select` | 手选（默认直连，支持切换代理） | Steam / Epic / Xbox / PlayStation 等海外游戏商店与联机（已先行跳过 CN 游戏域名） |
| `🏎️ 测速工具` | `select` | 手选（自动容灾 / 全球直连 / 5 地区） | Speedtest、Fast.com、Cloudflare Speedtest 等 |
| `🌍 其它节点` | `select` | 全量节点减去 5 大地区与信息节点 | 汇总英国、德国、韩国、马来西亚等其余地区备用节点 |
| `📡 全部节点` | `select` | 全量节点减去信息节点 | 用于快速查看与排查所有可用节点状态 |
| `🚫 广告拦截` | `select` | `REJECT` / `DIRECT` | 拦截 `秋风去广告` 与 `全局广告规则`，支持一键临时切直连 |
| `🎯 全球直连` | `select` | `DIRECT` | 所有国内、局域网、CDN、微软及 BT 流量最终出口 |

---

## 六、32 项远程规则集与错峰周期

| 规则集名称 | 上游来源 | 格式 / 行为 | 更新周期 | 主要用途 |
| :--- | :--- | :--- | :--- | :--- |
| `秋风去广告` | AWAvenue | `domain` / `mrs` | `86400s` (1 天) | 拦截国内常用 App 开屏广告与内置广告 SDK |
| `全局广告规则` | MetaCubeX | `domain` / `mrs` | `129600s` (1.5 天) | 全球通用广告与追踪域名拦截 |
| `AI语音IP段` | Sukka | `classical` / `text` | `172800s` (2 天) | ChatGPT Voice 等实时语音底层 UDP CIDR |
| `AI国际域名` | MetaCubeX | `domain` / `mrs` | `230400s` (2.7 天) | 国际主流生成式 AI 域名 |
| `Sukka直连规则` | Sukka | `classical` / `text` | `259200s` (3 天) | 高频 CDN 与国内服务补充直连（处于 `cn.mrs` 之后执行） |
| `苹果国内CDN` | Sukka | `domain` / `text` | `288000s` (3.3 天) | Apple 国内分发节点高速直连 |
| `微软国内CDN` | Sukka | `classical` / `text` | `316800s` (3.7 天) | 微软国内 CDN 补齐直连（处于 `cn.mrs` 之后执行） |
| `常见代理域名` | MetaCubeX (`gfw`) | `domain` / `mrs` | `345600s` (4 天) | 常见受限海外域名（位于 `中国大陆域名` 之前保底代理） |
| `中国大陆域名` | MetaCubeX (`cn`) | `domain` / `mrs` | `374400s` (4.3 天) | 核心国内域名集（中段提前截断大多数国内流量） |
| `中国大陆IP段` | MetaCubeX (`geoip/cn`) | `ipcidr` / `mrs` | `403200s` (4.7 天) | 国内 IP 段兜底直连与 QUIC 豁免（全 `no-resolve`） |
| `海外即时通讯` | MetaCubeX | `domain` / `mrs` | `432000s` (5 天) | Telegram、Discord、Slack、WhatsApp 等域名 |
| `海外社交媒体` | MetaCubeX | `domain` / `mrs` | `460800s` (5.3 天) | X、Instagram、Facebook、Reddit 等非国内社交域 |
| `GitHub服务` | MetaCubeX | `domain` / `mrs` | `489600s` (5.7 天) | GitHub 相关域名 |
| `YouTube服务` | MetaCubeX | `domain` / `mrs` | `518400s` (6 天) | YouTube 相关域名 |
| `TikTok服务` | MetaCubeX | `domain` / `mrs` | `547200s` (6.3 天) | TikTok 相关域名 |
| `谷歌服务域名` | MetaCubeX | `domain` / `mrs` | `576000s` (6.7 天) | Google 主站与服务域名 |
| `国外流媒体合集` | MetaCubeX | `domain` / `mrs` | `604800s` (7 天) | 全球娱乐/视频流媒体兜底集合 |
| `国际游戏平台` | MetaCubeX | `domain` / `mrs` | `633600s` (7.3 天) | 游戏发行商与国际联机服务域名 |
| `国内游戏平台` | MetaCubeX | `domain` / `mrs` | `662400s` (7.7 天) | 国服游戏与国内厂商域名 |
| `游戏下载CDN` | MetaCubeX | `domain` / `mrs` | `691200s` (8 天) | Steam / Epic / 暴雪等游戏大容量分流下载 CDN 直连 |
| `苹果服务域名` | MetaCubeX | `domain` / `mrs` | `720000s` (8.3 天) | Apple 非 CDN 核心服务域名 |
| `微软服务域名` | MetaCubeX | `domain` / `mrs` | `748800s` (8.7 天) | Microsoft 常规域直连（`www.bing.com` 与 `copilot` 已先行特例分流） |
| `微软中国服务` | MetaCubeX | `domain` / `mrs` | `777600s` (9 天) | 微软国内区专属服务域名 |
| `IP归属地检测` | MetaCubeX | `domain` / `mrs` | `806400s` (9.3 天) | 常见 IP 与 ASN 查询类站点 |
| `网速测试服务` | MetaCubeX | `domain` / `mrs` | `835200s` (9.7 天) | 国际测速平台与测速节点域名 |
| `谷歌服务IP段` | MetaCubeX (`geoip/google`) | `ipcidr` / `mrs` | `864000s` (10 天) | Google 无域名直连 IP 兜底 |
| `TelegramIP段` | MetaCubeX (`geoip/telegram`) | `ipcidr` / `mrs` | `892800s` (10.3 天) | Telegram MTProto 直连 IP 段兜底 |
| `苹果智能AI` | MetaCubeX | `domain` / `mrs` | `950400s` (11 天) | Apple Intelligence 相关 AI 服务域名 |
| `AppleTV流媒体` | MetaCubeX | `domain` / `mrs` | `1008000s` (11.7 天) | Apple TV+ 流媒体相关域名 |
| `BT下载Tracker` | MetaCubeX | `domain` / `mrs` | `1065600s` (12.3 天) | 公共 BT Tracker 列表直连（避免 P2P 耗尽机场流量） |
| `NTP授时服务` | MetaCubeX | `domain` / `mrs` | `1123200s` (13 天) | 系统时钟同步服务器直连 |
| `局域网与私有域` | MetaCubeX | `domain` / `mrs` | `1209600s` (14 天) | 内网及私有域名快速放行 |

---

## 七、Stash → Clash Verge (Mihomo) 适配说明

1. **移除 Stash 专属规则后缀 `,no-track`**：共 17 条拦截与阻断规则移除 `,no-track`，保留 `REJECT` 与 `REJECT-DROP`（Mihomo 原生支持 `REJECT-DROP`）。
2. **移除 Stash 专属规则类型 `PROTOCOL,STUN`**：Mihomo 不支持 `PROTOCOL` 规则类型，其功能由紧随其后的 STUN/TURN 域名关键词与 `3478` / `19302` / `5349` 等端口 `REJECT-DROP` 规则继续覆盖。
3. **DNS 与 Hosts 字段迁移**：`dns.follow-rule: true` 替换为 Mihomo 的 `respect-rules: true`；`proxy-hosts` 迁入 `hosts` 并显式启用 `use-hosts: true` 与 `use-system-hosts: true`。
4. **补充 `sniffer` 流量嗅探**：在 Windows 端 Clash Verge TUN 模式下开启 HTTP / TLS / QUIC 嗅探，保持与 Stash 一致的域名规则命中效果。
5. **`proxy-providers` 模板改写**：注释中的 Stash `benchmark-url` / `headers` 已改为 Mihomo 标准 `health-check` / `header` 格式。

---

## 八、上游致谢与开源协议

本配置模板的规则体系得益于以下优秀的开源项目与维护者，特此致谢：

- [lei-hesheng/zhouxingxing](https://github.com/lei-hesheng/zhouxingxing) — 上游 Stash 规则体系、分流漏斗设计、策略组架构与图标资源母本
- [MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo) — 高性能 Clash.Meta / Mihomo 代理内核
- [MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat) — 提供高效 `.mrs` 二进制规则集
- [Sukka Ruleset (`ruleset.skk.moe`)](https://ruleset.skk.moe/) — 提供 Apple/Microsoft CDN、AI 语音 IP 与精细直连补充规则
- [TG-Twilight/AWAvenue-Ads-Rule](https://github.com/TG-Twilight/AWAvenue-Ads-Rule) — 提供高精准度秋风国内去广告规则
- [clash-verge-rev/clash-verge-rev](https://github.com/clash-verge-rev/clash-verge-rev) — Windows 端 Clash Verge Rev 客户端

### 免责声明

1. 本项目仅包含 Clash Verge / Mihomo 规则编排模板与 DNS 架构示例，**不提供任何节点、代理服务器或订阅服务**。
2. 本项目内容仅供个人网络技术研究与规则工程学习交流使用，请严格遵守所在国家与地区的法律法规，切勿用于任何违法用途；因违规使用引发的任何后果由使用者自行承担。

### License

本项目基于 [MIT License](./LICENSE) 开源。
