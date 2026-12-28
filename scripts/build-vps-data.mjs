// 从旧版单文件 vps-summary.html 提取 DATA 数组，生成 data/deals.json。
// 用法：pnpm data（改了旧文件后重跑即可）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const html = fs.readFileSync(path.join(root, 'legacy', 'vps-summary.html'), 'utf8')

const dataLine = html.split('\n').find((l) => l.trimStart().startsWith('const DATA='))
if (!dataLine) throw new Error('vps-summary.html 里没找到 DATA 数组')

// DATA 是本地文件里手写的数组，eval 是安全的
const raw = eval(dataLine.trim().replace(/^const DATA=/, ''))

const STATUS_MAP = [
  { marker: '❌停运', status: 'dead', label: '已停运' },
  { marker: '⚠️停运', status: 'dead', label: '已停运' },
  { marker: '⚠️避开', status: 'warn', label: '避开' },
  { marker: '⚠️缺货', status: 'warn', label: '缺货' },
  { marker: '⚠️谨慎', status: 'warn', label: '谨慎' },
]

const deals = raw.map(([name, category, caps, tagline, plans, notes, url]) => {
  let cleanName = name
  let status = null
  let statusLabel = null
  for (const s of STATUS_MAP) {
    if (cleanName.includes(s.marker)) {
      cleanName = cleanName.replace(s.marker, '').trim()
      status = s.status
      statusLabel = s.label
      break
    }
  }
  return {
    name: cleanName,
    category,
    caps: caps ? [...caps] : [],
    tagline,
    plans,
    notes,
    url,
    status,
    statusLabel,
  }
})

const knownCats = new Set(['cheap', 'asia', 'cloud'])
const knownCaps = new Set(['a', 'f', 'h'])
for (const d of deals) {
  if (!knownCats.has(d.category)) throw new Error(`未知分类：${d.name} -> ${d.category}`)
  for (const c of d.caps) if (!knownCaps.has(c)) throw new Error(`未知能力标签：${d.name} -> ${c}`)
}

const out = {
  updatedAt: '2026-12-28',
  intro: {
    lead: '分 国际超便宜 · 亚洲优化线路 · 大厂云/国内轻量 三类。',
    note: '促销/库存/续费以下单结算页为准；国内活动多截止 12-30/31。',
  },
  categories: {
    cheap: { label: '国际超便宜', short: '超便宜', icon: '💸' },
    asia: { label: '亚洲优化线路', short: '优化线路', icon: '🚀' },
    cloud: { label: '大厂/国内云', short: '大厂/国内', icon: '☁️' },
  },
  caps: { a: '支付宝', f: '有免费', h: '香港机房' },
  highlights: [
    { icon: '💸', title: '年付小鸡', text: 'RackNerd $21.99/年、CloudCone $28/年起，支付宝、同价续费；但普通线路、基本不退款。' },
    { icon: '🚀', title: '香港低延迟', text: 'VMISS BGP C$5/月（蹲补货）、ZoroCloud 三网直连 ¥29.9/月、真 CN2 ¥49/月起（带宽小）。' },
    { icon: '🆓', title: '真免费', text: 'Oracle Always Free 现为 ARM 2核12G+200GB+10TB，配置最强；代价是绑国际卡、抢容量。你之前注册被拒是旧账户问题。' },
    { icon: '🇨🇳', title: '国内首年', text: '华为36元、阿里/腾讯38元秒杀、UCloud香港83元/年；全是新客价，续费跳回数百元，看续费别看首年。' },
  ],
  pitfalls: [
    '年付小鸡普遍不退款，先月付最低档测自家网络晚高峰再囤',
    '线路看产品线不看品牌城市，4837≠9929≠CN2 GIA',
    '首年价、优惠码、续费同价是三件事，结算页分别确认',
    '欧洲机房便宜但大陆延迟高',
    '内地机房建站须 ICP 备案（时长≥3个月），香港/海外免备案',
    'Aeza 已被制裁列名、PacificRack 已停运，都别付款',
  ],
  deals,
}

fs.mkdirSync(path.join(root, 'data', 'vps'), { recursive: true })
fs.writeFileSync(path.join(root, 'data', 'vps', 'deals.json'), JSON.stringify(out, null, 2) + '\n')
console.log(`已生成 data/vps/deals.json：${deals.length} 家商家`)
