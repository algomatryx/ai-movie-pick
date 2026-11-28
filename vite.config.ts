import fs from 'node:fs'
import type { IncomingMessage } from 'node:http'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

// Runs the Vercel functions in /api during `npm run dev`, so no separate
// backend server (or `vercel dev`) is needed locally. On Vercel itself this
// plugin is not used: Vercel deploys /api/*.ts as serverless functions.
function vercelApiDev(): Plugin {
  return {
    name: 'vercel-api-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split('?')[0] ?? ''
        const match = pathname.match(/^\/api\/([\w-]+)\/?$/)
        if (!match) return next()

        const file = path.resolve(import.meta.dirname, 'api', `${match[1]}.ts`)
        if (!fs.existsSync(file)) return next()

        try {
          const mod = await server.ssrLoadModule(file)
          const method = req.method ?? 'GET'
          const handler = mod[method]
          if (typeof handler !== 'function') {
            res.statusCode = 405
            return res.end(`Method ${method} not allowed`)
          }

          const headers = new Headers()
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(key, value)
            else if (Array.isArray(value)) headers.set(key, value.join(', '))
          }
          // Vercel sets x-forwarded-for to the client IP; mimic that locally.
          headers.set('x-forwarded-for', req.socket.remoteAddress ?? '127.0.0.1')

          const body = method === 'GET' || method === 'HEAD' ? undefined : await readBody(req)
          const request = new Request(new URL(req.url ?? '/', `http://${req.headers.host}`), {
            method,
            headers,
            body: body?.length ? new Uint8Array(body) : undefined,
          })

          const response: Response = await handler(request)
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          if (error instanceof Error) server.ssrFixStacktrace(error)
          next(error)
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Make server-only secrets from .env (e.g. OPENAI_API_KEY) available to the
  // API functions in dev. They are NOT exposed to the browser: Vite only
  // bundles variables prefixed with VITE_.
  const env = loadEnv(mode, import.meta.dirname, '')
  for (const [key, value] of Object.entries(env)) {
    process.env[key] ??= value
  }

  return {
    plugins: [react(), tailwindcss(), vercelApiDev()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
  }
})
