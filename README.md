# Windows-Clash-Verge

基于 [`zhouxingxing`](https://github.com/lei-hesheng/zhouxingxing)（Stash 配置）完整复刻并适配 Windows 端 **Clash Verge Rev（Mihomo / Clash.Meta 内核）** 的代理配置模板。

## 配置文件

- 配置文件：[`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml)
- Raw 直链：
  ```text
  https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/main/Windows-Clash-Verge.yaml
  ```

## 功能特性

- **DNS 分流与防泄露**：`fake-ip` 模式 + `respect-rules: true`，海外 DoH（`8.8.8.8` / `1.1.1.1`）按规则走代理，国内及常见服务走阿里云 / DNSPod DoH，内置完整的 `fake-ip-filter` 与 `nameserver-policy`。
- **域名嗅探（Sniffer）**：开启 HTTP / TLS / QUIC 流量嗅探，确保 Windows TUN 模式下域名规则与海外 QUIC 阻断准确命中，并跳过远程桌面及即时通讯等易受影响域名。
- **规则集与策略组**：完整保留 31 个外部规则集（MetaCubeX `.mrs`、Sukka、秋风去广告）与 19 个策略组（地区自动测速容灾、AI 服务、YouTube、TikTok、GitHub、社交媒体、即时通讯、国外媒体、苹果服务、游戏平台、测速工具、广告拦截等）。
- **隐私与垃圾流量拦截**：广告/PCDN 拦截、WebRTC / STUN 防泄露（`REJECT-DROP`）、海外 UDP 443（QUIC）阻断。

## 相比原 Stash 配置的适配改动

- 移除 17 条规则末尾 Mihomo 不支持的 `,no-track` 参数（保留 `REJECT` 与 `REJECT-DROP`）。
- 移除 Mihomo 不支持的 `PROTOCOL,STUN,REJECT-DROP,no-track` 规则（后续 STUN/TURN 关键词与端口 `REJECT-DROP` 规则完整保留）。
- 将 `dns.follow-rule: true` 替换为 `respect-rules: true`，并显式开启 `use-hosts: true` 与 `use-system-hosts: true`。
- 将 `proxy-hosts` 下的 `services.googleapis.cn: services.googleapis.com` 迁移到 `hosts`。
- 补充 Clash Verge / Mihomo `sniffer` 配置。
- 将注释中的 `proxy-providers` 模板改写为 Mihomo 规范（`health-check`、`header`、`type`）。

## 使用方法（本地添加代理节点）

1. 在 Clash Verge Rev 中导入 [`Windows-Clash-Verge.yaml`](./Windows-Clash-Verge.yaml)（支持本地文件导入，也可使用上方 Raw 直链）。
2. 右键配置文件 → **编辑文件**，找到 `proxies: []` 所在位置，按以下任一方式添加节点：
   - **方式一（直接写入本地节点）**：将 `proxies: []` 末尾的 `[]` 删除（改为 `proxies:`），在下方按 YAML 列表格式粘贴你的节点。节点名包含 `香港/HK`、`新加坡/SG`、`日本/JP`、`台湾/TW`、`美国/US` 会自动进入对应地区测速组；其余名称会归入 `🌍 其它节点` 与 `📡 全部节点`。
   - **方式二（引入外部节点文件或订阅）**：取消文件中 `proxy-providers` 段落的注释，配置本地节点文件路径（`type: file`）或远程订阅链接（`type: http`）。
3. 保存后启用配置即可（首次启动需保证节点可用，以便拉取 GitHub / Sukka 规则集缓存）。
