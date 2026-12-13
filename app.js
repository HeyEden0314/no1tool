const CATEGORIES = ['AI写作', 'AI图像', 'AI视频', 'AI办公', 'AI聊天', 'AI开发', 'AI音频', 'AI内容', 'AI学习', 'AI搜索'];

const FEATURED_TITLES = [
  'ChatGPT',
  'GitHub Copilot',
  'Midjourney',
  'DeepSeek',
  'Kimi智能助手',
  '即梦',
  'Gamma',
  'Perplexity'
];

const PER_CATEGORY = 8;

function categoryHref(name) {
  return `list.html?category=${encodeURIComponent(name)}`;
}

function pickFeatured(tools) {
  const byTitle = new Map(tools.map((tool) => [tool.title, tool]));
  return FEATURED_TITLES.map((title) => byTitle.get(title)).filter(Boolean);
}

function renderChips(container, counts) {
  container.innerHTML = '';
  CATEGORIES.forEach((name) => {
    const chip = document.createElement('a');
    chip.className = 'chip';
    chip.href = categoryHref(name);
    chip.textContent = name;
    const count = document.createElement('span');
    count.className = 'chip-count';
    count.textContent = counts[name] || 0;
    chip.appendChild(count);
    container.appendChild(chip);
  });
}

function renderSection(title, count, href, tools, isCategory) {
  const section = document.createElement('section');
  section.className = 'section';
  section.innerHTML = `
    <div class="container">
      <div class="section-head">
        <h2 class="section-title"></h2>
        <a class="section-link"></a>
      </div>
      <div class="tool-grid${isCategory ? ' tool-grid--preview' : ''}"></div>
    </div>`;
  section.querySelector('.section-title').textContent = title;
  const link = section.querySelector('.section-link');
  link.href = href;
  link.textContent = count ? `全部 ${count} 个 →` : '查看全部 →';
  const grid = section.querySelector('.tool-grid');
  tools.forEach((tool) => grid.appendChild(renderToolCard(tool, !isCategory)));
  return section;
}

function initialize() {
  const sections = document.getElementById('homeSections');
  const chips = document.getElementById('heroChips');

  fetch('data.json')
    .then((response) => response.json())
    .then((data) => {
      const tools = publishedTools(data);
      const counts = {};
      tools.forEach((tool) => {
        counts[tool.category] = (counts[tool.category] || 0) + 1;
      });

      document.getElementById('statToolCount').textContent = String(tools.length);
      renderChips(chips, counts);

      sections.innerHTML = '';
      sections.appendChild(renderSection('热门推荐', 0, 'list.html', pickFeatured(tools), false));
      CATEGORIES.forEach((name) => {
        const inCat = tools.filter((tool) => tool.category === name);
        if (!inCat.length) return;
        sections.appendChild(
          renderSection(name, inCat.length, categoryHref(name), inCat.slice(0, PER_CATEGORY), true)
        );
      });
    })
    .catch(() => {
      sections.innerHTML = '<div class="container"><div class="empty-state">加载数据失败，请刷新页面。</div></div>';
    });
}

initialize();
