// Clash Verge Rev 全局 / 订阅扩展脚本（JavaScript 覆写模板）
// 使用场景：若希望直接导入原机场订阅链接（在客户端卡片保留原生流量条与到期时间），
//           可将本文件添加为 Clash Verge Rev 的「扩展脚本」，无需改动原订阅链接。
// 同步保证：本脚本与主配置 Windows-Clash-Verge.yaml 保持 100% 规则、DNS 与策略组一致，
//           且每次推送会由 GitHub Actions 自动校验深度等价与 mihomo -t 合法性。

// 【模块 01~04】全局运行参数、协商缓存、持久化、Geo 更新与内置 NTP 时钟同步
const BASE_SETTINGS = {
  "mode": "rule",
  "log-level": "warning",
  "allow-lan": false,
  "ipv6": false,
  "tcp-concurrent": true,
  "unified-delay": true,
  "find-process-mode": "strict",
  "global-ua": "clash.meta",
  "etag-support": true,
  "keep-alive-idle": 120,
  "keep-alive-interval": 30,
  "disable-keep-alive": false,
  "profile": {
    "store-selected": true,
    "store-fake-ip": true
  },
  "geo-auto-update": true,
  "geo-update-interval": 168,
  "geox-url": {
    "geo-ip": "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/geoip.dat",
    "mmdb": "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/geoip.metadb",
    "asn": "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/GeoLite2-ASN.mmdb",
    "geo-site": "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/geosite.dat"
  },
  "ntp": {
    "enable": false,
    "write-to-system": false,
    "server": "ntp.aliyun.com",
    "port": 123,
    "interval": 30,
    "dialer-proxy": "DIRECT"
  }
};

// 【模块 05】静态 Hosts 固定与域名重写
const HOSTS_CONFIG = {
  "dns.alidns.com": [
    "223.5.5.5",
    "223.6.6.6"
  ],
  "doh.pub": [
    "1.12.12.12",
    "120.53.53.53"
  ],
  "dns.google": [
    "8.8.8.8",
    "8.8.4.4"
  ],
  "cloudflare-dns.com": [
    "1.1.1.1",
    "1.0.0.1"
  ],
  "services.googleapis.cn": "services.googleapis.com"
};

// 【模块 06】TUN 虚拟网卡设置
const TUN_CONFIG = {
  "enable": true,
  "stack": "mixed",
  "auto-route": true,
  "strict-route": true,
  "auto-detect-interface": true,
  "mtu": 1500,
  "disable-icmp-forwarding": false,
  "dns-hijack": [
    "any:53",
    "tcp://any:53"
  ]
};

// 【模块 07】流量域名嗅探（Sniffer）
const SNIFFER_CONFIG = {
  "enable": true,
  "force-dns-mapping": true,
  "parse-pure-ip": true,
  "override-destination": false,
  "sniff": {
    "HTTP": {
      "ports": [
        80,
        "8080-8880"
      ],
      "override-destination": true
    },
    "TLS": {
      "ports": [
        443,
        8443
      ]
    },
    "QUIC": {
      "ports": [
        443,
        8443
      ]
    }
  },
  "force-domain": [
    "+.netflix.com",
    "+.nflxvideo.net",
    "+.media.dssott.com"
  ],
  "skip-domain": [
    "Mijia Cloud",
    "dlg.io.mi.com",
    "+.io.mi.com",
    "+.push.apple.com",
    "+.oray.com",
    "+.sunlogin.net",
    "+.todesk.com",
    "+.weixin.qq.com",
    "+.wechat.com",
    "+.weixin.com",
    "+.qpic.cn",
    "+.qq.com"
  ]
};

// 【模块 08】DNS 防泄露与分流解析引擎
const DNS_CONFIG = {
  "enable": true,
  "listen": "127.0.0.1:1053",
  "enhanced-mode": "fake-ip",
  "fake-ip-range": "198.18.0.1/16",
  "fake-ip-filter-mode": "blacklist",
  "ipv6": false,
  "prefer-h3": false,
  "respect-rules": true,
  "use-hosts": true,
  "use-system-hosts": true,
  "cache-algorithm": "arc",
  "default-nameserver": [
    "tls://223.5.5.5",
    "tls://1.12.12.12",
    "https://223.5.5.5/dns-query",
    "https://1.12.12.12/dns-query"
  ],
  "proxy-server-nameserver": [
    "https://223.5.5.5/dns-query#DIRECT",
    "https://1.12.12.12/dns-query#DIRECT",
    "https://dns.alidns.com/dns-query#DIRECT",
    "https://doh.pub/dns-query#DIRECT"
  ],
  "direct-nameserver": [
    "https://223.5.5.5/dns-query#DIRECT",
    "https://1.12.12.12/dns-query#DIRECT",
    "https://dns.alidns.com/dns-query#DIRECT",
    "https://doh.pub/dns-query#DIRECT"
  ],
  "direct-nameserver-follow-policy": true,
  "nameserver": [
    "https://8.8.8.8/dns-query#🚀 节点选择",
    "https://1.1.1.1/dns-query#🚀 节点选择",
    "https://dns.google/dns-query#🚀 节点选择",
    "https://cloudflare-dns.com/dns-query#🚀 节点选择"
  ],
  "fake-ip-filter": [
    "*.lan",
    "*.local",
    "*.localdomain",
    "*.home.arpa",
    "rule-set:局域网与私有域",
    "rule-set:NTP授时服务",
    "rule-set:BT下载Tracker",
    "captive.apple.com",
    "+.msftconnecttest.com",
    "+.msftncsi.com",
    "+.srv.nintendo.net",
    "+.stun.playstation.net",
    "xbox.*.microsoft.com",
    "+.xboxlive.com",
    "+.battlenet.com.cn",
    "+.wotgame.cn",
    "+.wggames.cn",
    "+.wsgames.cn",
    "+.wemeet.tencent.com",
    "localhost.ptlogin2.qq.com",
    "localhost.sec.qq.com",
    "+.wechatpay.cn",
    "+.wechatpay.com",
    "+.tenpay.com",
    "+.alipay.com",
    "+.alipayobjects.com",
    "+.95516.com",
    "+.cmpassport.com",
    "+.wosms.cn",
    "+.id6.me",
    "+.10086.cn",
    "+.10010.com",
    "+.189.cn",
    "+.oray.com",
    "+.sunlogin.net",
    "+.todesk.com",
    "+.quickconnect.cn",
    "+.quickconnect.to",
    "+.synology.me",
    "+.ug.link",
    "+.ugnas.com",
    "+.plex.direct",
    "+.in-addr.arpa",
    "+.ip6.arpa",
    "time.windows.com",
    "time.*.com",
    "time.*.gov",
    "pool.ntp.org",
    "localhost.work.weixin.qq.com",
    "+.steamcontent.com",
    "+.steamserver.net",
    "*.mshome.net",
    "host.docker.internal"
  ],
  "nameserver-policy": {
    "*.lan": "system",
    "*.local": "system",
    "*.localdomain": "system",
    "*.home.arpa": "system",
    "*.internal": "system",
    "*.mshome.net": "system",
    "host.docker.internal": "system",
    "+.in-addr.arpa": "system",
    "+.ip6.arpa": "system",
    "services.googleapis.cn": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.googleapis.cn": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.gstatic.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "tv.apple.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "guzzoni.apple.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.smoot.apple.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.siri.apple.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "apple-relay.apple.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.copilot.microsoft.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "www.bing.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "rule-set:AppleTV流媒体": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "rule-set:苹果智能AI": [
      "https://8.8.8.8/dns-query#🌐 非港容灾",
      "https://1.1.1.1/dns-query#🌐 非港容灾"
    ],
    "rule-set:AI国际域名": [
      "https://8.8.8.8/dns-query#🌐 非港容灾",
      "https://1.1.1.1/dns-query#🌐 非港容灾"
    ],
    "rule-set:TikTok服务": [
      "https://8.8.8.8/dns-query#🌐 非港容灾",
      "https://1.1.1.1/dns-query#🌐 非港容灾"
    ],
    "rule-set:常见代理域名": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.browserleaks.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.browserleaks.org": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.ipleak.net": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.ipleak.org": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.dnsleaktest.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.dnscheck.tools": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.whoer.net": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.ippure.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.ping0.cc": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.ipcheck.ing": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.ip.sb": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.skk.moe": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.speedtest.net": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.ooklaserver.net": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "speed.cloudflare.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "+.fast.com": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "captive.apple.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.msftconnecttest.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.msftncsi.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.ip138.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.ipip.net": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.cip.cc": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.ip.tool.lu": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.steamcontent.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.steamserver.net": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.necdn.leihuo.netease.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "res.cdn.office.net": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "res-1.cdn.office.net": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "res-2.cdn.office.net": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "res-h3.public.cdn.office.net": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.srv.nintendo.net": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.115.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.115cdn.net": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.115cdn.org": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.shanghaidisneyresort.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "international-gfe.download.nvidia.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.tbcache.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.volccdn.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.volces.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.cmpassport.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.id6.me": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.oray.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.sunlogin.net": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.todesk.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.quickconnect.to": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.synology.me": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.ug.link": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.ugnas.com": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.plex.direct": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.cn": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.xn--fiqs8s": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "+.xn--fiqz9s": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "rule-set:NTP授时服务": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "rule-set:国内游戏平台": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "rule-set:苹果国内CDN": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "rule-set:微软中国服务": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "rule-set:中国大陆域名": [
      "https://223.5.5.5/dns-query#DIRECT",
      "https://1.12.12.12/dns-query#DIRECT",
      "https://doh.pub/dns-query#DIRECT"
    ],
    "rule-set:IP归属地检测": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ],
    "rule-set:网速测试服务": [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择"
    ]
  }
};

// 【模块 09】33 项远程规则集定义（30 项 .mrs + 3 项无损文本）
const RULE_PROVIDERS = {
  "IP归属地检测": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ip-geo-detect.mrs",
    "path": "./ruleset/geosite_ip_geo_detect.mrs",
    "interval": 806400
  },
  "苹果国内CDN": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple-cn.mrs",
    "path": "./ruleset/geosite_apple_cn.mrs",
    "interval": 288000
  },
  "微软国内CDN": {
    "type": "http",
    "behavior": "classical",
    "format": "text",
    "url": "https://ruleset.skk.moe/Clash/non_ip/microsoft_cdn.txt",
    "path": "./ruleset/sukkaw_microsoft_cdn.txt",
    "interval": 316800
  },
  "Sukka直连规则": {
    "type": "http",
    "behavior": "classical",
    "format": "text",
    "url": "https://ruleset.skk.moe/Clash/non_ip/direct.txt",
    "path": "./ruleset/sukkaw_direct.txt",
    "interval": 259200
  },
  "AI语音IP段": {
    "type": "http",
    "behavior": "classical",
    "format": "text",
    "url": "https://ruleset.skk.moe/Clash/ip/ai.txt",
    "path": "./ruleset/sukkaw_ai_ip.txt",
    "interval": 172800
  },
  "局域网与私有域": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.mrs",
    "path": "./ruleset/geosite_private.mrs",
    "interval": 1209600
  },
  "局域网IP段": {
    "type": "http",
    "behavior": "ipcidr",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/private.mrs",
    "path": "./ruleset/geoip_private.mrs",
    "interval": 1209600
  },
  "NTP授时服务": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ntp.mrs",
    "path": "./ruleset/geosite_ntp.mrs",
    "interval": 1123200
  },
  "全局广告规则": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ads-all.mrs",
    "path": "./ruleset/geosite_ads.mrs",
    "interval": 129600
  },
  "秋风去广告": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-Clash.mrs",
    "path": "./ruleset/awavenue_ads.mrs",
    "interval": 86400
  },
  "中国大陆域名": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs",
    "path": "./ruleset/geosite_cn.mrs",
    "interval": 374400
  },
  "中国大陆IP段": {
    "type": "http",
    "behavior": "ipcidr",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs",
    "path": "./ruleset/geoip_cn.mrs",
    "interval": 403200
  },
  "常见代理域名": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/gfw.mrs",
    "path": "./ruleset/geosite_gfw.mrs",
    "interval": 345600
  },
  "微软中国服务": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/microsoft@cn.mrs",
    "path": "./ruleset/geosite_microsoft_cn.mrs",
    "interval": 777600
  },
  "国内游戏平台": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-games@cn.mrs",
    "path": "./ruleset/geosite_games_cn.mrs",
    "interval": 662400
  },
  "游戏下载CDN": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-game-platforms-download.mrs",
    "path": "./ruleset/geosite_game_download.mrs",
    "interval": 691200
  },
  "BT下载Tracker": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-public-tracker.mrs",
    "path": "./ruleset/geosite_public_tracker.mrs",
    "interval": 1065600
  },
  "AI国际域名": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ai-!cn.mrs",
    "path": "./ruleset/geosite_ai.mrs",
    "interval": 230400
  },
  "苹果智能AI": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple-intelligence.mrs",
    "path": "./ruleset/geosite_apple_intelligence.mrs",
    "interval": 950400
  },
  "AppleTV流媒体": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple-tvplus.mrs",
    "path": "./ruleset/geosite_apple_tvplus.mrs",
    "interval": 1008000
  },
  "海外即时通讯": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-communication.mrs",
    "path": "./ruleset/geosite_communication.mrs",
    "interval": 432000
  },
  "海外社交媒体": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-social-media-!cn.mrs",
    "path": "./ruleset/geosite_social_media.mrs",
    "interval": 460800
  },
  "GitHub服务": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/github.mrs",
    "path": "./ruleset/geosite_github.mrs",
    "interval": 489600
  },
  "网速测试服务": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-speedtest.mrs",
    "path": "./ruleset/geosite_speedtest.mrs",
    "interval": 835200
  },
  "YouTube服务": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/youtube.mrs",
    "path": "./ruleset/geosite_youtube.mrs",
    "interval": 518400
  },
  "苹果服务域名": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple.mrs",
    "path": "./ruleset/geosite_apple.mrs",
    "interval": 720000
  },
  "微软服务域名": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/microsoft.mrs",
    "path": "./ruleset/geosite_microsoft.mrs",
    "interval": 748800
  },
  "谷歌服务域名": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/google.mrs",
    "path": "./ruleset/geosite_google.mrs",
    "interval": 576000
  },
  "TikTok服务": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/tiktok.mrs",
    "path": "./ruleset/geosite_tiktok.mrs",
    "interval": 547200
  },
  "国际游戏平台": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-games.mrs",
    "path": "./ruleset/geosite_games.mrs",
    "interval": 633600
  },
  "国外流媒体合集": {
    "type": "http",
    "behavior": "domain",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-entertainment.mrs",
    "path": "./ruleset/geosite_entertainment.mrs",
    "interval": 604800
  },
  "TelegramIP段": {
    "type": "http",
    "behavior": "ipcidr",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/telegram.mrs",
    "path": "./ruleset/geoip_telegram.mrs",
    "interval": 892800
  },
  "谷歌服务IP段": {
    "type": "http",
    "behavior": "ipcidr",
    "format": "mrs",
    "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/google.mrs",
    "path": "./ruleset/geoip_google.mrs",
    "interval": 864000
  }
};

// 【模块 11】策略组编排（24 个可见组 + 7 个隐藏容灾测速子组 + GLOBAL）
const PROXY_GROUPS = [
  {
    "name": "🚀 节点选择",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/b739607cfc3c232f4939ce82f8a09794884ad46e/icons/proxy-hd.png",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点",
      "🎯 全球直连"
    ]
  },
  {
    "name": "🛡️ 自动容灾",
    "type": "url-test",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/failover-hd.png",
    "url": "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    "interval": 600,
    "tolerance": 50,
    "timeout": 3000,
    "max-failed-times": 2,
    "lazy": false,
    "proxies": [
      "🇭🇰 香港自动",
      "🇺🇸 美国自动",
      "🇸🇬 新加坡自动",
      "🇹🇼 台湾自动",
      "🇯🇵 日本自动"
    ]
  },
  {
    "name": "🛡️ 稳态容灾",
    "type": "fallback",
    "hidden": true,
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/failover-hd.png",
    "url": "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    "interval": 600,
    "timeout": 3000,
    "max-failed-times": 2,
    "lazy": false,
    "proxies": [
      "🇭🇰 香港自动",
      "🇸🇬 新加坡自动",
      "🇯🇵 日本自动",
      "🇹🇼 台湾自动",
      "🇺🇸 美国自动"
    ]
  },
  {
    "name": "🌐 非港容灾",
    "type": "url-test",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/2b368591753bdadbdf8524d168b9890177cade36/icons/failover-nonhk-hd.png",
    "url": "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    "interval": 600,
    "tolerance": 100,
    "timeout": 3000,
    "max-failed-times": 2,
    "lazy": false,
    "proxies": [
      "🇹🇼 台湾自动",
      "🇸🇬 新加坡自动",
      "🇯🇵 日本自动",
      "🇺🇸 美国自动"
    ]
  },
  {
    "name": "🌐 非港稳态",
    "type": "fallback",
    "hidden": true,
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/2b368591753bdadbdf8524d168b9890177cade36/icons/failover-nonhk-hd.png",
    "url": "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    "interval": 600,
    "timeout": 3000,
    "max-failed-times": 2,
    "lazy": false,
    "proxies": [
      "🇹🇼 台湾自动",
      "🇸🇬 新加坡自动",
      "🇯🇵 日本自动",
      "🇺🇸 美国自动"
    ]
  },
  {
    "name": "🤖 AI服务",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/ai-hd.png",
    "proxies": [
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🇹🇼 台湾节点",
      "🇸🇬 新加坡节点",
      "🇯🇵 日本节点",
      "🇺🇸 美国节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "💬 即时通讯",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/im-hd.png",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "🔍 谷歌服务",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/google-hd.png",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "▶️ YouTube",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/youtube-hd.png",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "📸 社交媒体",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/social-hd.png",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "🎵 TikTok",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/tiktok-hd.png",
    "proxies": [
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🇹🇼 台湾节点",
      "🇸🇬 新加坡节点",
      "🇯🇵 日本节点",
      "🇺🇸 美国节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "🐱 GitHub",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/github-hd.png",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "🐟 漏网之鱼",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/final-hd.png",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🎯 全球直连",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "🇭🇰 香港节点",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/hk-hd.png",
    "proxies": [
      "🇭🇰 香港自动"
    ],
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇭🇰|香港|Hong\\s?Kong|(^|[^a-zA-Z])HKT?([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验"
  },
  {
    "name": "🇭🇰 香港自动",
    "type": "url-test",
    "hidden": true,
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/hk-hd.png",
    "url": "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    "interval": 600,
    "tolerance": 50,
    "timeout": 3000,
    "max-failed-times": 2,
    "lazy": false,
    "empty-fallback": "REJECT",
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇭🇰|香港|Hong\\s?Kong|(^|[^a-zA-Z])HKT?([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验|高倍|(?:^|[^0-9.])(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)\\s*(?:倍|x|×)|(?:^|[^a-z0-9])x\\s*(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)(?:$|[^0-9.])"
  },
  {
    "name": "🇸🇬 新加坡节点",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/sg-hd.png",
    "proxies": [
      "🇸🇬 新加坡自动"
    ],
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇸🇬|新加坡|狮城|Singapore|(^|[^a-zA-Z])SG([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验"
  },
  {
    "name": "🇸🇬 新加坡自动",
    "type": "url-test",
    "hidden": true,
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/sg-hd.png",
    "url": "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    "interval": 600,
    "tolerance": 50,
    "timeout": 3000,
    "max-failed-times": 2,
    "lazy": false,
    "empty-fallback": "REJECT",
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇸🇬|新加坡|狮城|Singapore|(^|[^a-zA-Z])SG([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验|高倍|(?:^|[^0-9.])(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)\\s*(?:倍|x|×)|(?:^|[^a-z0-9])x\\s*(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)(?:$|[^0-9.])"
  },
  {
    "name": "🇯🇵 日本节点",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/jp-hd.png",
    "proxies": [
      "🇯🇵 日本自动"
    ],
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇯🇵|日本|Japan|(^|[^a-zA-Z])JP([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验"
  },
  {
    "name": "🇯🇵 日本自动",
    "type": "url-test",
    "hidden": true,
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/jp-hd.png",
    "url": "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    "interval": 600,
    "tolerance": 50,
    "timeout": 3000,
    "max-failed-times": 2,
    "lazy": false,
    "empty-fallback": "REJECT",
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇯🇵|日本|Japan|(^|[^a-zA-Z])JP([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验|高倍|(?:^|[^0-9.])(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)\\s*(?:倍|x|×)|(?:^|[^a-z0-9])x\\s*(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)(?:$|[^0-9.])"
  },
  {
    "name": "🇹🇼 台湾节点",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/tw-hd.png",
    "proxies": [
      "🇹🇼 台湾自动"
    ],
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇹🇼|台湾|台北|新北|Taiwan|(^|[^a-zA-Z])TW([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验"
  },
  {
    "name": "🇹🇼 台湾自动",
    "type": "url-test",
    "hidden": true,
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/tw-hd.png",
    "url": "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    "interval": 600,
    "tolerance": 50,
    "timeout": 3000,
    "max-failed-times": 2,
    "lazy": false,
    "empty-fallback": "REJECT",
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇹🇼|台湾|台北|新北|Taiwan|(^|[^a-zA-Z])TW([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验|高倍|(?:^|[^0-9.])(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)\\s*(?:倍|x|×)|(?:^|[^a-z0-9])x\\s*(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)(?:$|[^0-9.])"
  },
  {
    "name": "🇺🇸 美国节点",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/us-hd.png",
    "proxies": [
      "🇺🇸 美国自动"
    ],
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇺🇸|美国|United\\s?States|(^|[^a-zA-Z])USA?([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验"
  },
  {
    "name": "🇺🇸 美国自动",
    "type": "url-test",
    "hidden": true,
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/us-hd.png",
    "url": "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    "interval": 600,
    "tolerance": 50,
    "timeout": 3000,
    "max-failed-times": 2,
    "lazy": false,
    "empty-fallback": "REJECT",
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "filter": "(?i)🇺🇸|美国|United\\s?States|(^|[^a-zA-Z])USA?([^a-zA-Z]|$)",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验|高倍|(?:^|[^0-9.])(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)\\s*(?:倍|x|×)|(?:^|[^a-z0-9])x\\s*(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)(?:$|[^0-9.])"
  },
  {
    "name": "📺 国外媒体",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/foreign_media-hd.png",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "🍎 苹果服务",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/apple-hd.png",
    "proxies": [
      "🎯 全球直连",
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "🎮 游戏平台",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/game-hd.png",
    "proxies": [
      "🎯 全球直连",
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "🏎️ 测速工具",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/speedtest-hd.png",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🎯 全球直连",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点"
    ]
  },
  {
    "name": "🌍 其它节点",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/global-hd.png",
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|🇭🇰|香港|Hong\\s?Kong|(^|[^a-zA-Z])HKT?([^a-zA-Z]|$)|🇺🇸|美国|United\\s?States|(^|[^a-zA-Z])USA?([^a-zA-Z]|$)|🇯🇵|日本|Japan|(^|[^a-zA-Z])JP([^a-zA-Z]|$)|🇸🇬|新加坡|狮城|Singapore|(^|[^a-zA-Z])SG([^a-zA-Z]|$)|🇹🇼|台湾|台北|新北|Taiwan|(^|[^a-zA-Z])TW([^a-zA-Z]|$)"
  },
  {
    "name": "📡 全部节点",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/server-hd.png",
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用"
  },
  {
    "name": "🚫 广告拦截",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/advertising-hd.png",
    "proxies": [
      "REJECT",
      "DIRECT"
    ]
  },
  {
    "name": "🎯 全球直连",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/direct-hd.png",
    "proxies": [
      "DIRECT"
    ]
  },
  {
    "name": "GLOBAL",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge/ae73f84c756a7410824a0be7a637a18b41c9826e/icons/global-hd.png",
    "include-all-proxies": true,
    "include-all-providers": true,
    "exclude-type": "Direct|Reject",
    "exclude-filter": "(?i)❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用|实验",
    "proxies": [
      "🛡️ 自动容灾",
      "🛡️ 稳态容灾",
      "🌐 非港容灾",
      "🌐 非港稳态",
      "🚀 节点选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇯🇵 日本节点",
      "🌍 其它节点",
      "📡 全部节点",
      "🎯 全球直连",
      "DIRECT",
      "REJECT"
    ]
  }
];

// 【模块 12】8 阶段分流规则漏斗
const RULES = [
  "IP-CIDR,8.8.8.8/32,🚀 节点选择,no-resolve",
  "IP-CIDR,8.8.4.4/32,🚀 节点选择,no-resolve",
  "IP-CIDR6,2001:4860:4860::8888/128,🚀 节点选择,no-resolve",
  "IP-CIDR6,2001:4860:4860::8844/128,🚀 节点选择,no-resolve",
  "DOMAIN-SUFFIX,dns.google,🚀 节点选择",
  "IP-CIDR,1.1.1.1/32,🚀 节点选择,no-resolve",
  "IP-CIDR,1.0.0.1/32,🚀 节点选择,no-resolve",
  "IP-CIDR6,2606:4700:4700::1111/128,🚀 节点选择,no-resolve",
  "IP-CIDR6,2606:4700:4700::1001/128,🚀 节点选择,no-resolve",
  "DOMAIN-SUFFIX,cloudflare-dns.com,🚀 节点选择",
  "DOMAIN,one.one.one.one,🚀 节点选择",
  "IP-CIDR,223.5.5.5/32,🎯 全球直连,no-resolve",
  "IP-CIDR,223.6.6.6/32,🎯 全球直连,no-resolve",
  "IP-CIDR6,2400:3200::1/128,🎯 全球直连,no-resolve",
  "IP-CIDR6,2400:3200:baba::1/128,🎯 全球直连,no-resolve",
  "DOMAIN,dns.alidns.com,🎯 全球直连",
  "IP-CIDR,1.12.12.12/32,🎯 全球直连,no-resolve",
  "IP-CIDR,120.53.53.53/32,🎯 全球直连,no-resolve",
  "IP-CIDR,119.29.29.29/32,🎯 全球直连,no-resolve",
  "IP-CIDR,119.28.28.28/32,🎯 全球直连,no-resolve",
  "IP-CIDR6,2402:4e00::/128,🎯 全球直连,no-resolve",
  "IP-CIDR6,2402:4e00:1::/128,🎯 全球直连,no-resolve",
  "DOMAIN,doh.pub,🎯 全球直连",
  "DOMAIN,dns.pub,🎯 全球直连",
  "RULE-SET,局域网与私有域,🎯 全球直连",
  "IP-CIDR,0.0.0.0/8,🎯 全球直连,no-resolve",
  "IP-CIDR,10.0.0.0/8,🎯 全球直连,no-resolve",
  "IP-CIDR,100.64.0.0/10,🎯 全球直连,no-resolve",
  "IP-CIDR,127.0.0.0/8,🎯 全球直连,no-resolve",
  "IP-CIDR,169.254.0.0/16,🎯 全球直连,no-resolve",
  "IP-CIDR,172.16.0.0/12,🎯 全球直连,no-resolve",
  "IP-CIDR,192.168.0.0/16,🎯 全球直连,no-resolve",
  "IP-CIDR,224.0.0.0/4,🎯 全球直连,no-resolve",
  "IP-CIDR,255.255.255.255/32,🎯 全球直连,no-resolve",
  "IP-CIDR6,::1/128,🎯 全球直连,no-resolve",
  "IP-CIDR6,fc00::/7,🎯 全球直连,no-resolve",
  "IP-CIDR6,fe80::/10,🎯 全球直连,no-resolve",
  "IP-CIDR6,ff00::/8,🎯 全球直连,no-resolve",
  "RULE-SET,局域网IP段,🎯 全球直连,no-resolve",
  "AND,((NETWORK,UDP),(DST-PORT,123)),🎯 全球直连",
  "RULE-SET,NTP授时服务,🎯 全球直连",
  "DOMAIN-SUFFIX,voice.chatgpt.com,🤖 AI服务",
  "DOMAIN-SUFFIX,chatgpt.livekit.cloud,🤖 AI服务",
  "DOMAIN-SUFFIX,chatgpt.turn.livekit.cloud,🤖 AI服务",
  "AND,((DOMAIN-SUFFIX,production.livekit.cloud),(DOMAIN-KEYWORD,chatgpt.)),🤖 AI服务",
  "AND,((NETWORK,UDP),(DST-PORT,3478),(RULE-SET,AI语音IP段,no-resolve)),🤖 AI服务",
  "AND,((DOMAIN-SUFFIX,apple-dns.net),(DOMAIN-KEYWORD,mask)),REJECT",
  "DOMAIN-SUFFIX,mask.icloud.com,REJECT",
  "DOMAIN-SUFFIX,mask-h2.icloud.com,REJECT",
  "DOMAIN-SUFFIX,mask-api.icloud.com,REJECT",
  "DOMAIN-SUFFIX,mcdn.bilivideo.com,REJECT",
  "DOMAIN-SUFFIX,mcdn.bilivideo.cn,REJECT",
  "DOMAIN-SUFFIX,edge.mountaintoys.cn,REJECT",
  "DOMAIN-SUFFIX,szbdyd.com,REJECT",
  "RULE-SET,秋风去广告,🚫 广告拦截",
  "RULE-SET,全局广告规则,🚫 广告拦截",
  "PROCESS-NAME,qbittorrent.exe,🎯 全球直连",
  "PROCESS-NAME,aria2c.exe,🎯 全球直连",
  "PROCESS-NAME,Motrix.exe,🎯 全球直连",
  "PROCESS-NAME,baidunetdisk.exe,🎯 全球直连",
  "PROCESS-NAME,baidunetdiskhost.exe,🎯 全球直连",
  "PROCESS-NAME,Thunder.exe,🎯 全球直连",
  "PROCESS-NAME,wemeetapp.exe,🎯 全球直连",
  "PROCESS-NAME,ToDesk.exe,🎯 全球直连",
  "PROCESS-NAME,ToDesk_Service.exe,🎯 全球直连",
  "PROCESS-NAME,SunloginClient.exe,🎯 全球直连",
  "PROCESS-NAME,OrayRemoteService.exe,🎯 全球直连",
  "AND,((NETWORK,UDP),(PROCESS-NAME,Weixin.exe)),🎯 全球直连",
  "AND,((NETWORK,UDP),(PROCESS-NAME,WeChat.exe)),🎯 全球直连",
  "AND,((NETWORK,UDP),(PROCESS-NAME,QQ.exe)),🎯 全球直连",
  "AND,((NETWORK,UDP),(PROCESS-NAME,WXWork.exe)),🎯 全球直连",
  "AND,((NETWORK,UDP),(PROCESS-NAME,Discord.exe)),💬 即时通讯",
  "AND,((NETWORK,UDP),(PROCESS-NAME,Telegram.exe)),💬 即时通讯",
  "DOMAIN-KEYWORD,stun,REJECT-DROP",
  "DOMAIN-KEYWORD,coturn,REJECT-DROP",
  "DOMAIN-KEYWORD,webrtc,REJECT-DROP",
  "DOMAIN-KEYWORD,turnserver,REJECT-DROP",
  "DOMAIN-KEYWORD,turn-server,REJECT-DROP",
  "AND,((DOMAIN-KEYWORD,turn),(DOMAIN-REGEX,(^|\\.)turn-?[0-9]+\\.)),REJECT-DROP",
  "OR,((DST-PORT,3478),(DST-PORT,19302),(DST-PORT,5349),(DST-PORT,3479),(DST-PORT,5348),(DST-PORT,19303),(DST-PORT,19304),(DST-PORT,19305),(DST-PORT,19306),(DST-PORT,19307),(DST-PORT,19308),(DST-PORT,19309)),REJECT-DROP",
  "DOMAIN,captive.apple.com,🎯 全球直连",
  "DOMAIN-SUFFIX,msftconnecttest.com,🎯 全球直连",
  "DOMAIN-SUFFIX,msftncsi.com,🎯 全球直连",
  "RULE-SET,苹果智能AI,🤖 AI服务",
  "RULE-SET,AppleTV流媒体,📺 国外媒体",
  "RULE-SET,微软中国服务,🎯 全球直连",
  "RULE-SET,国内游戏平台,🎯 全球直连",
  "RULE-SET,游戏下载CDN,🎯 全球直连",
  "RULE-SET,苹果国内CDN,🎯 全球直连",
  "RULE-SET,BT下载Tracker,🎯 全球直连",
  "DOMAIN-SUFFIX,115cdn.net,🎯 全球直连",
  "DOMAIN-SUFFIX,115cdn.org,🎯 全球直连",
  "DOMAIN-SUFFIX,shanghaidisneyresort.com,🎯 全球直连",
  "DOMAIN-SUFFIX,cmpassport.com,🎯 全球直连",
  "DOMAIN-SUFFIX,id6.me,🎯 全球直连",
  "DOMAIN-SUFFIX,todesk.com,🎯 全球直连",
  "DOMAIN-SUFFIX,quickconnect.to,🎯 全球直连",
  "DOMAIN-SUFFIX,synology.me,🎯 全球直连",
  "DOMAIN-SUFFIX,ug.link,🎯 全球直连",
  "DOMAIN-SUFFIX,ugnas.com,🎯 全球直连",
  "AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((OR,((RULE-SET,中国大陆域名),(RULE-SET,中国大陆IP段,no-resolve)))))),REJECT",
  "DOMAIN,www.bing.com,🚀 节点选择",
  "DOMAIN-SUFFIX,copilot.microsoft.com,🤖 AI服务",
  "DOMAIN,steamcommunity.com,🚀 节点选择",
  "DOMAIN,services.googleapis.cn,🔍 谷歌服务",
  "DOMAIN-SUFFIX,googleapis.cn,🔍 谷歌服务",
  "DOMAIN-SUFFIX,gstatic.com,🔍 谷歌服务",
  "RULE-SET,AI国际域名,🤖 AI服务",
  "DOMAIN-SUFFIX,ai.com,🤖 AI服务",
  "DOMAIN-KEYWORD,openai,🤖 AI服务",
  "DOMAIN,bridge.claudeusercontent.com,🤖 AI服务",
  "DOMAIN,claude.site,🤖 AI服务",
  "DOMAIN-SUFFIX,generativelanguage.googleapis.com,🤖 AI服务",
  "DOMAIN-SUFFIX,geller-pa.googleapis.com,🤖 AI服务",
  "DOMAIN-SUFFIX,proactivebackend-pa.googleapis.com,🤖 AI服务",
  "DOMAIN,ai.google.dev,🤖 AI服务",
  "DOMAIN-SUFFIX,alkalimakersuite-pa.clients6.google.com,🤖 AI服务",
  "DOMAIN,jules.google.com,🤖 AI服务",
  "DOMAIN,antigravity-unleash.goog,🤖 AI服务",
  "DOMAIN,daily-cloudcode-pa.sandbox.googleapis.com,🤖 AI服务",
  "DOMAIN,gateway.ai.cloudflare.com,🤖 AI服务",
  "DOMAIN,api.jetbrains.ai,🤖 AI服务",
  "DOMAIN,openrouter.ai,🤖 AI服务",
  "DOMAIN,server.codeium.com,🤖 AI服务",
  "DOMAIN,server.self-serve.windsurf.com,🤖 AI服务",
  "DOMAIN,cloud.zed.dev,🤖 AI服务",
  "DOMAIN-SUFFIX,jetski-webchannel.googleapis.com,🤖 AI服务",
  "AND,((DOMAIN-SUFFIX,run.app),(DOMAIN-KEYWORD,antigravity-)),🤖 AI服务",
  "DOMAIN,autopush-cloudcode-pa.googleapis.com,🤖 AI服务",
  "DOMAIN,sandbox-cloudcode-pa.googleapis.com,🤖 AI服务",
  "DOMAIN-SUFFIX,antigravity.google,🤖 AI服务",
  "DOMAIN-SUFFIX,aicode.googleapis.com,🤖 AI服务",
  "DOMAIN,daily-cloudcode-pa.googleapis.com,🤖 AI服务",
  "DOMAIN,cloudcode-pa.googleapis.com,🤖 AI服务",
  "DOMAIN,antigravity-pa.googleapis.com,🤖 AI服务",
  "DOMAIN,antigravity.googleapis.com,🤖 AI服务",
  "IP-CIDR,160.79.104.0/21,🤖 AI服务,no-resolve",
  "IP-CIDR6,2607:6bc0::/32,🤖 AI服务,no-resolve",
  "RULE-SET,海外即时通讯,💬 即时通讯",
  "RULE-SET,海外社交媒体,📸 社交媒体",
  "RULE-SET,GitHub服务,🐱 GitHub",
  "RULE-SET,TikTok服务,🎵 TikTok",
  "RULE-SET,YouTube服务,▶️ YouTube",
  "DOMAIN-SUFFIX,disneyplus.com,📺 国外媒体",
  "DOMAIN-SUFFIX,hulu.com,📺 国外媒体",
  "DOMAIN-SUFFIX,huluim.com,📺 国外媒体",
  "DOMAIN-SUFFIX,fxnetworks.com,📺 国外媒体",
  "DOMAIN-SUFFIX,hbo.com,📺 国外媒体",
  "DOMAIN-SUFFIX,hbomax.com,📺 国外媒体",
  "DOMAIN-SUFFIX,max.com,📺 国外媒体",
  "DOMAIN-SUFFIX,primevideo.com,📺 国外媒体",
  "DOMAIN-SUFFIX,amazonvideo.com,📺 国外媒体",
  "DOMAIN-SUFFIX,spotify.com,📺 国外媒体",
  "DOMAIN-SUFFIX,netflix.com,📺 国外媒体",
  "DOMAIN-SUFFIX,netflix.net,📺 国外媒体",
  "DOMAIN-SUFFIX,nflxext.com,📺 国外媒体",
  "DOMAIN-SUFFIX,nflximg.com,📺 国外媒体",
  "DOMAIN-SUFFIX,nflximg.net,📺 国外媒体",
  "DOMAIN-SUFFIX,nflxso.net,📺 国外媒体",
  "DOMAIN-SUFFIX,nflxvideo.net,📺 国外媒体",
  "DOMAIN-SUFFIX,bahamut.com.tw,📺 国外媒体",
  "DOMAIN-SUFFIX,bahamut.akamaized.net,📺 国外媒体",
  "DOMAIN-SUFFIX,gamer.com.tw,📺 国外媒体",
  "DOMAIN,gamer-cds.cdn.hinet.net,📺 国外媒体",
  "DOMAIN,gamer2-cds.cdn.hinet.net,📺 国外媒体",
  "DOMAIN-SUFFIX,xn--ngstr-lra8j.com,🔍 谷歌服务",
  "RULE-SET,谷歌服务域名,🔍 谷歌服务",
  "DOMAIN-SUFFIX,speedtest.net,🏎️ 测速工具",
  "DOMAIN-SUFFIX,ooklaserver.net,🏎️ 测速工具",
  "DOMAIN,speed.cloudflare.com,🏎️ 测速工具",
  "DOMAIN-SUFFIX,fast.com,🏎️ 测速工具",
  "RULE-SET,网速测试服务,🏎️ 测速工具",
  "DOMAIN-SUFFIX,paypal.com,🚀 节点选择",
  "DOMAIN-SUFFIX,paypalobjects.com,🚀 节点选择",
  "DOMAIN-SUFFIX,stripe.com,🚀 节点选择",
  "DOMAIN-SUFFIX,stripe.network,🚀 节点选择",
  "DOMAIN-SUFFIX,wise.com,🚀 节点选择",
  "DOMAIN-SUFFIX,transferwise.com,🚀 节点选择",
  "DOMAIN-SUFFIX,arxiv.org,🚀 节点选择",
  "DOMAIN-SUFFIX,tailscale.com,🚀 节点选择",
  "DOMAIN-SUFFIX,ts.net,🚀 节点选择",
  "RULE-SET,常见代理域名,🚀 节点选择",
  "RULE-SET,苹果服务域名,🍎 苹果服务",
  "RULE-SET,中国大陆域名,🎯 全球直连",
  "RULE-SET,国际游戏平台,🎮 游戏平台",
  "RULE-SET,微软服务域名,🎯 全球直连",
  "DOMAIN-SUFFIX,ip.tool.lu,🎯 全球直连",
  "DOMAIN-SUFFIX,ippure.com,🚀 节点选择",
  "DOMAIN-SUFFIX,browserleaks.com,🚀 节点选择",
  "DOMAIN-SUFFIX,browserleaks.org,🚀 节点选择",
  "DOMAIN-SUFFIX,ipleak.net,🚀 节点选择",
  "DOMAIN-SUFFIX,ipleak.org,🚀 节点选择",
  "DOMAIN-SUFFIX,dnsleaktest.com,🚀 节点选择",
  "DOMAIN-SUFFIX,dnscheck.tools,🚀 节点选择",
  "DOMAIN-SUFFIX,whoer.net,🚀 节点选择",
  "DOMAIN-SUFFIX,ip8.com,🚀 节点选择",
  "DOMAIN-SUFFIX,scamalytics.com,🚀 节点选择",
  "DOMAIN-SUFFIX,ping0.cc,🚀 节点选择",
  "DOMAIN-SUFFIX,ipcheck.ing,🚀 节点选择",
  "DOMAIN-SUFFIX,ip.sb,🚀 节点选择",
  "DOMAIN-SUFFIX,ipinfo.io,🚀 节点选择",
  "DOMAIN-SUFFIX,ipapi.co,🚀 节点选择",
  "DOMAIN-SUFFIX,ip-api.com,🚀 节点选择",
  "DOMAIN-SUFFIX,ipdata.co,🚀 节点选择",
  "DOMAIN-SUFFIX,ipwhois.app,🚀 节点选择",
  "DOMAIN-SUFFIX,ifconfig.me,🚀 节点选择",
  "DOMAIN-SUFFIX,icanhazip.com,🚀 节点选择",
  "DOMAIN-SUFFIX,ipify.org,🚀 节点选择",
  "DOMAIN-SUFFIX,ident.me,🚀 节点选择",
  "DOMAIN,checkip.amazonaws.com,🚀 节点选择",
  "DOMAIN-SUFFIX,skk.moe,🚀 节点选择",
  "DOMAIN-SUFFIX,bgp.he.net,🚀 节点选择",
  "DOMAIN-SUFFIX,bgp.tools,🚀 节点选择",
  "DOMAIN-SUFFIX,ping.pe,🚀 节点选择",
  "RULE-SET,IP归属地检测,🚀 节点选择",
  "RULE-SET,微软国内CDN,🎯 全球直连",
  "RULE-SET,Sukka直连规则,🎯 全球直连",
  "RULE-SET,国外流媒体合集,📺 国外媒体",
  "RULE-SET,AI语音IP段,🤖 AI服务,no-resolve",
  "RULE-SET,TelegramIP段,💬 即时通讯,no-resolve",
  "RULE-SET,谷歌服务IP段,🔍 谷歌服务,no-resolve",
  "RULE-SET,中国大陆IP段,🎯 全球直连,no-resolve",
  "MATCH,🐟 漏网之鱼"
];

// 辅助深拷贝，避免扩展脚本多次复用时互相污染配置对象
function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// 入口函数：保留原订阅内的节点与代理集合，仅统一注入防泄露与分流体系
function main(config) {
  if (!config || typeof config !== "object") {
    config = {};
  }

  if (!Array.isArray(config.proxies)) {
    config.proxies = [];
  }

  // 若订阅以 proxy-providers 形式提供，确保开启 24 小时主动探活与统一健康检查参数
  if (config["proxy-providers"] && typeof config["proxy-providers"] === "object") {
    for (const key of Object.keys(config["proxy-providers"])) {
      const provider = config["proxy-providers"][key];
      if (!provider || typeof provider !== "object") {
        continue;
      }
      const hc = provider["health-check"];
      if (hc && hc.enable === false) {
        continue;
      }
      provider["health-check"] = Object.assign(
        {
          enable: true,
          url: "http://www.gstatic.com/generate_204",
          "expected-status": 204,
          interval: 600,
          timeout: 3000,
        },
        hc || {},
        {
          lazy: false,
        }
      );
    }
  }

  Object.assign(config, clone(BASE_SETTINGS));
  config.hosts = clone(HOSTS_CONFIG);
  config.tun = clone(TUN_CONFIG);
  config.sniffer = clone(SNIFFER_CONFIG);
  config.dns = clone(DNS_CONFIG);
  config["rule-providers"] = clone(RULE_PROVIDERS);
  config["proxy-groups"] = clone(PROXY_GROUPS);
  config.rules = clone(RULES);

  return config;
}

// 兼容 Node.js / GitHub Actions 自动化校验环境
if (typeof module !== "undefined" && module.exports) {
  module.exports = main;
}
