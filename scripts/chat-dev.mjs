// Local runner for api/chat.js (Vercel-style handler) without the Vercel CLI.
// Usage: GROQ_API_KEY=... npm run chat:dev   → http://localhost:8787/api/chat
import { createServer } from 'node:http'
import handler from '../api/chat.js'

const port = Number(process.env.PORT) || 8787

createServer(async (req, res) => {
  if (req.url !== '/api/chat') return res.writeHead(404).end()
  let raw = ''
  for await (const chunk of req) raw += chunk
  req.body = raw
  res.status = code => { res.statusCode = code; return res }
  res.json = data => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)) }
  await handler(req, res)
}).listen(port, () => console.log(`chat api on http://localhost:${port}/api/chat`))
