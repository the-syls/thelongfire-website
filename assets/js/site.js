const header = document.querySelector('[data-header]');
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.primary-nav');

if (header) {
  const syncHeader = () => header.classList.toggle('scrolled', window.scrollY > 12);
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });
}

if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
}

document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

async function renderTomeFeeds() {
  const feeds = [...document.querySelectorAll('[data-tome-feed]')];
  if (!feeds.length) return;

  await Promise.all(feeds.map(async (feed) => {
    const source = feed.dataset.source;
    const view = feed.dataset.view || 'cards';
    const limit = Number.parseInt(feed.dataset.limit || '0', 10);

    try {
      const response = await fetch(source, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const entries = await response.json();
      const published = Array.isArray(entries)
        ? entries.filter((entry) => entry && entry.published !== false)
        : [];
      const items = limit > 0 ? published.slice(0, limit) : published;

      if (!items.length) {
        feed.innerHTML = view === 'archive'
          ? '<div class="empty-state tome-empty"><p class="meta">The shelves are being filled</p><h2>The first Tome pieces are coming soon.</h2><p>Published research trails and standalone articles will collect here as they go live.</p></div>'
          : '<div class="feed-status tome-empty-inline"><strong>The first Tome pieces are coming soon.</strong><span>Published articles will appear here automatically.</span></div>';
        return;
      }

      feed.innerHTML = items.map((entry) => {
        const category = escapeHtml(entry.category || 'The Tome');
        const title = escapeHtml(entry.title || 'Untitled');
        const summary = escapeHtml(entry.summary || '');
        const url = escapeHtml(entry.url || 'tome/index.html');
        const date = entry.date ? escapeHtml(entry.date) : '';

        if (view === 'archive') {
          return `<article class="archive-item"><p class="meta">${category}</p><div><h2><a href="${url}">${title}</a></h2>${summary ? `<p>${summary}</p>` : ''}</div>${date ? `<span class="muted">${date}</span>` : '<span class="muted">Read</span>'}</article>`;
        }

        return `<article class="story-card"><p class="meta">${category}</p><h3><a href="${url}">${title}</a></h3>${summary ? `<p>${summary}</p>` : ''}</article>`;
      }).join('');
    } catch (error) {
      console.error('Could not load Tome feed:', error);
      feed.innerHTML = '<div class="feed-status"><strong>The archive could not be opened.</strong><span>Refresh the page or check the Tome data file.</span></div>';
    }
  }));
}

renderTomeFeeds();


async function renderEpisodeFeeds() {
  const feeds = [...document.querySelectorAll('[data-episode-feed]')];
  if (!feeds.length) return;

  await Promise.all(feeds.map(async (feed) => {
    const source = feed.dataset.source;
    const view = feed.dataset.view || 'cards';
    const limit = Number.parseInt(feed.dataset.limit || '0', 10);
    try {
      const response = await fetch(source, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const entries = await response.json();
      const published = Array.isArray(entries) ? entries.filter((entry) => entry && entry.published !== false) : [];
      const items = limit > 0 ? published.slice(0, limit) : published;

      if (!items.length) {
        feed.innerHTML = view === 'archive'
          ? '<article class="empty-state episode-archive-placeholder"><img src="../assets/images/tlf-avatar.webp" alt="" width="110" height="110"><p class="meta">The first fire is being prepared</p><h2>Episodes coming soon.</h2><p>When the first episode goes live, it will appear here automatically.</p></article>'
          : '<article class="feature-card episode-placeholder"><div class="feature-art placeholder-art" role="img" aria-label="The Long Fire episode placeholder"><img src="assets/images/tlf-avatar.webp" alt="" width="120" height="120"></div><div class="feature-copy"><p class="meta">The first fire is being prepared</p><h3>Episodes coming soon.</h3><p>The Long Fire is still in production. When the first episode goes live, the newest video and its research notes will appear here.</p><a class="button button-small" href="episodes/index.html">Visit the episode archive</a></div></article>';
        return;
      }

      feed.innerHTML = items.map((entry) => {
        const title = escapeHtml(entry.title || 'Untitled episode');
        const summary = escapeHtml(entry.summary || '');
        const url = escapeHtml(entry.url || '#');
        const date = escapeHtml(entry.date || '');
        const number = escapeHtml(entry.number || '');
        if (view === 'archive') {
          return `<article class="archive-item"><p class="meta">${number ? `Episode ${number}` : 'Episode'}</p><div><h2><a href="${url}">${title}</a></h2>${summary ? `<p>${summary}</p>` : ''}</div><span class="muted">${date || 'Watch'}</span></article>`;
        }
        return `<article class="feature-card"><div class="feature-copy"><p class="meta">${number ? `Episode ${number}` : 'Latest episode'}${date ? ` · ${date}` : ''}</p><h3><a href="${url}">${title}</a></h3>${summary ? `<p>${summary}</p>` : ''}<a class="button button-small" href="${url}">Watch episode</a></div></article>`;
      }).join('');
    } catch (error) {
      console.error('Could not load episode feed:', error);
      feed.innerHTML = '<div class="feed-status"><strong>The episode archive could not be opened.</strong></div>';
    }
  }));
}
renderEpisodeFeeds();
