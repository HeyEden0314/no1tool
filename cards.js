const PLACEHOLDER_IMG = 'images/placeholder.svg';
const VISIT_ICON =
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h7v7"/><path d="M13 3 4 12"/></svg>';

function publishedTools(data) {
  return data.filter((item) => item.status !== 'unpublished' && item.slug);
}

function toolHref(tool) {
  return `tools/${encodeURIComponent(tool.slug)}.html`;
}

function renderToolCard(tool, showTag = true) {
  const card = document.createElement('article');
  card.className = 'tool-card';

  const logo = document.createElement('img');
  logo.className = 'tool-card-logo';
  logo.loading = 'lazy';
  logo.decoding = 'async';
  logo.alt = '';
  logo.src = tool.img || PLACEHOLDER_IMG;
  logo.onerror = () => {
    logo.onerror = null;
    logo.src = PLACEHOLDER_IMG;
  };

  const body = document.createElement('div');
  body.className = 'tool-card-body';

  const title = document.createElement('h3');
  title.className = 'tool-card-title';
  const link = document.createElement('a');
  link.href = toolHref(tool);
  link.textContent = tool.title;
  title.appendChild(link);

  const desc = document.createElement('p');
  desc.className = 'tool-card-desc';
  desc.textContent = tool.subtitle || '';

  body.append(title, desc);

  if (showTag && tool.category) {
    const tag = document.createElement('span');
    tag.className = 'tool-card-tag';
    tag.textContent = tool.category;
    body.appendChild(tag);
  }

  card.append(logo, body);

  if (tool.href) {
    const visit = document.createElement('a');
    visit.className = 'tool-card-visit';
    visit.href = tool.href;
    visit.target = '_blank';
    visit.rel = 'noopener noreferrer';
    visit.title = '访问官网';
    visit.setAttribute('aria-label', `访问 ${tool.title} 官网`);
    visit.innerHTML = VISIT_ICON;
    card.appendChild(visit);
  }

  return card;
}
