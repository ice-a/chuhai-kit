#!/usr/bin/env node
/**
 * 统一校验三个站点的数据文件。
 */
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const CHECKS = [
  { key: 'esim', label: 'eSIM 全网汇总', args: ['scripts/refresh-esim.mjs', '--validate-only'] },
  { key: 'sms', label: '接码雷达', args: ['scripts/refresh-sms.mjs', '--validate-only'] },
  { key: 'vps', label: '便宜 VPS 全网汇总', args: ['scripts/refresh-vps.mjs', '--validate-only'] },
  { key: 'cards', label: '港卡 / 国际卡汇总', args: ['scripts/validate-cards.mjs'] },
]

let failed = 0
for (const check of CHECKS) {
  console.log(`\n━━━ [${check.key}] ${check.label} ━━━`)
  const args = check.args.map((arg) => (arg.startsWith('scripts/') ? resolve(ROOT, arg) : arg))
  const result = spawnSync(process.execPath, args, {
    cwd: ROOT,
    stdio: 'inherit',
  })
  if (result.status !== 0) failed++
}

if (failed) {
  console.error(`\n✗ ${failed} 个数据校验失败`)
  process.exit(1)
}
console.log('\n✓ 全部数据校验通过')
