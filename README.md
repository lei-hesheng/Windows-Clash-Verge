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

`Windows-Clash-Verge` 是基于上游 Stash 配置母本 [`lei-hesheng/zhouxingxing`](https://github.com/lei-hesheng/zhouxingxing) 完整复刻并深度适配 Windows 端 **Clash Verge Rev（Mihomo / Clash.Meta 内核）** 的开源分流配置模板（**不含任何私人机场节点，已预留本地添加位置**）：

- **🚀 8 阶段规则引擎漏斗 + 桌面端进程分流**
  - 核心远程规则采用二进制 `.mrs` Radix Trie 字典树，匹配复杂度与域名长度相关，与规则体量无关。
  - 启用 `find-process-mode: strict`、`unified-delay: true`、`tcp-concurrent: true` 与长连接保活（`keep-alive-idle: 600`、`keep-alive-interval: 60`），兼顾桌面多任务并发与长连接稳定性。
  - 在广告拦截之后、WebRTC 阻断之前内置 **Windows 桌面端进程规则（Stage 3.5）**：自动将下载器/网盘（`qBittorrent`、`aria2c`、`Motrix`、百度网盘、迅雷）与会议/远程桌面（腾讯会议、ToDesk、向日葵）直连；仅对微信/QQ/企微的 `UDP` 音视频流量放行直连、仅对 `Discord`/`Telegram` 的 `UDP` 语音走 `💬 即时通讯`，既不误杀电脑语音通话，也保留浏览器 WebRTC 防泄露与微信内置浏览器网页分流。
- **🔒 DNS、Sniffer 与持久化防泄露**
  - 启用 `Fake-IP` + `respect-rules: true` + `direct-nameserver`（`direct-nameserver-follow-policy: true`）+ `cache-algorithm: arc`，确保海外 DoH 走代理、国内及进程直连流量严格走国内 DoH；内置 `hosts` 引导解析阿里 / DNSPod DoH 与 `services.googleapis.cn` 域名重写。
  - `fake-ip-filter` 在保留手机端局域网/网银/NAS 清单基础上，补充 Windows 桌面端所需的反向解析（`.in-addr.arpa` / `.ip6.arpa`）、系统校时（`time.windows.com`）、企微本地登录、Steam 下载 CDN 与 WSL2 / Docker 本地域。
  - 启用 `sniffer`（全局 `override-destination: false`、明文 `HTTP` 开启目标重写、流媒体 `force-domain`），确保 Windows TUN 模式下域名规则与非 CN QUIC（`UDP/443`）阻断精准生效。
  - 开启 `profile.store-selected` 与 `profile.store-fake-ip`，重启客户端不丢失手选节点与 Fake-IP 映射。
- **🔋 32 项远程规则错峰更新（1 ~ 14 天）**
  - 全部 32 个 `rule-providers` 的 `interval` 从 `86400s`（1 天）到 `1209600s`（14 天）错峰分布，避免集中拉取引发更新超时或限流。
- **🎯 纯净占位与现代协议支持**
  - 模板保持 `proxies: []` 纯净结构，预留本地直填与 `proxy-providers` 两种接入方式；兼容 Mihomo 现代协议（AnyTLS、VLESS Reality、Hysteria2、TUIC 等）、`client-fingerprint` 与 `dialer-proxy` 链式代理落地。

---

## 二、分流漏斗工作流

```mermaid
flowchart TD
    Req["客户端连接 / DNS 请求"] --> Stage1["1. DNS 通道分流 & 2. 局域网 / NTP / AI 语音例外"]
    Stage1 -->|局域网 / 国内 DoH / NTP| Direct1["🎯 全球直连"]
    Stage1 -->|未命中| Stage3["3. iCloud 降级 / PCDN / 去广告 (.mrs)"]
    Stage3 -->|广告 & 追踪| Reject1["🚫 广告拦截 / REJECT"]
    Stage3 -->|正常流量| Stage35["3.5 桌面进程直连 & 会议 / 聊天 UDP 例外"]
    Stage35 -->|下载器 / 会议 / 国内聊天 UDP| DirectP["🎯 全球直连"]
    Stage35 -->|Discord / Telegram UDP| ChatP["💬 即时通讯"]
    Stage35 -->|其他流量| Stage4["4. WebRTC 防泄露 (关键词 + 门控正则 + 12 端口 OR)"]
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
├── Windows-Clash-Verge.yaml  # Clash Verge Rev (Mihomo) 桌面端优化配置母本
├── icons/                    # 22 个统一圆角白底微边框策略组图标（按 commit SHA 固化防旧缓存）
├── README.md                 # 项目说明文档、使用指南、策略组与规则集清单
├── CHANGELOG.md              # 桌面端适配与优化变更记录
├── LICENSE                   # MIT 开源许可证
└── .gitignore                # 本地私有节点与运行缓存目录忽略规则
```

---

## 四、快速上手（节点模板与覆写注入教程）

配置文件 Raw 直链（纯母本，不含任何私有节点）：

```text
https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/main/Windows-Clash-Verge.yaml
```

> [!WARNING]
> **切勿将带有你个人节点密码或订阅 Token 的配置上传到公开 GitHub 仓库！** 请仅在本地客户端配置文件、本地 Merge 扩展配置或受 `.gitignore` 忽略的私有文件（如 `local-*.yaml`）中填写节点与订阅链接。

### 方式一：远程主配置 + Clash Verge「扩展配置（Merge 覆写）」注入机场（推荐）

由于 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 第 1 行带有 `#SUBSCRIBED` 托管标记，在 Clash Verge Rev 中更新远程配置时会覆盖你对主文件本身的手动修改。因此**最稳妥的方式是通过「扩展配置（Merge）」单独注入机场订阅**，这样上游配置随时同步更新，你的订阅链接也不会丢失：

1. 在 **Clash Verge Rev** → **配置（Profiles）** → **新建（New）** → 选择 **Remote**，导入上方 Raw 主链接。
2. 右键导入的 `Windows-Clash-Verge` 配置卡片 → **编辑扩展配置**（建议绑定给当前配置专属使用，避免全局 Merge 影响其他订阅），粘贴以下**脱敏覆写模板**并替换为你的真实订阅链接：

```yaml
# Clash Verge Rev 本地 Merge 覆写模板（仅保留在本地，切勿上传公开仓库）
proxy-providers:
  airport:
    type: http
    url: "https://这里替换为你自己的机场订阅链接"
    path: ./providers/airport.yaml
    interval: 43200
    proxy: DIRECT
    header:
      User-Agent:
        - "ClashMeta"
    health-check:
      enable: true
      url: http://www.gstatic.com/generate_204
      interval: 600
      timeout: 5000
      lazy: true
```

> 所有地区组与筛选组已开启 `include-all-providers: true`，保存覆写并启用配置后，机场节点会自动归类到对应地区自动测速组与全量组中，无需修改策略组列表。

### 方式二：本地修改直接写入 `proxies` 节点模板

如果不跟随远程 `#SUBSCRIBED` 自动更新，可下载 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 选择 **Local** 导入，右键 → **编辑文件**，找到 `proxies: []`，**务必删掉末尾的 `[]`（改为 `proxies:`）**，再按以下模板填入你的本地节点：

```yaml
proxies:
  - name: "🇭🇰 香港节点 01"
    type: ss
    server: your-server.com
    port: 443
    cipher: aes-256-gcm
    password: "your-password"
    udp: true

  - name: "🇺🇸 美国节点 01"
    type: vless
    server: your-server.com
    port: 443
    uuid: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    network: tcp
    tls: true
    servername: your-server.com
    client-fingerprint: chrome # Mihomo v1.19+ 请直接在节点或 override 中指定 uTLS 指纹
    udp: true
    # dialer-proxy: "🇭🇰 香港节点" # 可选：通过前置节点做链式代理落地

  - name: "🇯🇵 日本节点 01"
    type: hysteria2
    server: your-server.com
    port: 443
    password: "your-password"
    sni: your-server.com
```

> 节点名包含 `香港/HK`、`新加坡/SG`、`日本/JP`、`台湾/TW`、`美国/US` 会自动归入对应地区自动测速组；其余地区或自定义名称会归入 `🌍 其它节点` 与 `📡 全部节点`。

### 方式三：本地修改启用内置 `proxy-providers`（本地文件 / 远程订阅）

若希望把节点单独存放在一个本地 YAML 文件中（例如 `providers/nodes.yaml`），可取消 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml) 中 `# proxy-providers:` 段落的注释：

- **本地节点文件格式（`./providers/nodes.yaml`）**：
  ```yaml
  proxies:
    - name: "🇸🇬 新加坡节点 01"
      type: trojan
      server: your-server.com
      port: 443
      password: "your-password"
      sni: your-server.com
      udp: true
  ```
- 保存后启用配置即可。若需要在终端 CLI、WSL2、游戏、Docker 等不走系统代理的程序中使用，请在 Clash Verge Rev 中开启 **TUN 模式**（建议网络栈选择 `mixed` / `system` / `mips`，联机游戏或 P2P 较多时可在 TUN 设置中开启 `endpoint-independent-nat`）。

---

## 五、22 个策略组架构说明

| 策略组 | 类型 | 测速 / 筛选机制 | 说明与默认倾向 |
| :--- | :--- | :--- | :--- |
| `🛡️ 自动容灾` | `url-test` | `interval: 600s` · `tolerance: 50ms` · `lazy: true` | 聚合 5 大常用地区组，负责常规海外流量、IP 检测、通用代理与 DNS 代理通道 |
| `🤖 AI服务` | `select` | 手选（含台 / 日 / 新 / 美） | 覆盖 OpenAI/ChatGPT、Claude、Gemini/Antigravity、Apple Intelligence、OpenRouter 等（默认避开香港节点防封控） |
| `💬 即时通讯` | `select` | 手选（5 地区 + 自动容灾） | Telegram（含 IP 段与语音 UDP）、Discord（含语音 UDP）、WhatsApp 等海外通讯工具 |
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
| `🎯 全球直连` | `select` | `DIRECT` | 所有国内、局域网、CDN、微软、下载器及 BT 流量最终出口 |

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

## 七、Stash → Clash Verge (Mihomo) 适配与桌面优化说明

1. **移除 Stash 专属参数与规则类型**：移除 17 条规则末尾的 `,no-track` 与 `PROTOCOL,STUN` 规则，保留 `REJECT` 与 `REJECT-DROP`（Mihomo 原生支持）。
2. **DNS 架构全面适配与补全**：`follow-rule: true` 改为 `respect-rules: true`，补充 `direct-nameserver` + `direct-nameserver-follow-policy: true`、`cache-algorithm: arc`、`use-hosts: true`、`use-system-hosts: true`，并将 `proxy-hosts` 迁入 `hosts`。
3. **桌面端稳定性与缓存参数**：补充 `unified-delay: true`、`find-process-mode: strict`、`keep-alive-idle: 600`、`keep-alive-interval: 60`、`profile.store-selected`、`profile.store-fake-ip` 与桌面端 `fake-ip-filter` 条目。
4. **桌面端音视频例外与下载器直连**：新增 Stage 3.5 进程规则，保护腾讯会议/微信/QQ/Discord/Telegram 音视频及远程桌面不被 WebRTC 规则误杀，并让常见 BT/网盘下载工具直连。
5. **TLS 指纹说明**：经实测 `Mihomo Meta v1.19.35` 已移除全局 `global-client-fingerprint`，因此未在顶层强加该字段，而是在节点与 `proxy-providers.*.override` 注释示例中给出了正确的 `client-fingerprint` 写法。
6. **策略组图标视觉统一**：在保持原有策略组名称与 Emoji 不变（兼顾与手机端规则互通）的基础上，将 22 个 `icon:` 图标全部重制为统一尺寸、圆角、留白与微边框的「圆角白底卡片风」并托管至本仓库 `icons/` 目录（绑定固定 Commit Hash 防止客户端旧缓存不刷新）。

---

## 八、上游致谢与开源协议

本配置模板的规则体系得益于以下优秀的开源项目与维护者，特此致谢：

- [lei-hesheng/zhouxingxing](https://github.com/lei-hesheng/zhouxingxing) — 上游 Stash 规则体系、分流漏斗设计与策略组架构母本
- [Koolson/Qure](https://github.com/Koolson/Qure) — 提供本仓库统一风格图标所基于的同源彩色图标素材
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
