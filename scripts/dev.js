// Runs the API (with auto-restart) and the Vite dev server together. Works on Windows, macOS and Linux.
import { spawn } from 'node:child_process'

// Only npx.cmd needs a shell on Windows; node runs directly so a path with spaces ("C:\Program Files") isn't split.
const run = (cmd, args, shell = false) => spawn(cmd, args, { stdio: 'inherit', shell })
// --watch follows the server's imported files. (--watch-path=server restart-loops on Node 24 for Windows.)
const api = run(process.execPath, ['--watch', '--env-file-if-exists=.env', 'server/index.js'])
const web = run(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite'], process.platform === 'win32')
const stop = () => { api.kill(); web.kill(); process.exit(0) }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
api.on('exit', (c) => c && console.error(`API exited with code ${c}`))
