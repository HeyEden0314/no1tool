const searchInput = document.getElementById('searchInput');
const categoryBar = document.getElementById('categoryBar');
const cardGrid = document.getElementById('cardGrid');
const statsRow = document.getElementById('statsRow');
const pagination = document.getElementById('pagination');
const pageInfo = document.getElementById('pageInfo');

const categories = [
  '全部',
  'AI写作',
  'AI图像',
  'AI视频',
  'AI办公',
  'AI聊天',
  'AI开发',
  'AI音频',
  'AI内容',
  'AI学习',
  'AI搜索'
];

// 分页配置
const ITEMS_PER_PAGE = 24;
let currentPage = 1;
let totalPages = 1;

let tools = [];
let filteredTools = [];
let activeCategory = '全部';

// 从URL获取初始分类
function getCategoryFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get('category') || '全部';
}

function getQueryFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get('q') || '';
}

// 更新URL参数
function updateURL(category) {
  const url = new URL(window.location);
  if (category && category !== '全部') {
    url.searchParams.set('category', category);
  } else {
    url.searchParams.delete('category');
  }
  window.history.replaceState({}, '', url);
}

function renderCategories() {
  const counts = { 全部: tools.length };
  tools.forEach((tool) => {
    counts[tool.category] = (counts[tool.category] || 0) + 1;
  });
  categoryBar.innerHTML = '';
  categories.forEach((name) => {
    const isActive = name === activeCategory;
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'cat-nav-item' + (isActive ? ' is-active' : '');
    item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    item.textContent = name;
    const count = document.createElement('span');
    count.className = 'chip-count';
    count.textContent = counts[name] || 0;
    item.appendChild(count);
    item.addEventListener('click', () => {
      activeCategory = name;
      currentPage = 1;
      updateURL(name);
      renderCategories();
      filterAndRender();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    categoryBar.appendChild(item);
  });
  const active = categoryBar.querySelector('.is-active');
  if (active && categoryBar.scrollWidth > categoryBar.clientWidth) {
    categoryBar.scrollLeft = active.offsetLeft - (categoryBar.clientWidth - active.offsetWidth) / 2;
  }
}

function normalizeText(value) {
  return value.trim().toLowerCase();
}

function filterTools() {
  const search = normalizeText(searchInput.value);
  return tools.filter((tool) => {
    const matchesSearch =
      !search ||
      normalizeText(tool.title).includes(search) ||
      normalizeText(tool.subtitle).includes(search);

    const matchesCategory =
      activeCategory === '全部' || tool.category === activeCategory;

    return matchesSearch && matchesCategory;
  });
}

function renderPagination() {
  pagination.innerHTML = '';
  totalPages = Math.ceil(filteredTools.length / ITEMS_PER_PAGE);

  if (totalPages <= 1) {
    pageInfo.textContent = '';
    return;
  }

  pageInfo.textContent = `第 ${currentPage} / ${totalPages} 页`;

  // 上一页
  if (currentPage > 1) {
    const prevBtn = document.createElement('button');
    prevBtn.className = 'pagination-btn';
    prevBtn.textContent = '上一页';
    prevBtn.addEventListener('click', () => {
      currentPage--;
      renderPage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    pagination.appendChild(prevBtn);
  }

  // 页码
  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  if (startPage > 1) {
    const firstBtn = document.createElement('button');
    firstBtn.className = 'pagination-btn';
    firstBtn.textContent = '1';
    firstBtn.addEventListener('click', () => {
      currentPage = 1;
      renderPage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    pagination.appendChild(firstBtn);

    if (startPage > 2) {
      const ellipsis = document.createElement('span');
      ellipsis.className = 'pagination-ellipsis';
      ellipsis.textContent = '...';
      pagination.appendChild(ellipsis);
    }
  }

  for (let i = startPage; i <= endPage; i++) {
    const pageBtn = document.createElement('button');
    pageBtn.className = 'pagination-btn' + (i === currentPage ? ' active' : '');
    pageBtn.textContent = i;
    pageBtn.addEventListener('click', () => {
      currentPage = i;
      renderPage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    pagination.appendChild(pageBtn);
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      const ellipsis = document.createElement('span');
      ellipsis.className = 'pagination-ellipsis';
      ellipsis.textContent = '...';
      pagination.appendChild(ellipsis);
    }

    const lastBtn = document.createElement('button');
    lastBtn.className = 'pagination-btn';
    lastBtn.textContent = totalPages;
    lastBtn.addEventListener('click', () => {
      currentPage = totalPages;
      renderPage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    pagination.appendChild(lastBtn);
  }

  // 下一页
  if (currentPage < totalPages) {
    const nextBtn = document.createElement('button');
    nextBtn.className = 'pagination-btn';
    nextBtn.textContent = '下一页';
    nextBtn.addEventListener('click', () => {
      currentPage++;
      renderPage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    pagination.appendChild(nextBtn);
  }
}

function renderCards() {
  cardGrid.innerHTML = '';

  // 计算当前页的工具
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const pageTools = filteredTools.slice(startIndex, endIndex);

  if (!pageTools.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = '未找到匹配项，请尝试更换关键词或类别。';
    cardGrid.appendChild(empty);
    return;
  }

  const showTag = activeCategory === '全部';
  pageTools.forEach((tool) => cardGrid.appendChild(renderToolCard(tool, showTag)));
}

function renderPage() {
  renderCards();
  renderPagination();
  const scope = activeCategory === '全部' ? '全部工具' : activeCategory;
  statsRow.textContent = `${scope} · ${filteredTools.length} 个`;
}

function filterAndRender() {
  filteredTools = filterTools();
  renderPage();
}

function initialize() {
  // 从URL获取分类
  activeCategory = getCategoryFromURL();

  fetch('data.json')
    .then((response) => response.json())
    .then((data) => {
      tools = publishedTools(data);
      const initialQuery = getQueryFromURL();
      if (initialQuery) {
        searchInput.value = initialQuery;
      }
      renderCategories();
      filterAndRender();
    })
    .catch((error) => {
      cardGrid.innerHTML = '<div class="empty-state">加载数据失败，请刷新页面。</div>';
      console.error(error);
    });

  // 搜索输入防抖
  let debounceTimer = null;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      currentPage = 1;
      filterAndRender();
    }, 300);
  });
}

initialize();