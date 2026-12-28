import http from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { resolve, sep, extname } from 'node:path'
const root = process.cwd()
http
  .createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost')
      const f = resolve(
        root,
        '.' +
          (url.pathname === '/'
            ? '/index.html'
            : decodeURIComponent(url.pathname)),
      )
      if (!f.startsWith(root + sep) || !statSync(f).isFile()) throw Error()
      res.setHeader(
        'Content-Type',
        {
          '.html': 'text/html',
          '.js': 'text/javascript',
          '.jpg': 'image/jpeg',
          '.png': 'image/png',
          '.css': 'text/css',
        }[extname(f)] || 'application/octet-stream',
      )
      createReadStream(f).pipe(res)
    } catch {
      res.writeHead(404).end()
    }
  })
  .listen(5177, '127.0.0.1', () => console.log('http://127.0.0.1:5177'))
