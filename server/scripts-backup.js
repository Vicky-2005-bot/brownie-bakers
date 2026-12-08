// Usage: npm run backup  -> writes a consistent copy of the database to DATA_DIR/backups/
import fs from 'node:fs'
import path from 'node:path'
import { loadConfig } from './config.js'
import { openDb } from './db.js'

process.removeAllListeners('warning')
const cfg = loadConfig()
const dir = path.join(cfg.dataDir, 'backups')
fs.mkdirSync(dir, { recursive: true })
const file = path.join(dir, `app-${new Date().toISOString().replace(/[:.]/g, '-')}.db`)
const db = openDb(cfg)
db.prepare('VACUUM INTO ?').run(file)
db.close()
console.log(`Backup written: ${file}\nAlso copy ${path.join(cfg.dataDir, 'uploads')} to keep product photos.`)
