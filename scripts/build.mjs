import { spawnSync } from 'node:child_process'
import path from 'node:path'

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    env: process.env,
    stdio: 'inherit',
  })
  if (result.error) {
    throw result.error
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

// Windows 上 node_modules/.bin 只有 .cmd 包装脚本，直接执行会 ENOENT/EINVAL，
// 因此统一用当前 node 执行依赖包内的 JS 入口，跨平台一致。
function runLocal(relativeEntry, args) {
  run(process.execPath, [path.resolve(process.cwd(), relativeEntry), ...args])
}

if (process.env['LINGGUANG_DATABASE_SCHEMA_VALIDATED'] !== '1') {
  run(process.execPath, ['scripts/db-check.mjs'])
}

runLocal('node_modules/typescript/bin/tsc', ['-b'])
runLocal('node_modules/vite/bin/vite.js', ['build'])
