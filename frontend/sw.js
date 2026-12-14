/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash */
/* 页面：Service Worker（PWA 离线缓存：核心资源预缓存 + 静态资源 stale-while-revalidate + 接口不缓存） */

const SI_CACHE = 'si_guazi_cache_v2';
const SI_OFFLINE_PAGE = './offline.html';

// 首次安装时预缓存的核心资源（任一失败不影响其余）
const SI_PRECACHE = [
  './index.html',
  './cars.html',
  './car-detail.html',
  './favorites.html',
  './offline.html',
  './css/index.css',
  './css/subpage.css',
  './fonts/iconfont.css',
  './fonts/iconfont.woff2',
  './js/index.js',
  './js/si_pwa.js',
  './js/si_idb.js',
  './js/cars.js',
  './js/car-detail.js',
  './js/index-extras.js',
  './js/favorites.js',
  './js/car-images.js',
  './js/brand-icons.js',
  './js/vendor/echarts.min.js',
  './images/si_app_icon_192.png',
  './images/si_app_icon_512.png'
];

self.addEventListener('install', (si_event) => {
  si_event.waitUntil(
    caches.open(SI_CACHE).then(async (si_cache) => {
      // 逐个 add，单个 404 不会让整个安装失败
      await Promise.all(
        SI_PRECACHE.map((si_url) =>
          si_cache.add(si_url).catch((si_err) => console.warn('[SW] 预缓存失败:', si_url, si_err.message))
        )
      );
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (si_event) => {
  si_event.waitUntil(
    caches.keys().then((si_keys) =>
      Promise.all(
        si_keys
          .filter((si_key) => si_key !== SI_CACHE && si_key.indexOf('si_guazi_cache_') === 0)
          .map((si_key) => caches.delete(si_key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (si_event) => {
  const si_req = si_event.request;

  // 只处理 GET，其余（POST/PUT/DELETE）直接走网络
  if (si_req.method !== 'GET') return;

  const si_url = new URL(si_req.url);

  // 接口请求：始终走网络，不缓存（避免读到过期数据）
  if (si_url.pathname.indexOf('/api/') === 0) {
    si_event.respondWith(
      fetch(si_req).catch(() =>
        new Response(JSON.stringify({ code: 1, msg: '后端服务未连接：请确认已运行 node app.js（端口 1026）', data: null }), {
          status: 503,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        })
      )
    );
    return;
  }

  // 跨域资源不接管
  if (si_url.origin !== self.location.origin) return;

  // 页面导航：网络优先，离线时回退缓存页面，再回退离线提示页
  if (si_req.mode === 'navigate') {
    si_event.respondWith(
      fetch(si_req)
        .then((si_res) => {
          const si_copy = si_res.clone();
          caches.open(SI_CACHE).then((si_cache) => si_cache.put(si_req, si_copy));
          return si_res;
        })
        .catch(async () => {
          const si_cache = await caches.open(SI_CACHE);
          const si_cached = (await si_cache.match(si_req)) || (await si_cache.match('./index.html'));
          return si_cached || (await si_cache.match(SI_OFFLINE_PAGE));
        })
    );
    return;
  }

  // 静态资源：先返回缓存、同时后台更新（stale-while-revalidate）
  si_event.respondWith(
    caches.open(SI_CACHE).then(async (si_cache) => {
      const si_cached = await si_cache.match(si_req);
      const si_network = fetch(si_req)
        .then((si_res) => {
          if (si_res && si_res.status === 200) si_cache.put(si_req, si_res.clone());
          return si_res;
        })
        .catch(() => si_cached);
      return si_cached || si_network;
    })
  );
});
