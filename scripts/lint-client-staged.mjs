import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const clientDirectory = fileURLToPath(new URL('../client/', import.meta.url))
const eslint = fileURLToPath(
  new URL('../client/node_modules/eslint/bin/eslint.js', import.meta.url),
)
const files = process.argv.slice(2)

if (files.length) {
  const result = spawnSync(process.execPath, [eslint, '--', ...files], {
    cwd: clientDirectory,
    stdio: 'inherit',
  })

  if (result.error) console.error(result.error.message)
  process.exitCode = result.status ?? 1
}
