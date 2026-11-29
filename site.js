// Optional enhancements. Every page works without this script.
const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const store = {
  get() { try { return localStorage.getItem('mh-theme'); } catch { return null; } },
  set(value) { try { localStorage.setItem('mh-theme', value); } catch {} }
};

// Screenshots follow the page appearance, including a manual choice.
function syncPictures(theme) {
  document.querySelectorAll('picture.themed source').forEach(source => {
    if (!source.dataset.media) source.dataset.media = source.getAttribute('media') || '';
    const isDark = source.dataset.media.includes('dark');
    if (!theme) source.setAttribute('media', source.dataset.media || 'all');
    else source.setAttribute('media', (theme === 'dark') === isDark ? 'all' : 'not all');
    if (!source.getAttribute('media')) source.removeAttribute('media');
  });
}
function applyTheme(theme) {
  if (theme) root.dataset.theme = theme; else delete root.dataset.theme;
  syncPictures(theme);
}
applyTheme(store.get());
document.querySelector('.theme')?.addEventListener('click', () => {
  const current = root.dataset.theme || (systemDark.matches ? 'dark' : 'light');
  const next = current === 'dark' ? 'light' : 'dark';
  store.set(next);
  applyTheme(next);
});

// Gentle reveal. Skipped entirely when reduced motion is requested.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  root.classList.add('js-motion');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}

// Only owner-configured official links become visible. No network lookups or trackers.
const communityLinks = window.mindfulHeartLinks || {};
document.querySelectorAll('[data-channel]').forEach(link => {
  const destination = communityLinks[link.dataset.channel];
  if (typeof destination !== 'string') return;
  const url = new URL(destination);
  if (url.protocol !== 'https:') return;
  link.href = url.href;
  link.hidden = false;
  document.querySelector(`[data-missing="${link.dataset.channel}"]`)?.setAttribute('hidden', '');
});
if (['youtube', 'instagram', 'facebook'].some(channel => communityLinks[channel])) {
  document.querySelector('[data-no-social]')?.setAttribute('hidden', '');
}
