/* 人类幼崽成长记录 · 离线缓存
 * 策略：
 * - 页面（导航请求）：先走网络拿最新 index.html，失败再回缓存 —— 保证更新能进来，断网也能开
 * - 静态资源（assets / icons / audio，文件名带 hash 或固定）：缓存优先，没缓存再联网并顺手存下
 * - 换版本时清掉旧缓存（改下面的 VERSION 即可）
 */
const VERSION = 'v2.0.5-20261212'
const CACHE = `cub-home-${VERSION}`
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png']

const OLD_PREFIX = ['baby-home-', 'cub-home-']

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await Promise.all(
        CORE.map(async (url) => {
          try {
            await cache.add(new Request(url, { cache: 'no-store' }))
          } catch (e) {}
        })
      )
      // 解析 index.html 里引用的构建产物，一起预缓存（首次打开就能离线）
      try {
        const res = await fetch('./index.html', { cache: 'no-store' })
        const text = await res.text()
        await cache.put('./index.html', new Response(text, { headers: res.headers }))
        const urls = Array.from(text.matchAll(/(?:src|href)="([^"]+)"/g))
          .map((m) => m[1])
          .filter((u) => /^\.\/(assets|icons)\//.test(u))
        await Promise.all(
          urls.map(async (u) => {
            try {
              await cache.add(new Request(u, { cache: 'no-store' }))
            } catch (e) {}
          })
        )
      } catch (e) {}
      self.skipWaiting()
    })()
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((k) => OLD_PREFIX.some((p) => k.startsWith(p)) && k !== CACHE)
          .map((k) => caches.delete(k)),
      )
      await self.clients.claim()
    })()
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // 页面导航：网络优先，断网回缓存
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req)
          const cache = await caches.open(CACHE)
          cache.put('./index.html', fresh.clone()).catch(() => {})
          return fresh
        } catch (e) {
          const cache = await caches.open(CACHE)
          return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error()
        }
      })()
    )
    return
  }

  // 带 hash 的资源与离线音频：缓存优先
  if (/\/assets\/|\/icons\/|\/audio\//.test(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE)
        const hit = await cache.match(req)
        if (hit) return hit
        try {
          const res = await fetch(req)
          if (res && res.ok) cache.put(req, res.clone()).catch(() => {})
          return res
        } catch (e) {
          return hit || Response.error()
        }
      })()
    )
    return
  }

  // 其他同源请求：先网络，失败回缓存
  event.respondWith(
    (async () => {
      try {
        return await fetch(req)
      } catch (e) {
        const cache = await caches.open(CACHE)
        return (await cache.match(req)) || Response.error()
      }
    })()
  )
})
