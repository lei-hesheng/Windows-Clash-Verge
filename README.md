<div align="center">

# Windows-Clash-Verge

**面向 Windows 端 Clash Verge Rev（Mihomo / Clash.Meta 内核）的高性能、DNS 防泄露、纯规则分流配置模板**

[![Client](https://img.shields.io/badge/Client-Clash%20Verge%20Rev-blue?style=flat-square)](https://github.com/clash-verge-rev/clash-verge-rev)
[![Core](https://img.shields.io/badge/Core-Mihomo%20(Clash.Meta)-orange?style=flat-square)](https://github.com/MetaCubeX/mihomo)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)
[![Rule Providers](https://img.shields.io/badge/Rule%20Providers-36-orange?style=flat-square)](#六36-项远程规则集与错峰周期)
[![Proxy Groups](https://img.shields.io/badge/Proxy%20Groups-24-purple?style=flat-square)](#五策略组架构说明24-个可见组--7-个隐藏容灾测速子组--global)

</div>

---

## 一、项目定位与核心特性

`Windows-Clash-Verge` 是基于上游 Stash 配置母本 [`lei-hesheng/zhouxingxing`](https://github.com/lei-hesheng/zhouxingxing) 完整复刻并深度适配 Windows 端 **Clash Verge Rev（Mihomo / Clash.Meta 内核）** 的开源分流配置模板（**不含任何私人机场节点，已预留本地添加位置**）：

- **🚀 8 阶段规则引擎漏斗 + 桌面端进程分流 + 100% 二进制 `.mrs` 全自动编译**
  - 全部 `36 / 36` 项远程规则集 **100% 采用二进制 `.mrs`**（`0` 项 `classical` 文本规则集）：合并编译 MetaCubeX、VirgilClyne、Sukka 的 HTTPDNS / PCDN / 遥测 / 直连 / AI 语音 IP 规则为本仓库 `mrs/` 下的 `6` 枚精选 `.mrs`（`43,100 B` 缩减至 `5,578 B`，体积直降 `87.1%`），并去除原 `AI语音IP段` 中的 `IP-ASN,399358`（已由 Stage 6 Anthropic CIDR 覆盖），彻底免去运行时加载 `Country.mmdb` 与 `ASN.mmdb`；Stage 3.5 UDP `AND` 规则将 `(NETWORK,UDP)` 前置，让常规 TCP 连接免查 Windows 进程名直接短路跳过。
  - 启用 `find-process-mode: strict`、`unified-delay: true`、`tcp-concurrent: true`、`global-ua: clash.meta`、`etag-support: true`（HTTP 304 增量协商缓存）、显式锁定 `geodata-loader: memconservative` 与 `geosite-matcher: succinct`、24 小时防 NAT 断连保活（`keep-alive-idle: 120`、`keep-alive-interval: 30`、`disable-keep-alive: false`）、预留内核内置 `ntp` 模块（Windows TUN 下经实测默认 `enable: false`，系统校时由 Stage 2 放行 `UDP:123`）与 Geo 数据库每周自动更新（`geo-auto-update: true`、`geo-update-interval: 168`），兼顾桌面多任务并发与全天候长连接稳定性。
  - 新增 **24 小时防旁路与系统通道加固**：Stage 2 精准豁免 Apple 官方 `17.0.0.0/8` UDP `3478-3479`（FaceTime / Game Center STUN）；Stage 3 新增 `HTTPDNS拦截`、`HTTPDNS拦截IP`、`PCDN拦截` 与 `遥测丢弃`（配合 `DOMAIN-SUFFIX` 门控 `DOMAIN-WILDCARD`）；Stage 4 并入第三方 DoT/DoQ `853` 端口丢弃；`fake-ip-filter` 与 `nameserver-policy` 同步覆盖 Apple 推送/OTA/时间同步及运营商 VoWiFi。
  - 在广告拦截之后、WebRTC 阻断之前内置 **Windows 桌面端进程规则（Stage 3.5）**：自动将下载器/网盘（`qBittorrent`、`aria2c`、`Motrix`、百度网盘、迅雷）与会议/远程桌面（腾讯会议、ToDesk、向日葵）直连；仅对微信/QQ/企微的 `UDP` 音视频流量放行直连、仅对 `Discord`/`Telegram` 的 `UDP` 语音走 `💬 即时通讯`，既不误杀电脑语音通话，也保留浏览器 WebRTC 防泄露与微信内置浏览器网页分流。
- **🔒 DNS 防泄露与 TUN 严格路由架构**
  - **全链路加密 DNS 与出站隔离**：`default-nameserver` 采用纯 IP 加密 DoT/DoH（`tls://223.5.5.5` / `tls://1.12.12.12` / `https://223.5.5.5/dns-query` / `https://1.12.12.12/dns-query`），消除 `UDP/53` 明文引导；`proxy-server-nameserver` 与 `direct-nameserver` 显式绑定 `#DIRECT` 走中国大陆加密 DoH；默认 `nameserver` 仅保留 Google（`8.8.8.8` / `dns.google`）与 Cloudflare（`1.1.1.1` / `cloudflare-dns.com`）加密 DoH 并显式绑定 `#🚀 节点选择`（默认自动容灾且跟随手动切换），内置 `hosts` 固定四大 DoH 域名 IP（含 `dns.pub`），彻底消除自举与直连回退泄露。
  - **精准域名分流隔离**：严格剔除含有海外域名的宽泛规则集（如全量 `苹果服务域名`、`微软服务域名`、`游戏下载CDN`、`BT下载Tracker`），仅将真正的国内规则集（`中国大陆域名`、`苹果国内CDN`、`微软中国服务`、`国内游戏平台`、`NTP授时服务`、`局域网与私有域`）及国内 CDN（Steam / Office / 网易等）导向大陆加密 DoH；内网/WSL2/Docker/PTR 交由本机 `system` 处理。
  - **Windows TUN 严格路由与 Sniffer**：内置 `tun`（`stack: mixed`、`strict-route: true`、`mtu: 1500`、`disable-icmp-forwarding: false`、`dns-hijack: [any:53, tcp://any:53]` 及可选 `route-exclude-address` 注释模板）与 `sniffer`（`force-dns-mapping: true`、`parse-pure-ip: true`、全局 `override-destination: false`、HTTP 开启重写），配合 `profile.store-selected` 与 `profile.store-fake-ip` 持久化，确保 Windows 多网卡下 DNS 与流量不旁路泄露。
- **🔋 36 项远程规则错峰更新 + 上游云端自主同步**
  - 全部 `36` 个 `rule-providers`（`100%` 二进制 `.mrs`）的 `interval` 从 `86400s`（1 天）到 `1209600s`（14 天）错峰分布（任意相邻间隔 `>= 8` 小时），避免集中拉取引发更新超时或限流。
  - 仓库内置 GitHub Actions **每周全自动重编 `.mrs` 并验证推送**（`update-mrs.yml`）与 **每日上游 `zhouxingxing` 更新巡检**（`sync-upstream.yml`），实现上游数据源云端自主同步更新、配置改动自动感知与校验全绿拦截。
- **🎯 纯净占位与现代协议支持**
  - 模板保持 `proxies: []` 纯净结构，预留本地直填与 `proxy-providers` 两种接入方式；兼容 Mihomo 现代协议（AnyTLS、VLESS Reality、Hysteria2、TUIC 等）、`client-fingerprint` 与 `dialer-proxy` 链式代理落地。

---

## 二、分流漏斗工作流

```mermaid
flowchart TD
    Req["客户端连接 / DNS 请求"] --> Stage1["1. DNS 通道分流 & 2. 局域网 / NTP / AI 语音例外"]
    Stage1 -->|局域网 / 国内 DoH / NTP / Apple STUN| Direct1["🎯 全球直连"]
    Stage1 -->|未命中| Stage3["3. iCloud / 广告 / HTTPDNS / PCDN / 遥测 (.mrs)"]
    Stage3 -->|广告 & HTTPDNS & PCDN & 遥测| Reject1["🚫 广告拦截 / REJECT / REJECT-DROP"]
    Stage3 -->|正常流量| Stage35["3.5 桌面进程直连 & 会议 / 聊天 UDP 例外"]
    Stage35 -->|下载器 / 会议 / 国内聊天 UDP| DirectP["🎯 全球直连"]
    Stage35 -->|Discord / Telegram UDP| ChatP["💬 即时通讯"]
    Stage35 -->|其他流量| Stage4["4. WebRTC & 第三方 853 旁路阻断 (关键词 + 门控正则 + 单条 13 端口范围规则)"]
    Stage4 -->|STUN / WebRTC / DoT:853| Drop1["REJECT-DROP"]
    Stage4 -->|正常流量| Stage5["5. 系统探活 / 推送 / VoWiFi / NAS & QUIC 阻断"]
    Stage5 -->|海外 UDP:443| RejectQ["QUIC REJECT (豁免国内域名/IP)"]
    Stage5 -->|TCP 或 已放行| Stage6["6. 高频海外核心服务 (O(L) .mrs + 内联 AI + 金融学术 + 流媒体)"]
    Stage6 -->|命中海外业务| Proxy["对应业务策略组"]
    Stage6 -->|未命中| Stage7CN["7a. 中国大陆域名 (cn.mrs 提前截断)"]
    Stage7CN -->|国内流量| Direct2["🎯 全球直连"]
    Stage7CN -->|剩余流量| Stage7Tail["7b. 国际游戏 -> 微软服务 -> IP 检测 -> Sukka直连(.mrs) + 9 学术关键词 OR"]
    Stage7Tail -->|命中| TailPol["🎮 游戏 / 🚀 节点选择 / 🎯 直连"]
    Stage7Tail -->|未命中| Stage8["8. 兜底: 国外流媒体 -> 全 .mrs IP-CIDR(no-resolve) -> MATCH"]
    Stage8 --> Final["🐟 漏网之鱼"]
```

---

## 三、仓库目录结构

```text
Windows-Clash-Verge/
├── Windows-Clash-Verge.yaml           # Clash Verge Rev (Mihomo) 桌面端优化配置母本
├── override.js                        # Clash Verge Rev 原订阅保留流量条扩展脚本（与主配置 100% 同步）
├── mrs/                               # 自动编译去重的 6 枚二进制 .mrs（HTTPDNS / PCDN / 遥测 / Sukka / AI语音IP）
├── scripts/
│   └── build_mrs_rulesets.py          # 上游开源规则集去重编译为 MRSv1 并检测新残余规则脚本
├── .github/
│   ├── upstream-sync.json             # 上游 lei-hesheng/zhouxingxing 已同步 commit 基线记录
│   └── workflows/
│       ├── validate.yml               # 自动校验 Mihomo 语法、override.js 等价性与 36 项规则/图标存活
│       ├── update-mrs.yml             # 每周全自动重编 mrs/*.mrs、执行 mihomo -t 验证并直推 main
│       └── sync-upstream.yml          # 每日自动巡检上游 zhouxingxing 更新并创建追踪 Issue
├── icons/                             # 24 个 256×256 无损面积积分统一圆角卡片策略组图标（*-256.png，内存 -75%）
├── README.md                          # 项目说明文档、使用指南、策略组与规则集清单
├── CHANGELOG.md                       # 桌面端适配与优化变更记录
├── LICENSE                            # MIT 开源许可证
└── .gitignore                         # 本地私有节点与运行缓存目录忽略规则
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
      expected-status: 204
      interval: 600
      timeout: 3000
      max-failed-times: 2
      lazy: false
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
    # Mihomo v1.19+ 请直接在节点或 override 中指定 uTLS 指纹
    client-fingerprint: chrome
    udp: true
    # 可选：取消下一行注释，通过前置节点做链式代理落地
    # dialer-proxy: "🇭🇰 香港节点"

  - name: "🇯🇵 日本节点 01"
    type: hysteria2
    server: your-server.com
    port: 443
    password: "your-password"
    sni: your-server.com
```

> 节点名包含 `香港/HK`、`新加坡/SG`、`日本/JP`、`台湾/TW`、`美国/US` 会自动归入对应地区组与全量组；其余地区或自定义名称会归入 `🌍 其它节点` 与 `📡 全部节点`。日常手动切换只需在顶层 **`🚀 节点选择`** 中选择即可全局跟随。

### 方式三：直接保留原机场订阅 + 挂载扩展脚本 `override.js`（无需改动订阅链接）

如果你不希望新建主配置 + Merge 覆写，只想**直接订阅机场原本链接**（在 Clash Verge Rev 订阅主卡片原生展示流量进度条与到期时间），可使用仓库内置的 [`override.js`](./override.js)：

1. 在 **Clash Verge Rev** 中正常导入你的机场原始订阅。
2. 下载或复制仓库 [`override.js`](./override.js)（Raw 地址：`https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/main/override.js`），在客户端 **订阅（Profiles）** → 右键机场订阅 → **编辑扩展脚本（Script）**（或作为全局扩展脚本）保存并启用。
3. 脚本会原样保留订阅内的节点、`proxy-providers` 流量信息及 `lazy: false` 24 小时探活，并将全套防 DNS 泄露、NTP 时钟、TUN、Sniffer、36 项 `.mrs` 规则与 24 个策略组一键注入生效（由 GitHub Actions 自动校验与主配置 YAML 100% 等价）。

### 方式四：本地修改启用内置 `proxy-providers`（本地文件 / 远程订阅）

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
- 保存后启用配置即可。

> [!IMPORTANT]
> **Windows Clash Verge Rev 防 DNS 泄露必查清单（客户端 UI 会覆写 YAML 中部分底层开关）**：
> 1. **开启严格路由**：进入 **设置 → TUN 模式（右侧齿轮图标）**，开启 **`严格路由 (Strict Route)`**，确认 **`DNS 劫持`** 包含 `any:53` 与 `tcp://any:53`，并确保 **服务模式（Service Mode）** 已安装且为运行状态（绿色）。未开启 `严格路由` 时，Windows 多宿主并发解析（SMHNR）会绕过 TUN 直接向物理网卡路由器网关发起明文 DNS 查询导致泄露。
> 2. **建议关闭客户端 IPv6 开关**：进入 **设置 → Clash 设置**，将 **`IPv6`** 关闭。实测表明 Clash Verge Rev 开启 UI `IPv6` 后会强制覆写配置里的 `ipv6: false` 与 `dns.ipv6: false` 为 `true`，若本地宽带路由器下发了 IPv6 链路 DNS（如 `fe80::1`），极易触发 IPv6 链路级 DNS 泄露。
> 3. **关闭全局 DNS 覆写**：确认未在客户端 **设置** 中开启独立覆盖 `DNS` 的全局覆写选项，以免顶替本配置内置的分流 DoH 策略。
> 4. **关闭浏览器独立加密 DNS**：Chrome / Edge 建议关闭「使用安全 DNS（Secure DNS）」，防止浏览器自发直连阿里/DNSPod DoH 绕过 Clash Verge 规则引擎；若使用局域网直连或终端工具，必要时可在管理员终端关闭 Windows 智能多宿主解析（SMHNR）。
>
> **24 小时无人值守自主更新运行建议**：
> - 在 **订阅（Profiles）** → 右键 `Windows-Clash-Verge` → **编辑信息** 中确认开启自动更新并设置更新周期（例如 `1440` 分钟 / 每天一次）；本配置保留 `#SUBSCRIBED` 头、36 项错峰 `.mrs` 规则集、`etag-support: true`（304 省流增量拉取）与 `geo-auto-update: true`，可与本地 Merge 扩展配置叠加生效而不覆盖机场订阅。
> - 在 **设置** 中建议开启 **开机自启**、**静默启动** 与 **自动清理日志**，并保持 **自动进入轻量模式** 关闭，确保系统重启或长期挂机后后台探活与自动容灾持续在线。

> [!NOTE]
> **冷启动测速与直连显示说明（正常机制，非线路异常）**：
> 1. **冷启动前约 10 秒容灾组测速超时**：为保持 `🛡️ 自动容灾`（5 项）与 `🌐 非港容灾`（4 项）的极简界面，配置在 `proxy-providers` 之上嵌套了区域 `url-test` 子组。软件刚冷启动的并发初始化窗口（`t = 0~10s`）内，Mihomo 内核 `url-test` 的 `10 秒` `fastSingle` 缓存可能短暂命中 `empty-fallback: REJECT`（若距上次启动超过 12 小时触发订阅重新拉取与首轮并发探活，加载也会耗时数秒）。**等待约 10~15 秒后再次测速即可全部出数**，此后全天 24 小时后台主动探活（`lazy: false`）与自动容灾不受任何影响。
> 2. **`DIRECT` 直连不显示延迟数字**：Clash Verge Rev 客户端前端特意隐藏了内置 `DIRECT` / `REJECT` 等预设项的延迟与测速按钮，不影响国内直连分流本身；如需在 `🚀 节点选择` / `🍎 苹果服务` 等上层组测出 `🎯 全球直连` 延迟，请保持客户端 **设置 → 默认测速链接** 为国内可直连 URL（如默认的 `http://cp.cloudflare.com/generate_204`）。
> 3. **首次导入或升级新版规则集后手动点一次规则更新**：处于中国大陆网络环境首次冷启动（`t = 0~10s`）时，`raw.githubusercontent.com` 初始拉取会受 `empty-fallback: REJECT` 保护窗口影响而等待后续周期。建议启动约 15 秒待容灾组完成热身后，在 **规则** 页点击一次 **「更新全部规则集」** 将新增的 `苹果国内CDN` 与 `局域网IP段` `.mrs` 缓存到本地（此前 Stage 2 内联 13 条核心内网 CIDR 已可保底局域网流量零泄露）。

---

## 五、策略组架构说明（24 个可见组 + 7 个隐藏容灾测速子组 + GLOBAL）

| 策略组 | 类型 | 测速 / 筛选机制 | 说明与默认倾向 |
| :--- | :--- | :--- | :--- |
| `🚀 节点选择` | `select` | 手选总控（默认 `🛡️ 自动容灾`，可选 `🛡️ 稳态容灾` / `🌐 非港容灾` / `🌐 非港稳态`） | 顶层总控入口：默认走 `🛡️ 自动容灾`，支持一键切至防切 IP 的 `fallback` 稳态容灾、非港组或单区/单节点；海外 DoH DNS 与通用规则跟随本组 |
| `🛡️ 自动容灾` | `url-test` | `interval: 600s` · `tolerance: 50ms` · `timeout: 3000ms` · `max-failed-times: 2` · `expected-status: 204` · `lazy: false` | **仅展示五大核心区最低延迟节点**（`🇭🇰 香港自动` / `🇺🇸 美国自动` / `🇸🇬 新加坡自动` / `🇹🇼 台湾自动` / `🇯🇵 日本自动`，每区底层 `url-test` 自动屏蔽 `>=1.5x` 高倍率、实验与信息节点，并配置 `empty-fallback: REJECT` 防止冷启动 `DIRECT` 泄漏），实现 24 小时长稳按需自动容灾；所有常规业务组默认首选 |
| `🛡️ 稳态容灾` | `fallback`（隐藏） | `interval: 600s` · `timeout: 3000ms` · `max-failed-times: 2` · `expected-status: 204` · `lazy: false` | **固定优先级故障转移组**（`🇭🇰 香港自动` → `🇸🇬 新加坡自动` → `🇯🇵 日本自动` → `🇹🇼 台湾自动` → `🇺🇸 美国自动`）：只要主区在线绝不因延迟抖动跳转 IP，仅在故障不可用时顺延切换；可在 `🚀 节点选择` 与常规业务组按需选用 |
| `🌐 非港容灾` | `url-test` | `interval: 600s` · `tolerance: 100ms` · `timeout: 3000ms` · `max-failed-times: 2` · `expected-status: 204` · `lazy: false` | **非港四大核心区最低延迟容灾组**（`🇸🇬 新加坡自动` / `🇯🇵 日本自动` / `🇺🇸 美国自动` / `🇹🇼 台湾自动`，严格排除香港，容差提高至 `100ms` 抑制跨区抖动）；供 `🎵 TikTok` 默认首选 |
| `🌐 非港稳态` | `fallback`（隐藏） | `interval: 600s` · `timeout: 3000ms` · `max-failed-times: 2` · `expected-status: 204` · `lazy: false` | **非港固定优先级锁区故障转移组**（`🇸🇬 新加坡自动` → `🇯🇵 日本自动` → `🇺🇸 美国自动` → `🇹🇼 台湾自动`，严格排除香港）：规避台湾跨区 IP 被 Google 误判为 `HKG`，且主用区存活时不跳转 IP，供 `🤖 AI服务`（Gemini / Claude / ChatGPT）默认首选 |
| `🤖 AI服务` | `select` | 手选（默认 `🌐 非港稳态`，含 `🌐 非港容灾` / 新 / 日 / 美 / 台 / 其它 / 全部） | 覆盖 OpenAI/ChatGPT、Claude、Gemini/Antigravity、Apple Intelligence、OpenRouter 等；严格不含香港节点与含港容灾组 |
| `💬 即时通讯` | `select` | 手选（默认 `🛡️ 自动容灾`，含稳态容灾 / 非港容灾 / 节点选择 / 5 地区 / 其它 / 全部） | Telegram（含 IP 段与语音 UDP）、Discord（含语音 UDP）、WhatsApp 等海外通讯工具 |
| `🔍 谷歌服务` | `select` | 手选（默认 `🛡️ 自动容灾`，含稳态容灾 / 非港容灾 / 节点选择 / 5 地区 / 其它 / 全部） | Google Search、Google Play、Firebase、`services.googleapis.cn` 与 Google IP 段 |
| `▶️ YouTube` | `select` | 手选（默认 `🛡️ 自动容灾`，含稳态容灾 / 非港容灾 / 节点选择 / 5 地区 / 其它 / 全部） | YouTube 主站、音频、CDN 与相关媒体播放 |
| `📸 社交媒体` | `select` | 手选（默认 `🛡️ 自动容灾`，含稳态容灾 / 非港容灾 / 节点选择 / 5 地区 / 其它 / 全部） | X (Twitter)、Instagram、Facebook、Reddit、Threads 等 |
| `🎵 TikTok` | `select` | 手选（默认 `🌐 非港容灾`，含 `🌐 非港稳态` / 新 / 日 / 美 / 台 / 其它 / 全部） | TikTok 专用分流组；严格不含香港节点与含港容灾组 |
| `🐱 GitHub` | `select` | 手选（默认 `🛡️ 自动容灾`，含稳态容灾 / 非港容灾 / 节点选择 / 5 地区 / 其它 / 全部） | GitHub 主站、Raw、Releases 与 GitHub API |
| `🐟 漏网之鱼` | `select` | 手选（默认 `🛡️ 自动容灾`，含稳态容灾 / 非港容灾 / 节点选择 / 直连 / 5 地区 / 其它 / 全部） | 未被前置规则、CN 域名及中国大陆 IP 段匹配的最终兜底流量 |
| `🇭🇰 香港节点` | `select` | 首项 `🇭🇰 香港自动`（`hidden: true`、`expected-status: 204`、`max-failed-times: 2`、`tolerance: 50ms`，排除 `>=1.5x` 与 `Direct/Reject`）+ 全部香港节点 | 默认自动选 1x 低倍率香港最低延迟节点，同时支持手动固定任意单个香港节点（含家宽倍率） |
| `🇸🇬 新加坡节点` | `select` | 首项 `🇸🇬 新加坡自动`（`hidden: true`、24 小时严格探活、`tolerance: 50ms`，排除 `>=1.5x` 与 `Direct/Reject`）+ 全部新加坡节点 | 默认自动选 1x 新加坡最低延迟节点，支持手动固定单个节点 |
| `🇯🇵 日本节点` | `select` | 首项 `🇯🇵 日本自动`（`hidden: true`、24 小时严格探活、`tolerance: 50ms`，排除 `>=1.5x` 与 `Direct/Reject`）+ 全部日本节点 | 默认自动选 1x 日本最低延迟节点，支持手动固定单个节点 |
| `🇹🇼 台湾节点` | `select` | 首项 `🇹🇼 台湾自动`（`hidden: true`、24 小时严格探活、`tolerance: 50ms`，排除 `>=1.5x` 与 `Direct/Reject`）+ 全部台湾节点 | 默认自动选 1x 台湾最低延迟节点并供 `🤖 AI服务` / `🎵 TikTok` 默认选用，支持手动固定单个节点 |
| `🇺🇸 美国节点` | `select` | 首项 `🇺🇸 美国自动`（`hidden: true`、24 小时严格探活、`tolerance: 50ms`，排除 `>=1.5x` 与 `Direct/Reject`）+ 全部美国节点 | 默认自动选 1x 美国最低延迟节点，支持手动固定单个节点 |
| `📺 国外媒体` | `select` | 手选（默认 `🛡️ 自动容灾`，含非港容灾 / 节点选择 / 5 地区 / 其它 / 全部） | 整合 Netflix、Disney+、HBO/Max、Prime Video、Spotify、Hulu、巴哈姆特、Apple TV+ 等 |
| `🍎 苹果服务` | `select` | 手选（默认直连，支持切至自动容灾 / 非港容灾 / 节点选择 / 5 地区 / 其它 / 全部） | Apple 国际与商店非 CDN 核心域名（`苹果国内CDN` 已先行直连） |
| `🎮 游戏平台` | `select` | 手选（默认直连，支持切至自动容灾 / 非港容灾 / 节点选择 / 5 地区 / 其它 / 全部） | Steam / Epic / Xbox / PlayStation 等海外游戏商店与联机（已先行跳过 CN 游戏域名） |
| `🏎️ 测速工具` | `select` | 手选（默认 `🛡️ 自动容灾`，含非港容灾 / 节点选择 / 直连 / 5 地区 / 其它 / 全部） | Speedtest、Fast.com、Cloudflare Speedtest 等 |
| `🌍 其它节点` | `select` | 全量节点减去 5 大地区与信息节点 | 汇总韩国、英国、德国、加拿大、西班牙等其余地区节点，已接入 `🚀 节点选择` 与全部业务组 |
| `📡 全部节点` | `select` | 全量节点减去信息节点 | 汇总全部可用单节点，已接入 `🚀 节点选择` 与全部业务组，支持一键全局切至任意单节点 |
| `🚫 广告拦截` | `select` | `REJECT` / `DIRECT` | 拦截 `秋风去广告` 与 `全局广告规则`，支持一键临时切直连 |
| `🎯 全球直连` | `select` | `DIRECT` | 所有国内、局域网、CDN、微软、下载器及 BT 流量最终出口 |
| `GLOBAL` | `select` | 首项 `🛡️ 自动容灾` + `🌐 非港容灾` + `🚀 节点选择` + 全部组与单节点 + `DIRECT`/`REJECT` | 供顶部切换「全局」模式使用，默认走 `🛡️ 自动容灾` |

---

## 六、36 项远程规则集与错峰周期

| 规则集名称 | 上游来源 | 格式 / 行为 | 更新周期 | 主要用途 |
| :--- | :--- | :--- | :--- | :--- |
| `秋风去广告` | AWAvenue | `domain` / `mrs` | `86400s` (1 天) | 拦截国内常用 App 开屏广告与内置广告 SDK |
| `全局广告规则` | MetaCubeX | `domain` / `mrs` | `129600s` (1.5 天) | 全球通用广告与追踪域名拦截 |
| `AI语音IP段` | Sukka（自编译 `mrs`） | `ipcidr` / `mrs` | `172800s` (2 天) | ChatGPT Voice 等实时语音底层 UDP 区间（移除冗余 ASN，免加载 `ASN.mmdb`） |
| `HTTPDNS拦截` | MetaCubeX + VirgilClyne（自编译 `mrs`） | `domain` / `mrs` | `201600s` (2.3 天) | 拦截绕过系统 DNS 与 Fake-IP 的 App 内置 HTTPDNS 域名 |
| `AI国际域名` | MetaCubeX | `domain` / `mrs` | `230400s` (2.7 天) | 国际主流生成式 AI 域名 |
| `Sukka直连规则` | Sukka（自编译 `mrs`） | `domain` / `mrs` | `259200s` (3 天) | 高频 CDN 与国内服务补充直连（剔除无效非 Windows 进程规则及重复项） |
| `苹果国内CDN` | MetaCubeX (`apple-cn`) | `domain` / `mrs` | `288000s` (3.3 天) | Apple 国内分发节点高速直连（二进制 `.mrs`，全量覆盖原列表） |
| `PCDN拦截` | Sukka（自编译 `mrs`） | `domain` / `mrs` | `316800s` (3.7 天) | 拦截 PCDN 域名（防后台偷跑上行与耗电） |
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
| `微软服务域名` | MetaCubeX | `domain` / `mrs` | `748800s` (8.7 天) | Microsoft 常规域直连（`www.bing.com` 与 `copilot` 已先行特例分流，已 100% 覆盖原微软国内 CDN） |
| `微软中国服务` | MetaCubeX | `domain` / `mrs` | `777600s` (9 天) | 微软国内区专属服务域名 |
| `IP归属地检测` | MetaCubeX | `domain` / `mrs` | `806400s` (9.3 天) | 常见 IP 与 ASN 查询类站点 |
| `网速测试服务` | MetaCubeX | `domain` / `mrs` | `835200s` (9.7 天) | 国际测速平台与测速节点域名 |
| `谷歌服务IP段` | MetaCubeX (`geoip/google`) | `ipcidr` / `mrs` | `864000s` (10 天) | Google 无域名直连 IP 兜底 |
| `TelegramIP段` | MetaCubeX (`geoip/telegram`) | `ipcidr` / `mrs` | `892800s` (10.3 天) | Telegram MTProto 直连 IP 段兜底 |
| `遥测丢弃` | Sukka（自编译 `mrs`） | `domain` / `mrs` | `921600s` (10.7 天) | 遥测域名走 `REJECT-DROP` 静默丢弃防重试风暴 |
| `苹果智能AI` | MetaCubeX | `domain` / `mrs` | `950400s` (11 天) | Apple Intelligence 相关 AI 服务域名 |
| `HTTPDNS拦截IP` | VirgilClyne（自编译 `mrs`） | `ipcidr` / `mrs` | `979200s` (11.3 天) | 拦截 HTTPDNS 直连 IPv4/IPv6（`,no-resolve`） |
| `AppleTV流媒体` | MetaCubeX | `domain` / `mrs` | `1008000s` (11.7 天) | Apple TV+ 流媒体相关域名 |
| `BT下载Tracker` | MetaCubeX | `domain` / `mrs` | `1065600s` (12.3 天) | 公共 BT Tracker 列表直连（避免 P2P 耗尽机场流量） |
| `NTP授时服务` | MetaCubeX | `domain` / `mrs` | `1123200s` (13 天) | 系统时钟同步服务器直连 |
| `局域网IP段` | MetaCubeX (`geoip/private`) | `ipcidr` / `mrs` | `1180800s` (13.7 天) | 全量 28 条私有与保留 IP 段直连（免加载 `Country.mmdb`，搭配内联 13 条 CIDR 离线兜底） |
| `局域网与私有域` | MetaCubeX | `domain` / `mrs` | `1209600s` (14 天) | 内网及私有域名快速放行 |

---

## 七、Stash → Clash Verge (Mihomo) 适配与桌面优化说明

1. **移除 Stash 专属参数与规则类型**：移除 17 条规则末尾的 `,no-track` 与 `PROTOCOL,STUN` 规则，保留 `REJECT` 与 `REJECT-DROP`（Mihomo 原生支持）。
2. **DNS 防泄露与 TUN 体系重构**：`follow-rule: true` 改为 `respect-rules: true` 并关闭 `prefer-h3`；`default-nameserver` 升级为纯 IP DoT/DoH 无明文引导；`proxy-server-nameserver` 与 `direct-nameserver` 显式标注 `#DIRECT`；`nameserver` 显式绑定 Google/Cloudflare DoH（默认走 `#🚀 节点选择`，非港 AI/TikTok 规则集走 `#🌐 非港容灾`）；剔除混合规则集避免海外域名误走国内 DNS；新增 `tun`（`strict-route: true`、`dns-hijack: [any:53, tcp://any:53]`）、`hosts` 四大 DoH IP 固定与 Stage 1/2 规则补全（含 `AI语音IP段` 补充 `,no-resolve`）。
3. **桌面端稳定性、24 小时防断连与缓存参数**：补充 `unified-delay: true`、`find-process-mode: strict`、`keep-alive-idle: 120`、`keep-alive-interval: 30`、`disable-keep-alive: false`、`geo-auto-update: true`（168 小时周期）、`profile.store-selected`、`profile.store-fake-ip` 与桌面端 `fake-ip-filter` 条目。
4. **桌面端音视频例外与下载器直连**：新增 Stage 3.5 进程规则，保护腾讯会议/微信/QQ/Discord/Telegram 音视频及远程桌面不被 WebRTC 规则误杀，并让常见 BT/网盘下载工具直连。
5. **TLS 指纹说明**：经实测 `Mihomo Meta v1.19.35` 已移除全局 `global-client-fingerprint`，因此未在顶层强加该字段，而是在节点与 `proxy-providers.*.override` 注释示例中给出了正确的 `client-fingerprint` 写法。
6. **策略组图标高清视觉统一与内存优化**：在保持原有策略组名称与 Emoji 不变的基础上，将 24 个可见策略组 `icon:` 图标统一优化为 **`256×256` 无损 2×2 面积积分（BOX）RGBA** 圆角卡片 PNG（既避免 Sinc 振铃与 PNG8 渐变色带，又将客户端 WebView2 解码位图/显存占用从 `24.00 MiB` 降至 **`6.00 MiB`（`-75.0%`）**、磁盘缓存体积从 `564,734 B` 降至 **`273,881 B`（`-51.5%`）**；采用 `*-256.png` 文件名彻底绕过 Clash Verge 仅按末段文件名命中的本地旧缓存并清理旧版图标）。
7. **100% 二进制 `.mrs` 编译与免 `Country.mmdb` / `ASN.mmdb` 加载**：通过 [`scripts/build_mrs_rulesets.py`](./scripts/build_mrs_rulesets.py) 将全部上游 `classical` 规则集去重编译为 `mrs/*.mrs`（`43,100 B` → `5,578 B`，`-87.1%`），并移除已被 Stage 6 Anthropic CIDR（`160.79.104.0/21` 与 `2607:6bc0::/32`）覆盖的 `IP-ASN,399358` 以及被 `microsoft.mrs` 100% 覆盖的 `微软国内CDN`；全配置实现 **`36/36 = 100%` 二进制 `.mrs`**，彻底摆脱运行时加载 `Country.mmdb` 与 `ASN.mmdb`，并将 Stage 3.5 UDP `AND` 规则的 `(NETWORK,UDP)` 前置以对 TCP 连接零进程查询短路跳过。
8. **24 小时抗泄露加固与云端自主更新闭环**：吸收上游 `24h` 加固补丁（HTTPDNS / PCDN / 遥测全 `.mrs` 拦截 + 门控通配符、Stage 4 并入第三方 DoT/DoQ `853` 端口丢弃、Stage 2 Apple FaceTime/Game Center `17.0.0.0/8` UDP `3478-3479` 豁免、APNs/VoWiFi/OTA `fake-ip-filter` 与 `hosts` 补全 `dns.pub`），并保留 Windows 专属增强（`🛡️ 稳态容灾`/`🌐 非港稳态`、Stage 6 PayPal/Stripe/Wise/arXiv 直达、模块化无深拷贝 [`override.js`](./override.js)）。配套 [`.github/workflows/update-mrs.yml`](./.github/workflows/update-mrs.yml)（每周重编 `.mrs` 并过 `mihomo -t` 后直推 `main`）与 [`.github/workflows/sync-upstream.yml`](./.github/workflows/sync-upstream.yml)（每日自动巡检上游 `zhouxingxing` 更新并开 Issue 追踪），实现规则与配置的无人值守自主同步。

---

## 八、上游致谢与开源协议

本配置模板的规则体系、分流数据、客户端生态与矢量图标资产得益于以下优秀的开源项目与维护者，特此致谢：

### 1. 配置母本与生态支撑
- **[lei-hesheng/zhouxingxing](https://github.com/lei-hesheng/zhouxingxing)** — 上游 Stash 配置母本（8 阶段分流漏斗设计、策略组架构、100% `.mrs` 编译流水线与规则编排体系来源）
- **[MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo)** — 高性能 Clash.Meta / Mihomo 代理内核（提供 `.mrs` Radix Trie 规则引擎、Fake-IP、DNS 分流、TUN 严格路由与现代代理协议支持）
- **[clash-verge-rev/clash-verge-rev](https://github.com/clash-verge-rev/clash-verge-rev)** — Windows 端 Clash Verge Rev 客户端与扩展配置（Merge）运行载体
- **[Stash](https://stash.ws/)**（[官方文档](https://stash.wiki/)）— 上游配置原始目标平台与分流语法生态参考

### 2. 规则集与 GeoIP / GeoSite 开源数据上游（36 项 `rule-providers` 与 `geox-url`）
- **[MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat)** — 提供 `30` 项二进制 `.mrs` 规则集（含 `apple-cn.mrs`、`geoip/private.mrs`、`geoip/cn.mrs` 等）与 `httpdns.list` 数据源及 `geox-url` 数据库
- **[Sukka Ruleset (`ruleset.skk.moe`)](https://ruleset.skk.moe/)** / **[SukkaW/Surge](https://github.com/SukkaW/Surge)** — 提供 `PCDN拦截`、`遥测丢弃`、`Sukka直连规则` 与 `AI语音IP段` 原始数据源及规则分流参考
- **[VirgilClyne/GetSomeFries](https://github.com/VirgilClyne/GetSomeFries)** — 提供 `HTTPDNS.Block.yaml` 域名与 IP 屏蔽数据源
- **[TG-Twilight/AWAvenue-Ads-Rule](https://github.com/TG-Twilight/AWAvenue-Ads-Rule)** — 提供高精准度「秋风去广告」`.mrs` 规则，专注拦截国内常用 App 开屏广告与内置追踪 SDK
- **[felixonmars/dnsmasq-china-list](https://github.com/felixonmars/dnsmasq-china-list)** — 为上游国内 Apple / Microsoft CDN 等列表提供基础域名数据源

### 3. 策略组矢量图标资产与构建工具（24 枚 `256×256` 图标）
- **[simple-icons/simple-icons](https://github.com/simple-icons/simple-icons)** — 提供 Apple、OpenAI、YouTube、Instagram、TikTok、GitHub、Telegram、Steam、Speedtest 等品牌官方矢量轮廓
- **[devicons/devicon](https://github.com/devicons/devicon)** — 提供四色标准 Google `G` 矢量图形路径
- **[lipis/flag-icons](https://github.com/lipis/flag-icons)** — 提供中国香港、新加坡、日本、台湾、美国等圆形地区旗帜标准矢量源文件
- **[twbs/icons (Bootstrap Icons)](https://github.com/twbs/icons)** — 提供 `rocket-takeoff-fill`、`shield-fill-check` 等界面图标矢量参考
- **[twitter/twemoji](https://github.com/twitter/twemoji)**（社区持续维护：[jdecked/twemoji](https://github.com/jdecked/twemoji)）— 提供世界大洲地球矢量轮廓参考（CC-BY 4.0 协议）
- **[Koolson/Qure](https://github.com/Koolson/Qure)** — 早期策略组图标参考与视觉灵感来源
- **[RazrFalcon/resvg](https://github.com/RazrFalcon/resvg)**（`resvg-py`）、**[python-pillow/Pillow](https://github.com/python-pillow/Pillow)** 与 **[numpy/numpy](https://github.com/numpy/numpy)** — 用于将纯矢量 SVG 图标高精度原生渲染、2×2 面积积分（`BOX`）降采样并无损滤波压紧为统一 `256×256` 圆角卡片 PNG 资产

### 免责声明

1. 本项目仅包含 Clash Verge / Mihomo 规则编排模板与 DNS 架构示例，**不提供任何节点、代理服务器或订阅服务**。
2. 本项目内容仅供个人网络技术研究与规则工程学习交流使用，请严格遵守所在国家与地区的法律法规，切勿用于任何违法用途；因违规使用引发的任何后果由使用者自行承担。

### License

本项目基于 [MIT License](./LICENSE) 开源。
