// Clash Verge Rev 全局 / 订阅扩展脚本（JavaScript 覆写模板）
// 使用场景：若希望直接导入原机场订阅链接（在客户端卡片保留原生流量条与到期时间），
//           可将本文件添加为 Clash Verge Rev 的「扩展脚本」，无需改动原订阅链接。
// 性能优化：提取公共常量与纯工厂函数按需直建对象，消除 ~70% 重复字面量与运行时 JSON.stringify/parse 深拷贝开销。
// 同步保证：本脚本与主配置 Windows-Clash-Verge.yaml 保持 100% 规则、DNS 与策略组一致，
//           且每次推送会由 GitHub Actions 自动校验深度等价与 mihomo -t 合法性。

const ICON_HOST = "https://raw.githubusercontent.com/lei-hesheng/Windows-Clash-Verge";
const ICON_MAIN = `${ICON_HOST}/ae73f84c756a7410824a0be7a637a18b41c9826e/icons`;
const ICON_PROXY = `${ICON_HOST}/b739607cfc3c232f4939ce82f8a09794884ad46e/icons/proxy-hd.png`;
const ICON_NONHK = `${ICON_HOST}/2b368591753bdadbdf8524d168b9890177cade36/icons/failover-nonhk-hd.png`;

const META_RULES = "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo";
const REPO_MRS = `${ICON_HOST}/main/mrs`;
const AWA_RULES = "https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-Clash.mrs";
const GEOX_BASE = "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest";

const DOH_CN_DIRECT = [
  "https://223.5.5.5/dns-query#DIRECT",
  "https://1.12.12.12/dns-query#DIRECT",
  "https://dns.alidns.com/dns-query#DIRECT",
  "https://doh.pub/dns-query#DIRECT"
];

const DOH_CN_POLICY = [
  "https://223.5.5.5/dns-query#DIRECT",
  "https://1.12.12.12/dns-query#DIRECT",
  "https://doh.pub/dns-query#DIRECT"
];

const DOH_PROXY_SELECT = [
  "https://8.8.8.8/dns-query#🚀 节点选择",
  "https://1.1.1.1/dns-query#🚀 节点选择"
];

const DOH_NONHK = [
  "https://8.8.8.8/dns-query#🌐 非港容灾",
  "https://1.1.1.1/dns-query#🌐 非港容灾"
];

const DOH_NONHK_STEADY = [
  "https://8.8.8.8/dns-query#🌐 非港稳态",
  "https://1.1.1.1/dns-query#🌐 非港稳态"
];

const FILTER_INFO_BASE = "❌|禁止|更新订阅|自动选择|美国组|到期|剩余|流量|官网|套餐|重置|网址|失联|维护|故障|通知|试用";
const FILTER_EXP = `(?i)${FILTER_INFO_BASE}|实验`;
const FILTER_1X = `${FILTER_EXP}|高倍|(?:^|[^0-9.])(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)\\s*(?:倍|x|×)|(?:^|[^a-z0-9])x\\s*(?:1\\.[5-9]|[2-9](?:\\.[0-9]+)?|10)(?:$|[^0-9.])`;

const REGION_SPECS = [
  ["🇭🇰 香港", "hk-hd.png", "🇭🇰|香港|Hong\\s?Kong|(^|[^a-zA-Z])HKT?([^a-zA-Z]|$)"],
  ["🇸🇬 新加坡", "sg-hd.png", "🇸🇬|新加坡|狮城|Singapore|(^|[^a-zA-Z])SG([^a-zA-Z]|$)"],
  ["🇯🇵 日本", "jp-hd.png", "🇯🇵|日本|Japan|(^|[^a-zA-Z])JP([^a-zA-Z]|$)"],
  ["🇹🇼 台湾", "tw-hd.png", "🇹🇼|台湾|台北|新北|Taiwan|(^|[^a-zA-Z])TW([^a-zA-Z]|$)"],
  ["🇺🇸 美国", "us-hd.png", "🇺🇸|美国|United\\s?States|(^|[^a-zA-Z])USA?([^a-zA-Z]|$)"]
];

const FILTER_OTHER = `(?i)${FILTER_INFO_BASE}|${REGION_SPECS[0][2]}|${REGION_SPECS[4][2]}|${REGION_SPECS[2][2]}|${REGION_SPECS[1][2]}|${REGION_SPECS[3][2]}`;

const COMMON_GROUP_PROXIES = [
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
];

const NONHK_GROUP_PROXIES = [
  "🌐 非港容灾",
  "🌐 非港稳态",
  "🇸🇬 新加坡节点",
  "🇯🇵 日本节点",
  "🇺🇸 美国节点",
  "🇹🇼 台湾节点",
  "🌍 其它节点",
  "📡 全部节点"
];

const AI_GROUP_PROXIES = [
  "🌐 非港稳态",
  "🌐 非港容灾",
  "🇸🇬 新加坡节点",
  "🇯🇵 日本节点",
  "🇺🇸 美国节点",
  "🇹🇼 台湾节点",
  "🌍 其它节点",
  "📡 全部节点"
];

const AUTO_ALL_CHILDREN = ["🇭🇰 香港自动", "🇺🇸 美国自动", "🇸🇬 新加坡自动", "🇹🇼 台湾自动", "🇯🇵 日本自动"];
const AUTO_STEADY_CHILDREN = ["🇭🇰 香港自动", "🇸🇬 新加坡自动", "🇯🇵 日本自动", "🇹🇼 台湾自动", "🇺🇸 美国自动"];
const AUTO_NONHK_CHILDREN = ["🇸🇬 新加坡自动", "🇯🇵 日本自动", "🇺🇸 美国自动", "🇹🇼 台湾自动"];

// 【模块 01~04】全局运行参数、协商缓存、持久化、Geo 低内存加载与内置 NTP 模板
function buildBaseSettings() {
  return {
    mode: "rule",
    "log-level": "warning",
    "allow-lan": false,
    ipv6: false,
    "tcp-concurrent": true,
    "unified-delay": true,
    "find-process-mode": "strict",
    "global-ua": "clash.meta",
    "etag-support": true,
    "keep-alive-idle": 120,
    "keep-alive-interval": 30,
    "disable-keep-alive": false,
    profile: {
      "store-selected": true,
      "store-fake-ip": true
    },
    "geo-auto-update": true,
    "geo-update-interval": 168,
    "geodata-loader": "memconservative",
    "geosite-matcher": "succinct",
    "geox-url": {
      "geo-ip": `${GEOX_BASE}/geoip.dat`,
      mmdb: `${GEOX_BASE}/geoip.metadb`,
      asn: `${GEOX_BASE}/GeoLite2-ASN.mmdb`,
      "geo-site": `${GEOX_BASE}/geosite.dat`
    },
    ntp: {
      enable: false,
      "write-to-system": false,
      server: "ntp.aliyun.com",
      port: 123,
      interval: 30,
      "dialer-proxy": "DIRECT"
    }
  };
}

// 【模块 05】静态 Hosts 固定与域名重写
function buildHosts() {
  return {
    "dns.alidns.com": ["223.5.5.5", "223.6.6.6"],
    "doh.pub": ["1.12.12.12", "120.53.53.53"],
    "dns.pub": ["1.12.12.12", "120.53.53.53"],
    "dns.google": ["8.8.8.8", "8.8.4.4"],
    "cloudflare-dns.com": ["1.1.1.1", "1.0.0.1"],
    "services.googleapis.cn": "services.googleapis.com"
  };
}

// 【模块 06】TUN 虚拟网卡设置
function buildTun() {
  return {
    enable: true,
    stack: "mixed",
    "auto-route": true,
    "strict-route": true,
    "auto-detect-interface": true,
    mtu: 1500,
    "disable-icmp-forwarding": false,
    "dns-hijack": ["any:53", "tcp://any:53"]
  };
}

// 【模块 07】流量域名嗅探（Sniffer）
function buildSniffer() {
  return {
    enable: true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    "override-destination": false,
    sniff: {
      HTTP: {
        ports: [80, "8080-8880"],
        "override-destination": true
      },
      TLS: {
        ports: [443, 8443]
      },
      QUIC: {
        ports: [443, 8443]
      }
    },
    "force-domain": ["+.netflix.com", "+.nflxvideo.net", "+.media.dssott.com"],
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
}

// 【模块 08】DNS 防泄露与分流解析引擎
function buildDns() {
  const policy = {};
  const addPolicy = (domains, value) => {
    for (let i = 0; i < domains.length; i += 1) {
      policy[domains[i]] = Array.isArray(value) ? value.slice() : value;
    }
  };

  addPolicy([
    "*.lan", "*.local", "*.localdomain", "*.home.arpa", "*.internal",
    "*.mshome.net", "host.docker.internal", "+.in-addr.arpa", "+.ip6.arpa"
  ], "system");

  addPolicy([
    "services.googleapis.cn", "+.googleapis.cn", "+.gstatic.com", "tv.apple.com",
    "guzzoni.apple.com", "+.smoot.apple.com", "+.siri.apple.com", "apple-relay.apple.com",
    "+.copilot.microsoft.com", "www.bing.com", "rule-set:AppleTV流媒体"
  ], DOH_PROXY_SELECT);

  addPolicy(["rule-set:苹果智能AI", "rule-set:AI国际域名"], DOH_NONHK_STEADY);
  addPolicy(["rule-set:TikTok服务"], DOH_NONHK);

  addPolicy([
    "rule-set:常见代理域名", "+.browserleaks.com", "+.browserleaks.org", "+.ipleak.net",
    "+.ipleak.org", "+.dnsleaktest.com", "+.dnscheck.tools", "+.whoer.net",
    "+.ippure.com", "+.ping0.cc", "+.ipcheck.ing", "+.ip.sb", "+.skk.moe",
    "+.speedtest.net", "+.ooklaserver.net", "speed.cloudflare.com", "+.fast.com"
  ], DOH_PROXY_SELECT);

  addPolicy([
    "captive.apple.com", "+.push.apple.com", "time-ios.apple.com", "+.3gppnetwork.org",
    "+.msftconnecttest.com", "+.msftncsi.com", "+.ip138.com",
    "+.ipip.net", "+.cip.cc", "+.ip.tool.lu", "+.steamcontent.com", "+.steamserver.net",
    "+.necdn.leihuo.netease.com", "res.cdn.office.net", "res-1.cdn.office.net",
    "res-2.cdn.office.net", "res-h3.public.cdn.office.net", "+.srv.nintendo.net",
    "+.115.com", "+.115cdn.net", "+.115cdn.org", "+.shanghaidisneyresort.com",
    "international-gfe.download.nvidia.com", "+.tbcache.com", "+.volccdn.com",
    "+.volces.com", "+.cmpassport.com", "+.id6.me", "+.oray.com", "+.sunlogin.net",
    "+.todesk.com", "+.quickconnect.to", "+.synology.me", "+.ug.link", "+.ugnas.com",
    "+.plex.direct", "+.cn", "+.xn--fiqs8s", "+.xn--fiqz9s",
    "rule-set:局域网与私有域", "rule-set:NTP授时服务", "rule-set:国内游戏平台",
    "rule-set:苹果国内CDN", "rule-set:微软中国服务", "rule-set:中国大陆域名"
  ], DOH_CN_POLICY);

  addPolicy(["rule-set:IP归属地检测", "rule-set:网速测试服务"], DOH_PROXY_SELECT);

  return {
    enable: true,
    listen: "127.0.0.1:1053",
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter-mode": "blacklist",
    ipv6: false,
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
    "proxy-server-nameserver": DOH_CN_DIRECT.slice(),
    "direct-nameserver": DOH_CN_DIRECT.slice(),
    "direct-nameserver-follow-policy": true,
    nameserver: [
      "https://8.8.8.8/dns-query#🚀 节点选择",
      "https://1.1.1.1/dns-query#🚀 节点选择",
      "https://dns.google/dns-query#🚀 节点选择",
      "https://cloudflare-dns.com/dns-query#🚀 节点选择"
    ],
    "fake-ip-filter": [
      "*.lan", "*.local", "*.localdomain", "*.home.arpa",
      "rule-set:局域网与私有域", "rule-set:NTP授时服务", "rule-set:BT下载Tracker",
      "captive.apple.com", "+.push.apple.com", "time-ios.apple.com",
      "mesu.apple.com", "swscan.apple.com", "swcdn.apple.com",
      "swdist.apple.com", "swdownload.apple.com", "swquery.apple.com",
      "+.3gppnetwork.org", "+.msftconnecttest.com", "+.msftncsi.com",
      "+.srv.nintendo.net", "+.cdn.nintendo.net", "+.stun.playstation.net",
      "xbox.*.microsoft.com", "+.xboxlive.com", "xnotify.xboxlive.com",
      "+.battlenet.com.cn", "+.wotgame.cn", "+.wggames.cn",
      "+.wsgames.cn", "+.wemeet.tencent.com", "localhost.ptlogin2.qq.com",
      "localhost.sec.qq.com", "+.wechatpay.cn", "+.wechatpay.com", "+.tenpay.com",
      "+.alipay.com", "+.alipayobjects.com", "+.95516.com",
      "+.cmbchina.com", "+.cmbimg.com", "+.cmpassport.com",
      "+.wosms.cn", "+.id6.me", "+.10086.cn", "+.10010.com", "+.189.cn",
      "+.oray.com", "+.sunlogin.net", "+.todesk.com", "+.quickconnect.cn",
      "+.quickconnect.to", "+.synology.me", "+.ug.link", "+.ugnas.com",
      "+.plex.direct", "+.sandai.net", "+.in-addr.arpa", "+.ip6.arpa",
      "time.windows.com", "time.*.com", "time.*.gov", "pool.ntp.org",
      "localhost.work.weixin.qq.com", "+.steamcontent.com", "+.steamserver.net",
      "*.mshome.net", "host.docker.internal"
    ],
    "nameserver-policy": policy
  };
}

// 【模块 09】36 项远程规则集定义（100% 二进制 .mrs）
function buildRuleProviders() {
  const providers = {};
  const specs = [
    ["IP归属地检测", "domain", "mrs", `${META_RULES}/geosite/category-ip-geo-detect.mrs`, "./ruleset/geosite_ip_geo_detect.mrs", 806400],
    ["HTTPDNS拦截", "domain", "mrs", `${REPO_MRS}/httpdns.mrs`, "./ruleset/zhouxingxing_httpdns.mrs", 201600],
    ["HTTPDNS拦截IP", "ipcidr", "mrs", `${REPO_MRS}/httpdns_ip.mrs`, "./ruleset/zhouxingxing_httpdns_ip.mrs", 979200],
    ["PCDN拦截", "domain", "mrs", `${REPO_MRS}/pcdn.mrs`, "./ruleset/zhouxingxing_pcdn.mrs", 316800],
    ["遥测丢弃", "domain", "mrs", `${REPO_MRS}/telemetry.mrs`, "./ruleset/zhouxingxing_telemetry.mrs", 921600],
    ["苹果国内CDN", "domain", "mrs", `${META_RULES}/geosite/apple-cn.mrs`, "./ruleset/geosite_apple_cn.mrs", 288000],
    ["Sukka直连规则", "domain", "mrs", `${REPO_MRS}/sukka_direct.mrs`, "./ruleset/zhouxingxing_sukka_direct.mrs", 259200],
    ["AI语音IP段", "ipcidr", "mrs", `${REPO_MRS}/ai_voice_ip.mrs`, "./ruleset/zhouxingxing_ai_voice_ip.mrs", 172800],
    ["局域网与私有域", "domain", "mrs", `${META_RULES}/geosite/private.mrs`, "./ruleset/geosite_private.mrs", 1209600],
    ["局域网IP段", "ipcidr", "mrs", `${META_RULES}/geoip/private.mrs`, "./ruleset/geoip_private.mrs", 1180800],
    ["NTP授时服务", "domain", "mrs", `${META_RULES}/geosite/category-ntp.mrs`, "./ruleset/geosite_ntp.mrs", 1123200],
    ["全局广告规则", "domain", "mrs", `${META_RULES}/geosite/category-ads-all.mrs`, "./ruleset/geosite_ads.mrs", 129600],
    ["秋风去广告", "domain", "mrs", AWA_RULES, "./ruleset/awavenue_ads.mrs", 86400],
    ["中国大陆域名", "domain", "mrs", `${META_RULES}/geosite/cn.mrs`, "./ruleset/geosite_cn.mrs", 374400],
    ["中国大陆IP段", "ipcidr", "mrs", `${META_RULES}/geoip/cn.mrs`, "./ruleset/geoip_cn.mrs", 403200],
    ["常见代理域名", "domain", "mrs", `${META_RULES}/geosite/gfw.mrs`, "./ruleset/geosite_gfw.mrs", 345600],
    ["微软中国服务", "domain", "mrs", `${META_RULES}/geosite/microsoft@cn.mrs`, "./ruleset/geosite_microsoft_cn.mrs", 777600],
    ["国内游戏平台", "domain", "mrs", `${META_RULES}/geosite/category-games@cn.mrs`, "./ruleset/geosite_games_cn.mrs", 662400],
    ["游戏下载CDN", "domain", "mrs", `${META_RULES}/geosite/category-game-platforms-download.mrs`, "./ruleset/geosite_game_download.mrs", 691200],
    ["BT下载Tracker", "domain", "mrs", `${META_RULES}/geosite/category-public-tracker.mrs`, "./ruleset/geosite_public_tracker.mrs", 1065600],
    ["AI国际域名", "domain", "mrs", `${META_RULES}/geosite/category-ai-!cn.mrs`, "./ruleset/geosite_ai.mrs", 230400],
    ["苹果智能AI", "domain", "mrs", `${META_RULES}/geosite/apple-intelligence.mrs`, "./ruleset/geosite_apple_intelligence.mrs", 950400],
    ["AppleTV流媒体", "domain", "mrs", `${META_RULES}/geosite/apple-tvplus.mrs`, "./ruleset/geosite_apple_tvplus.mrs", 1008000],
    ["海外即时通讯", "domain", "mrs", `${META_RULES}/geosite/category-communication.mrs`, "./ruleset/geosite_communication.mrs", 432000],
    ["海外社交媒体", "domain", "mrs", `${META_RULES}/geosite/category-social-media-!cn.mrs`, "./ruleset/geosite_social_media.mrs", 460800],
    ["GitHub服务", "domain", "mrs", `${META_RULES}/geosite/github.mrs`, "./ruleset/geosite_github.mrs", 489600],
    ["网速测试服务", "domain", "mrs", `${META_RULES}/geosite/category-speedtest.mrs`, "./ruleset/geosite_speedtest.mrs", 835200],
    ["YouTube服务", "domain", "mrs", `${META_RULES}/geosite/youtube.mrs`, "./ruleset/geosite_youtube.mrs", 518400],
    ["苹果服务域名", "domain", "mrs", `${META_RULES}/geosite/apple.mrs`, "./ruleset/geosite_apple.mrs", 720000],
    ["微软服务域名", "domain", "mrs", `${META_RULES}/geosite/microsoft.mrs`, "./ruleset/geosite_microsoft.mrs", 748800],
    ["谷歌服务域名", "domain", "mrs", `${META_RULES}/geosite/google.mrs`, "./ruleset/geosite_google.mrs", 576000],
    ["TikTok服务", "domain", "mrs", `${META_RULES}/geosite/tiktok.mrs`, "./ruleset/geosite_tiktok.mrs", 547200],
    ["国际游戏平台", "domain", "mrs", `${META_RULES}/geosite/category-games.mrs`, "./ruleset/geosite_games.mrs", 633600],
    ["国外流媒体合集", "domain", "mrs", `${META_RULES}/geosite/category-entertainment.mrs`, "./ruleset/geosite_entertainment.mrs", 604800],
    ["TelegramIP段", "ipcidr", "mrs", `${META_RULES}/geoip/telegram.mrs`, "./ruleset/geoip_telegram.mrs", 892800],
    ["谷歌服务IP段", "ipcidr", "mrs", `${META_RULES}/geoip/google.mrs`, "./ruleset/geoip_google.mrs", 864000]
  ];

  for (let i = 0; i < specs.length; i += 1) {
    const [name, behavior, format, url, path, interval] = specs[i];
    providers[name] = { type: "http", behavior, format, url, path, interval };
  }
  return providers;
}

// 【模块 11】策略组编排（24 个可见组 + 7 个隐藏容灾测速子组 + GLOBAL）
function buildProxyGroups() {
  const probeGroup = (name, type, icon, proxies, extra) => Object.assign({
    name,
    type,
    icon,
    url: "http://www.gstatic.com/generate_204",
    "expected-status": 204,
    interval: 600,
    timeout: 3000,
    "max-failed-times": 2,
    lazy: false,
    proxies: proxies.slice()
  }, extra);

  const selectGroup = (name, iconFile, proxies) => ({
    name,
    type: "select",
    icon: `${ICON_MAIN}/${iconFile}`,
    proxies: proxies.slice()
  });

  const directFirst = ["🎯 全球直连"].concat(COMMON_GROUP_PROXIES);
  const withDirectAfterSelect = COMMON_GROUP_PROXIES.slice(0, 5)
    .concat(["🎯 全球直连"])
    .concat(COMMON_GROUP_PROXIES.slice(5));

  const groups = [
    {
      name: "🚀 节点选择",
      type: "select",
      icon: ICON_PROXY,
      proxies: COMMON_GROUP_PROXIES.slice(0, 4)
        .concat(COMMON_GROUP_PROXIES.slice(5))
        .concat(["🎯 全球直连"])
    },
    probeGroup("🛡️ 自动容灾", "url-test", `${ICON_MAIN}/failover-hd.png`, AUTO_ALL_CHILDREN, { tolerance: 50 }),
    probeGroup("🛡️ 稳态容灾", "fallback", `${ICON_MAIN}/failover-hd.png`, AUTO_STEADY_CHILDREN, { hidden: true }),
    probeGroup("🌐 非港容灾", "url-test", ICON_NONHK, AUTO_NONHK_CHILDREN, { tolerance: 100 }),
    probeGroup("🌐 非港稳态", "fallback", ICON_NONHK, AUTO_NONHK_CHILDREN, { hidden: true }),
    selectGroup("🤖 AI服务", "ai-hd.png", AI_GROUP_PROXIES),
    selectGroup("💬 即时通讯", "im-hd.png", COMMON_GROUP_PROXIES),
    selectGroup("🔍 谷歌服务", "google-hd.png", COMMON_GROUP_PROXIES),
    selectGroup("▶️ YouTube", "youtube-hd.png", COMMON_GROUP_PROXIES),
    selectGroup("📸 社交媒体", "social-hd.png", COMMON_GROUP_PROXIES),
    selectGroup("🎵 TikTok", "tiktok-hd.png", NONHK_GROUP_PROXIES),
    selectGroup("🐱 GitHub", "github-hd.png", COMMON_GROUP_PROXIES),
    selectGroup("🐟 漏网之鱼", "final-hd.png", withDirectAfterSelect)
  ];

  for (let i = 0; i < REGION_SPECS.length; i += 1) {
    const [prefix, iconFile, regionFilter] = REGION_SPECS[i];
    const icon = `${ICON_MAIN}/${iconFile}`;
    const filter = `(?i)${regionFilter}`;
    const autoName = `${prefix}自动`;

    groups.push({
      name: `${prefix}节点`,
      type: "select",
      icon,
      proxies: [autoName],
      "include-all-proxies": true,
      "include-all-providers": true,
      "exclude-type": "Direct|Reject",
      filter,
      "exclude-filter": FILTER_EXP
    });

    groups.push({
      name: autoName,
      type: "url-test",
      hidden: true,
      icon,
      url: "http://www.gstatic.com/generate_204",
      "expected-status": 204,
      interval: 600,
      tolerance: 50,
      timeout: 3000,
      "max-failed-times": 2,
      lazy: false,
      "empty-fallback": "REJECT",
      "include-all-proxies": true,
      "include-all-providers": true,
      "exclude-type": "Direct|Reject",
      filter,
      "exclude-filter": FILTER_1X
    });
  }

  groups.push(
    selectGroup("📺 国外媒体", "foreign_media-hd.png", COMMON_GROUP_PROXIES),
    selectGroup("🍎 苹果服务", "apple-hd.png", directFirst),
    selectGroup("🎮 游戏平台", "game-hd.png", directFirst),
    selectGroup("🏎️ 测速工具", "speedtest-hd.png", withDirectAfterSelect),
    {
      name: "🌍 其它节点",
      type: "select",
      icon: `${ICON_MAIN}/global-hd.png`,
      "include-all-proxies": true,
      "include-all-providers": true,
      "exclude-type": "Direct|Reject",
      "exclude-filter": FILTER_OTHER
    },
    {
      name: "📡 全部节点",
      type: "select",
      icon: `${ICON_MAIN}/server-hd.png`,
      "include-all-proxies": true,
      "include-all-providers": true,
      "exclude-type": "Direct|Reject",
      "exclude-filter": `(?i)${FILTER_INFO_BASE}`
    },
    selectGroup("🚫 广告拦截", "advertising-hd.png", ["REJECT", "DIRECT"]),
    selectGroup("🎯 全球直连", "direct-hd.png", ["DIRECT"]),
    {
      name: "GLOBAL",
      type: "select",
      icon: `${ICON_MAIN}/global-hd.png`,
      "include-all-proxies": true,
      "include-all-providers": true,
      "exclude-type": "Direct|Reject",
      "exclude-filter": FILTER_EXP,
      proxies: COMMON_GROUP_PROXIES.concat(["🎯 全球直连", "DIRECT", "REJECT"])
    }
  );

  return groups;
}

// 【模块 12】8 阶段分流规则漏斗
function buildRules() {
  const rules = [];
  const push = (target, items, noResolve) => {
    const suffix = noResolve ? `,${target},no-resolve` : `,${target}`;
    for (let i = 0; i < items.length; i += 1) {
      rules.push(items[i] + suffix);
    }
  };

  push("🚀 节点选择", [
    "IP-CIDR,8.8.8.8/32",
    "IP-CIDR,8.8.4.4/32",
    "IP-CIDR6,2001:4860:4860::8888/128",
    "IP-CIDR6,2001:4860:4860::8844/128"
  ], true);
  rules.push("DOMAIN-SUFFIX,dns.google,🚀 节点选择");

  push("🚀 节点选择", [
    "IP-CIDR,1.1.1.1/32",
    "IP-CIDR,1.0.0.1/32",
    "IP-CIDR6,2606:4700:4700::1111/128",
    "IP-CIDR6,2606:4700:4700::1001/128"
  ], true);
  rules.push("DOMAIN-SUFFIX,cloudflare-dns.com,🚀 节点选择", "DOMAIN,one.one.one.one,🚀 节点选择");

  push("🎯 全球直连", [
    "IP-CIDR,223.5.5.5/32",
    "IP-CIDR,223.6.6.6/32",
    "IP-CIDR6,2400:3200::1/128",
    "IP-CIDR6,2400:3200:baba::1/128"
  ], true);
  rules.push("DOMAIN,dns.alidns.com,🎯 全球直连");

  push("🎯 全球直连", [
    "IP-CIDR,1.12.12.12/32",
    "IP-CIDR,120.53.53.53/32",
    "IP-CIDR,119.29.29.29/32",
    "IP-CIDR,119.28.28.28/32",
    "IP-CIDR6,2402:4e00::/128",
    "IP-CIDR6,2402:4e00:1::/128"
  ], true);
  rules.push("DOMAIN,doh.pub,🎯 全球直连", "DOMAIN,dns.pub,🎯 全球直连", "RULE-SET,局域网与私有域,🎯 全球直连");

  push("🎯 全球直连", [
    "IP-CIDR,0.0.0.0/8",
    "IP-CIDR,10.0.0.0/8",
    "IP-CIDR,100.64.0.0/10",
    "IP-CIDR,127.0.0.0/8",
    "IP-CIDR,169.254.0.0/16",
    "IP-CIDR,172.16.0.0/12",
    "IP-CIDR,192.168.0.0/16",
    "IP-CIDR,224.0.0.0/4",
    "IP-CIDR,255.255.255.255/32",
    "IP-CIDR6,::1/128",
    "IP-CIDR6,fc00::/7",
    "IP-CIDR6,fe80::/10",
    "IP-CIDR6,ff00::/8",
    "RULE-SET,局域网IP段"
  ], true);

  push("🎯 全球直连", [
    "AND,((NETWORK,UDP),(DST-PORT,123))",
    "RULE-SET,NTP授时服务"
  ]);

  push("🤖 AI服务", [
    "DOMAIN-SUFFIX,voice.chatgpt.com",
    "DOMAIN-SUFFIX,chatgpt.livekit.cloud",
    "DOMAIN-SUFFIX,chatgpt.turn.livekit.cloud",
    "AND,((DOMAIN-SUFFIX,production.livekit.cloud),(DOMAIN-KEYWORD,chatgpt.))",
    "AND,((NETWORK,UDP),(DST-PORT,3478),(RULE-SET,AI语音IP段,no-resolve))"
  ]);
  rules.push("AND,((NETWORK,UDP),(DST-PORT,3478-3479),(IP-CIDR,17.0.0.0/8,no-resolve)),🎯 全球直连");

  push("REJECT", [
    "AND,((DOMAIN-SUFFIX,apple-dns.net),(DOMAIN-KEYWORD,mask))",
    "DOMAIN-SUFFIX,mask.icloud.com",
    "DOMAIN-SUFFIX,mask-h2.icloud.com",
    "DOMAIN-SUFFIX,mask-api.icloud.com"
  ]);

  push("🚫 广告拦截", [
    "DOMAIN-SUFFIX,edge.mountaintoys.cn",
    "RULE-SET,秋风去广告",
    "RULE-SET,全局广告规则",
    "RULE-SET,HTTPDNS拦截"
  ]);
  rules.push("RULE-SET,HTTPDNS拦截IP,🚫 广告拦截,no-resolve");
  push("🚫 广告拦截", [
    "RULE-SET,PCDN拦截",
    "AND,((DOMAIN-SUFFIX,pull.yximgs.com),(OR,((DOMAIN-KEYWORD,-p2p-v2.pull.yximgs.com),(DOMAIN-KEYWORD,-p2p.pull.yximgs.com))))",
    "AND,((DOMAIN-SUFFIX,douyucdn.cn),(OR,((DOMAIN-WILDCARD,dyp2p-*.douyucdn.cn),(DOMAIN-WILDCARD,p2p-*.douyucdn.cn),(DOMAIN-WILDCARD,p2pchunk-*.douyucdn.cn),(DOMAIN-WILDCARD,p2plive-*.douyucdn.cn),(DOMAIN-WILDCARD,stun*.douyucdn.cn))))",
    "AND,((DOMAIN-SUFFIX,qq.com),(DOMAIN-WILDCARD,p2p*.qq.com))",
    "AND,((DOMAIN-SUFFIX,bilivideo.com),(DOMAIN-WILDCARD,upos-sz-302*.bilivideo.com))"
  ]);

  push("REJECT-DROP", [
    "RULE-SET,遥测丢弃",
    "AND,((DOMAIN-SUFFIX,grammarly.io),(DOMAIN-WILDCARD,f-log*.grammarly.io))"
  ]);

  push("🎯 全球直连", [
    "PROCESS-NAME,qbittorrent.exe",
    "PROCESS-NAME,aria2c.exe",
    "PROCESS-NAME,Motrix.exe",
    "PROCESS-NAME,baidunetdisk.exe",
    "PROCESS-NAME,baidunetdiskhost.exe",
    "PROCESS-NAME,Thunder.exe",
    "PROCESS-NAME,wemeetapp.exe",
    "PROCESS-NAME,ToDesk.exe",
    "PROCESS-NAME,ToDesk_Service.exe",
    "PROCESS-NAME,SunloginClient.exe",
    "PROCESS-NAME,OrayRemoteService.exe",
    "AND,((NETWORK,UDP),(PROCESS-NAME,Weixin.exe))",
    "AND,((NETWORK,UDP),(PROCESS-NAME,WeChat.exe))",
    "AND,((NETWORK,UDP),(PROCESS-NAME,QQ.exe))",
    "AND,((NETWORK,UDP),(PROCESS-NAME,WXWork.exe))"
  ]);

  push("💬 即时通讯", [
    "AND,((NETWORK,UDP),(PROCESS-NAME,Discord.exe))",
    "AND,((NETWORK,UDP),(PROCESS-NAME,Telegram.exe))"
  ]);

  push("REJECT-DROP", [
    "DOMAIN-KEYWORD,stun",
    "DOMAIN-KEYWORD,coturn",
    "DOMAIN-KEYWORD,webrtc",
    "DOMAIN-KEYWORD,turnserver",
    "DOMAIN-KEYWORD,turn-server",
    "AND,((DOMAIN-KEYWORD,turn),(DOMAIN-REGEX,(^|\\.)turn-?[0-9]+\\.))",
    "DST-PORT,853/3478-3479/5348-5349/19302-19309"
  ]);

  push("🎯 全球直连", [
    "DOMAIN,captive.apple.com",
    "DOMAIN-SUFFIX,push.apple.com",
    "DOMAIN,time-ios.apple.com",
    "DOMAIN-SUFFIX,3gppnetwork.org",
    "DOMAIN-SUFFIX,msftconnecttest.com",
    "DOMAIN-SUFFIX,msftncsi.com"
  ]);
  rules.push("RULE-SET,苹果智能AI,🤖 AI服务", "RULE-SET,AppleTV流媒体,📺 国外媒体");

  push("🎯 全球直连", [
    "RULE-SET,微软中国服务",
    "RULE-SET,国内游戏平台",
    "RULE-SET,游戏下载CDN",
    "RULE-SET,苹果国内CDN",
    "RULE-SET,BT下载Tracker",
    "DOMAIN-SUFFIX,115cdn.net",
    "DOMAIN-SUFFIX,115cdn.org",
    "DOMAIN-SUFFIX,shanghaidisneyresort.com",
    "DOMAIN-SUFFIX,cmpassport.com",
    "DOMAIN-SUFFIX,id6.me",
    "DOMAIN-SUFFIX,todesk.com",
    "DOMAIN-SUFFIX,quickconnect.to",
    "DOMAIN-SUFFIX,synology.me",
    "DOMAIN-SUFFIX,ug.link",
    "DOMAIN-SUFFIX,ugnas.com",
    "DOMAIN,international-gfe.download.nvidia.com"
  ]);

  rules.push(
    "AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((OR,((RULE-SET,中国大陆域名),(RULE-SET,中国大陆IP段,no-resolve)))))),REJECT",
    "DOMAIN,www.bing.com,🚀 节点选择",
    "DOMAIN-SUFFIX,copilot.microsoft.com,🤖 AI服务",
    "DOMAIN,steamcommunity.com,🚀 节点选择"
  );

  push("🔍 谷歌服务", [
    "DOMAIN,services.googleapis.cn",
    "DOMAIN-SUFFIX,googleapis.cn",
    "DOMAIN-SUFFIX,gstatic.com"
  ]);

  push("🤖 AI服务", [
    "RULE-SET,AI国际域名",
    "DOMAIN-SUFFIX,ai.com",
    "DOMAIN-KEYWORD,openai",
    "DOMAIN,daily-cloudcode-pa.sandbox.googleapis.com",
    "DOMAIN,cloud.zed.dev",
    "DOMAIN-SUFFIX,jetski-webchannel.googleapis.com",
    "AND,((DOMAIN-SUFFIX,run.app),(DOMAIN-KEYWORD,antigravity-))",
    "DOMAIN,autopush-cloudcode-pa.googleapis.com",
    "DOMAIN,sandbox-cloudcode-pa.googleapis.com"
  ]);

  push("🤖 AI服务", ["IP-CIDR,160.79.104.0/21", "IP-CIDR6,2607:6bc0::/32"], true);

  rules.push(
    "RULE-SET,海外即时通讯,💬 即时通讯",
    "RULE-SET,海外社交媒体,📸 社交媒体",
    "RULE-SET,GitHub服务,🐱 GitHub",
    "RULE-SET,TikTok服务,🎵 TikTok",
    "RULE-SET,YouTube服务,▶️ YouTube"
  );

  push("📺 国外媒体", [
    "DOMAIN-SUFFIX,disneyplus.com",
    "DOMAIN-SUFFIX,hulu.com",
    "DOMAIN-SUFFIX,huluim.com",
    "DOMAIN-SUFFIX,fxnetworks.com",
    "DOMAIN-SUFFIX,hbo.com",
    "DOMAIN-SUFFIX,hbomax.com",
    "DOMAIN-SUFFIX,max.com",
    "DOMAIN-SUFFIX,primevideo.com",
    "DOMAIN-SUFFIX,amazonvideo.com",
    "DOMAIN-SUFFIX,spotify.com",
    "DOMAIN-SUFFIX,netflix.com",
    "DOMAIN-SUFFIX,netflix.net",
    "DOMAIN-SUFFIX,nflxext.com",
    "DOMAIN-SUFFIX,nflximg.com",
    "DOMAIN-SUFFIX,nflximg.net",
    "DOMAIN-SUFFIX,nflxso.net",
    "DOMAIN-SUFFIX,nflxvideo.net",
    "DOMAIN-SUFFIX,bahamut.com.tw",
    "DOMAIN-SUFFIX,bahamut.akamaized.net",
    "DOMAIN-SUFFIX,gamer.com.tw",
    "DOMAIN,gamer-cds.cdn.hinet.net",
    "DOMAIN,gamer2-cds.cdn.hinet.net"
  ]);

  push("🔍 谷歌服务", ["DOMAIN-SUFFIX,xn--ngstr-lra8j.com", "RULE-SET,谷歌服务域名"]);
  rules.push("RULE-SET,网速测试服务,🏎️ 测速工具");

  push("🚀 节点选择", [
    "DOMAIN-SUFFIX,paypal.com",
    "DOMAIN-SUFFIX,paypalobjects.com",
    "DOMAIN-SUFFIX,stripe.com",
    "DOMAIN-SUFFIX,stripe.network",
    "DOMAIN-SUFFIX,wise.com",
    "DOMAIN-SUFFIX,transferwise.com",
    "DOMAIN-SUFFIX,arxiv.org",
    "DOMAIN-SUFFIX,tailscale.com",
    "DOMAIN-SUFFIX,ts.net",
    "RULE-SET,常见代理域名"
  ]);

  rules.push(
    "RULE-SET,苹果服务域名,🍎 苹果服务",
    "RULE-SET,中国大陆域名,🎯 全球直连",
    "RULE-SET,国际游戏平台,🎮 游戏平台",
    "RULE-SET,微软服务域名,🎯 全球直连"
  );

  push("🚀 节点选择", [
    "DOMAIN-SUFFIX,ipleak.org",
    "DOMAIN-SUFFIX,skk.moe",
    "DOMAIN-SUFFIX,ping.pe",
    "RULE-SET,IP归属地检测"
  ]);

  rules.push(
    "RULE-SET,Sukka直连规则,🎯 全球直连",
    "OR,((DOMAIN-KEYWORD,cnki.net),(DOMAIN-KEYWORD,deepdyve),(DOMAIN-KEYWORD,els-cdn),(DOMAIN-KEYWORD,elsevier),(DOMAIN-KEYWORD,pkulaw),(DOMAIN-KEYWORD,readcube),(DOMAIN-KEYWORD,sciencedirect),(DOMAIN-KEYWORD,wanfangdata),(DOMAIN-KEYWORD,westlawchina)),🎯 全球直连",
    "RULE-SET,国外流媒体合集,📺 国外媒体",
    "RULE-SET,TelegramIP段,💬 即时通讯,no-resolve",
    "RULE-SET,谷歌服务IP段,🔍 谷歌服务,no-resolve",
    "RULE-SET,中国大陆IP段,🎯 全球直连,no-resolve",
    "RULE-SET,AI语音IP段,🤖 AI服务,no-resolve",
    "MATCH,🐟 漏网之鱼"
  );

  return rules;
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
          "max-failed-times": 2
        },
        hc || {},
        {
          lazy: false
        }
      );
    }
  }

  Object.assign(config, buildBaseSettings());
  config.hosts = buildHosts();
  config.tun = buildTun();
  config.sniffer = buildSniffer();
  config.dns = buildDns();
  config["rule-providers"] = buildRuleProviders();
  config["proxy-groups"] = buildProxyGroups();
  config.rules = buildRules();

  return config;
}

// 兼容 Node.js / GitHub Actions 自动化校验环境
if (typeof module !== "undefined" && module.exports) {
  module.exports = main;
}
