import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const serverDirectory = fileURLToPath(new URL('../server/', import.meta.url))
const ignored = new Set(['node_modules', 'dist', 'coverage', '.git'])
let checked = 0
let failed = false

function checkDirectory(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)

    if (entry.isDirectory() && !ignored.has(entry.name)) {
      checkDirectory(path)
    } else if (entry.isFile() && /\.(?:js|mjs|cjs)$/.test(entry.name)) {
      checked += 1
      const result = spawnSync(process.execPath, ['--check', path], {
        stdio: 'inherit',
      })

      if (result.error) console.error(result.error.message)
      if (result.status !== 0) failed = true
    }
  }
}

checkDirectory(serverDirectory)
console.log(`Checked JavaScript syntax in ${checked} backend file(s).`)
if (failed) process.exitCode = 1
