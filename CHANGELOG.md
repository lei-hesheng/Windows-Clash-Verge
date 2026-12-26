# Changelog

本项目重要配置演进与桌面端适配变更记录。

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
