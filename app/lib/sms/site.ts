import type { Capability, Category, LinkState, PlatformStatus } from '~/lib/types/sms'

export const SITE = {
  name: '接码雷达',
  title: '接码平台汇总',
  tagline: '国外付费 · 国内平台 · 免费公开 / 长租 / 开发',
  intro:
    '价格核查于 {date}，全部为动态价（随国家 / 服务 / 库存变），以结算页为准。接码号多为回收号，只适合测试与临时注册，别绑重要账号。',
  nav: [
    { label: '概览', href: '#top' },
    { label: '今日行情', href: '#live' },
    { label: '平台库', href: '#catalog' },
    { label: '风险须知', href: '#risk' },
  ],
} as const

export const CATEGORY_META: Record<
  Category,
  { label: string; short: string; description: string }
> = {
  foreign: {
    label: '国外付费',
    short: '国外付费',
    description: '按条计费的一次性接码与长租平台，支持多国号码',
  },
  domestic: {
    label: '国内平台',
    short: '国内平台',
    description: '国内接码平台与短信发送服务商，人民币小额充值为主',
  },
  free: {
    label: '免费 / 长租 / 开发',
    short: '免费·长租·开发',
    description: '免费公开收件箱、虚拟号 App、开发者 CPaaS、营销与网关',
  },
}

export const CAP_META: Record<Capability, { label: string; description: string }> = {
  alipay: { label: '支付宝', description: '支持支付宝付款' },
  rent: { label: '可长租', description: '支持按天 / 周 / 月长租号码' },
  api: { label: '有API', description: '提供 API 或开发者接入' },
}

export const STATUS_META: Record<PlatformStatus, { label: string }> = {
  active: { label: '正常' },
  warning: { label: '风险提示' },
  discontinued: { label: '已停运' },
}

export const LINK_STATE_META: Record<LinkState, { label: string; tone: 'ok' | 'warn' | 'danger' | 'muted' }> = {
  ok: { label: '链接正常', tone: 'ok' },
  restricted: { label: '访问受限', tone: 'warn' },
  dead: { label: '链接失效', tone: 'danger' },
  error: { label: '无法访问', tone: 'danger' },
  skipped: { label: '未检测', tone: 'muted' },
}

export interface Guide {
  key: string
  icon: 'globe' | 'flag' | 'gift' | 'shield'
  tone: 'info' | 'warn' | 'accent' | 'danger'
  title: string
  text: string
}

export const GUIDES: Guide[] = [
  {
    key: 'foreign',
    icon: 'globe',
    tone: 'info',
    title: '国外一次性',
    text: '透明选 5SIM（看送达率），支付宝选 Tiger SMS / SMS-Man / OnlineSim；美国非 VoIP 选 TextVerified / SMSPool，贵但稳些。',
  },
  {
    key: 'domestic',
    icon: 'flag',
    tone: 'warn',
    title: '国内号',
    text: '按条 ¥0.1–1.5 为主，椰子 / 四方 / D1 便宜，E码云大厂应用稳；只小额充值，平台随时可能停运。',
  },
  {
    key: 'free',
    icon: 'gift',
    tone: 'accent',
    title: '免费公开',
    text: 'SMS24 国家最多、FreePhoneNum 北美号多；短信全网可见，绝不能绑银行 / 邮箱 / 重要账号。',
  },
  {
    key: 'retired',
    icon: 'shield',
    tone: 'danger',
    title: '已停运别充值',
    text: 'SMS-Activate、DaisySMS、SMSHUB 都关了，自称这些名字的现行站多为仿冒诈骗。',
  },
]

export const RISK_NOTES: string[] = [
  '回收号可能已被注册过、被平台标记，注册成功也可能被封或被原号主找回；重要账号另绑自己可控的邮箱 / 验证器。',
  '「收不到码退款」多退站内余额，非原路退回。',
  '国内接码处于监管打击范围，平台随时停运、余额难提现，只小额用多少充多少；搜索前排 .garden / .surf 价格页是 SEO 仿站。',
  '免费公开号的密码重置码也全网可见，绝不能用于银行、邮箱或任何重要账号。',
  '开发者 CPaaS（Twilio 等）是测自己短信流程的，号码过不了第三方验证。',
]

export const PRINCIPLES: string[] = ['只小额充值', '不绑重要账号', '仅用于测试与临时注册']
