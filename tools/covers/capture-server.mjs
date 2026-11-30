// Receives PNG frames POSTed by render.js (?capture=http://localhost:8788) and writes them to disk.
// Usage: node tools/covers/capture-server.mjs <outDir>
import { createServer } from 'node:http'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const out = process.argv[2] || 'cover-frames'
createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', '*')
  if (req.method !== 'POST') return res.writeHead(204).end()
  const [, scene, frame] = req.url.split('/')
  if (!/^[a-z0-9-]+$/.test(scene) || !/^\d{4}$/.test(frame)) return res.writeHead(400).end()
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  mkdirSync(join(out, scene), { recursive: true })
  writeFileSync(join(out, scene, `${frame}.png`), Buffer.concat(chunks))
  res.writeHead(200).end()
}).listen(8788, () => console.log(`capturing to ${out} on :8788`))
