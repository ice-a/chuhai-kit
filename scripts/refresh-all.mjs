#!/usr/bin/env node
/**
 * 统一刷新 eSIM / 接码 / VPS 三个站点的数据：
 *   1. eSIM 全网汇总：链接核查 → data/esim/esims.json + data/esim/refresh-report.json
 *   2. 接码雷达：链接核查 + 实时价格 → data/sms/link-status.json + data/sms/live-prices.json，并同步到 public/data
 *   3. 便宜 VPS 全网汇总：链接核查 → data/vps/link-status.json
 *
 * 单个任务失败不会中断其他任务；全部失败时以非零退出码结束。
 */
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const TASKS = [
  { key: 'esim', label: 'eSIM 全网汇总', steps: ['scripts/refresh-esim.mjs'] },
  { key: 'sms', label: '接码雷达', steps: ['scripts/refresh-sms.mjs', 'scripts/sync-data.mjs'] },
  { key: 'vps', label: '便宜 VPS 全网汇总', steps: ['scripts/refresh-vps.mjs'] },
]

function runStep(script) {
  const result = spawnSync(process.execPath, [resolve(ROOT, script)], {
    cwd: ROOT,
    stdio: 'inherit',
    env: process.env,
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(`node ${script} exited with code ${result.status}`)
  }
}

const results = []
for (const task of TASKS) {
  const started = Date.now()
  console.log(`\n━━━ [${task.key}] ${task.label} ━━━`)
  let ok = true
  let error = ''
  try {
    for (const script of task.steps) runStep(script)
  } catch (err) {
    ok = false
    error = err?.message || String(err)
    console.error(`✗ [${task.key}] ${error}`)
  }
  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  console.log(`${ok ? '✓' : '✗'} [${task.key}] ${ok ? '完成' : '失败'}（${seconds}s）`)
  results.push({ ...task, ok, error, seconds })
}

try {
  runStep('scripts/sync-data.mjs')
} catch (err) {
  console.error(`✗ [sync-data] ${err?.message || String(err)}`)
}

console.log('\n━━━ 刷新汇总 ━━━')
for (const r of results) {
  console.log(`  ${r.ok ? '✓' : '✗'} ${r.label.padEnd(14)} ${r.ok ? `${r.seconds}s` : r.error}`)
}

const failed = results.filter((r) => !r.ok)
if (failed.length === results.length) {
  console.error('\n✗ 所有刷新任务均失败')
  process.exit(1)
}
if (failed.length) {
  const message = `${failed.length} 个刷新任务失败：${failed.map((f) => f.label).join('、')}`
  if (process.env.GITHUB_ACTIONS) console.log(`::warning::${message}`)
  console.warn(`\n! ${message}；其余数据已更新，站点仍会用最新可用数据构建部署`)
}
