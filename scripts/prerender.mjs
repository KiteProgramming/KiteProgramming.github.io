// Puts the finished text of the page into dist/index.html. Runs after `vite build`.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { build } from 'vite'

const out = 'dist-ssr'
await build({ build: { ssr: 'src/server.tsx', outDir: out, copyPublicDir: false }, logLevel: 'warn' })
const { render } = await import(`../${out}/server.js`)
const page = await readFile('dist/index.html', 'utf8')
const empty = '<div id="root"></div>'
if (!page.includes(empty)) throw new Error('dist/index.html has no empty root to fill')
await writeFile('dist/index.html', page.replace(empty, () => `<div id="root">${render()}</div>`))
await rm(out, { recursive: true })
