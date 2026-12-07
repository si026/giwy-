/* ==========================================================
 * 锐点新闻 - 前端逻辑
 * 数据来源：Supabase 云数据库 (public.news 表)
 * ========================================================== */

// ---- Supabase 客户端配置（publishable key 可安全用于前端）----
const SUPABASE_URL = 'https://dgihvyvyfhpzulfjfklo.supabase.co';
const SUPABASE_KEY = 'sb_publishable_BMd8LStIzhocp9zYhLiPYg_dyWHOW4I';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ---- 全局状态 ----
let currentCategory = '全部';   // 当前选中的分类
let currentKeyword = '';        // 当前搜索关键词

// ---- DOM 引用 ----
const $ = (id) => document.getElementById(id);
const categoryTabs = $('categoryTabs');
const newsList = $('newsList');
const skeletonList = $('skeletonList');
const emptyState = $('emptyState');
const emptyText = $('emptyText');
const topNewsSection = $('topNewsSection');
const topNewsList = $('topNewsList');
const hotRank = $('hotRank');
const statsPanel = $('statsPanel');
const searchInput = $('searchInput');
const searchBtn = $('searchBtn');
const newsModal = $('newsModal');
const modalClose = $('modalClose');

/* ================= 工具函数 ================= */

// 格式化相对时间：刚刚 / 5分钟前 / 3小时前 / 2天前
function relativeTime(isoStr) {
  const diff = Date.now() - new Date(isoStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return minutes + '分钟前';
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + '小时前';
  const days = Math.floor(hours / 24);
  if (days < 30) return days + '天前';
  return new Date(isoStr).toLocaleDateString('zh-CN');
}

// 格式化阅读量：12345 -> 1.2万
function formatViews(n) {
  return n >= 10000 ? (n / 10000).toFixed(1) + '万' : String(n);
}

// HTML 转义，防止数据中含特殊字符破坏页面
function esc(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

/* ================= 数据加载 ================= */

// 从 Supabase 查询新闻列表
async function fetchNews({ category, keyword }) {
  let query = db
    .from('news')
    .select('id, title, summary, content, category, author, source, is_top, views, published_at')
    .order('is_top', { ascending: false })
    .order('published_at', { ascending: false });

  // 分类过滤（"全部" 不过滤）
  if (category && category !== '全部') {
    query = query.eq('category', category);
  }
  // 关键词搜索（标题 / 摘要模糊匹配）
  if (keyword) {
    query = query.or(`title.ilike.*${keyword}*,summary.ilike.*${keyword}*`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

// 渲染主列表
function renderNewsList(list) {
  newsList.innerHTML = list
    .map(
      (n) => `
      <article class="news-card" data-id="${n.id}">
        <div class="news-card-top">
          <span class="news-tag">${esc(n.category)}</span>
        </div>
        <h3>${esc(n.title)}</h3>
        <p class="summary">${esc(n.summary)}</p>
        <div class="news-meta">
          <span>${esc(n.author)}</span>
          <span>${esc(n.source)}</span>
          <span>${relativeTime(n.published_at)}</span>
          <span class="views">${formatViews(n.views)} 阅读</span>
        </div>
      </article>`
    )
    .join('');

  // 绑定点击查看详情
  newsList.querySelectorAll('.news-card').forEach((card) => {
    card.addEventListener('click', () => {
      const news = list.find((n) => n.id === Number(card.dataset.id));
      if (news) openModal(news);
    });
  });
}

// 渲染置顶要闻（仅"全部"分类且无搜索词时展示）
function renderTopNews(list) {
  const tops = list.filter((n) => n.is_top);
  if (!tops.length || currentCategory !== '全部' || currentKeyword) {
    topNewsSection.hidden = true;
    return;
  }
  topNewsSection.hidden = false;
  topNewsList.innerHTML = tops
    .map(
      (n) => `
      <div class="top-news-item" data-id="${n.id}">
        <span class="pin">置顶</span>
        <div>
          <h3>${esc(n.title)}</h3>
          <p>${esc(n.source)} · ${relativeTime(n.published_at)}</p>
        </div>
      </div>`
    )
    .join('');
  topNewsList.querySelectorAll('.top-news-item').forEach((el) => {
    el.addEventListener('click', () => {
      const news = tops.find((n) => n.id === Number(el.dataset.id));
      if (news) openModal(news);
    });
  });
}

// 渲染侧边栏热点排行（按阅读量取前 8）
function renderHotRank(allNews) {
  const hot = [...allNews].sort((a, b) => b.views - a.views).slice(0, 8);
  hotRank.innerHTML = hot
    .map(
      (n) => `
      <li data-id="${n.id}">
        <span class="title">${esc(n.title)}</span>
        <span class="num">${formatViews(n.views)}</span>
      </li>`
    )
    .join('');
  hotRank.querySelectorAll('li').forEach((li) => {
    li.addEventListener('click', () => {
      const news = hot.find((n) => n.id === Number(li.dataset.id));
      if (news) openModal(news);
    });
  });
}

// 渲染侧边栏统计面板
function renderStats(allNews) {
  const totalViews = allNews.reduce((s, n) => s + n.views, 0);
  const categories = new Set(allNews.map((n) => n.category));
  const todayCount = allNews.filter(
    (n) => Date.now() - new Date(n.published_at).getTime() < 86400000
  ).length;
  statsPanel.innerHTML = `
    <div class="stat-item"><b>${allNews.length}</b><span>新闻总数</span></div>
    <div class="stat-item"><b>${todayCount}</b><span>24h 更新</span></div>
    <div class="stat-item"><b>${categories.size}</b><span>覆盖分类</span></div>
    <div class="stat-item"><b>${formatViews(totalViews)}</b><span>累计阅读</span></div>`;
}

// 动态构建分类标签（首次加载时根据数据生成）
function buildCategoryTabs(allNews) {
  const cats = ['全部', ...new Set(allNews.map((n) => n.category))];
  categoryTabs.innerHTML = cats
    .map(
      (c) =>
        `<button class="tab${c === currentCategory ? ' active' : ''}" data-category="${esc(c)}">${esc(c)}</button>`
    )
    .join('');
}

// 主流程：加载数据并渲染整页
async function load() {
  skeletonList.hidden = false;
  newsList.innerHTML = '';
  emptyState.hidden = true;

  try {
    const list = await fetchNews({ category: currentCategory, keyword: currentKeyword });
    skeletonList.hidden = true;

    // 空结果处理
    if (!list.length) {
      newsList.innerHTML = '';
      emptyText.textContent = currentKeyword
        ? `未找到与「${currentKeyword}」相关的新闻`
        : '该分类下暂无新闻';
      emptyState.hidden = false;
    } else {
      renderNewsList(list);
    }

    $('resultCount').textContent = `共 ${list.length} 条`;
    renderTopNews(list);

    // 侧边栏始终基于全量数据
    const all = await fetchNews({});
    renderHotRank(all);
    renderStats(all);
  } catch (err) {
    skeletonList.hidden = true;
    emptyState.hidden = false;
    emptyText.textContent = '数据加载失败：' + (err.message || '请检查网络连接');
    console.error('加载新闻失败:', err);
  }
}

/* ================= 详情弹窗 ================= */

function openModal(news) {
  $('modalCategory').textContent = news.category;
  $('modalTitle').textContent = news.title;
  $('modalAuthor').textContent = '编辑：' + news.author;
  $('modalSource').textContent = '来源：' + news.source;
  $('modalTime').textContent = '发布：' + new Date(news.published_at).toLocaleString('zh-CN');
  $('modalViews').textContent = '阅读：' + formatViews(news.views);
  $('modalSummary').textContent = news.summary;
  $('modalContent').textContent = news.content || '（暂无详细内容）';
  newsModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  newsModal.hidden = true;
  document.body.style.overflow = '';
}

/* ================= 事件绑定 ================= */

// 分类切换
categoryTabs.addEventListener('click', (e) => {
  const tab = e.target.closest('.tab');
  if (!tab) return;
  currentCategory = tab.dataset.category;
  categoryTabs.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
  tab.classList.add('active');
  load();
});

// 搜索（按钮 + 回车）
searchBtn.addEventListener('click', () => {
  currentKeyword = searchInput.value.trim();
  load();
});
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    currentKeyword = searchInput.value.trim();
    load();
  }
});

// 关闭弹窗（按钮 / 遮罩 / Esc）
modalClose.addEventListener('click', closeModal);
newsModal.addEventListener('click', (e) => {
  if (e.target === newsModal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !newsModal.hidden) closeModal();
});

// 初始化：首次加载后动态生成分类标签
(async function init() {
  try {
    const all = await fetchNews({});
    buildCategoryTabs(all);
  } catch (e) {
    // 标签生成失败不阻塞主流程
  }
  load();
})();
