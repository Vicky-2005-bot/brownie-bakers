// Usage: npm run admin -- owner@example.com  (prompts for a password)
import readline from 'node:readline'
import { loadConfig } from './config.js'
import { openDb } from './db.js'
import { upsertAdminPassword } from './auth.js'

process.removeAllListeners('warning')
const email = process.argv[2]
if (!email || !email.includes('@')) {
  console.error('Usage: npm run admin -- owner@example.com')
  process.exit(1)
}
const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
rl.question('New password (10+ characters): ', (password) => {
  rl.close()
  if (password.length < 10) {
    console.error('Password must be at least 10 characters.')
    process.exit(1)
  }
  const db = openDb(loadConfig())
  console.log(`Admin ${upsertAdminPassword(db, { email, password })}: ${email}`)
  db.close()
})
