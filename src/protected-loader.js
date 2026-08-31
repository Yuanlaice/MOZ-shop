export function initProtectedPage({ loaderId, contentId, transitionMs = 220 }) {
  const loader = document.getElementById(loaderId);
  const content = contentId ? document.getElementById(contentId) : null;

  if (loader) {
    loader.classList.remove('hidden');
    loader.style.opacity = '1';
    loader.style.pointerEvents = 'auto';
  }

  if (content) {
    content.classList.add('hidden');
    content.setAttribute('aria-busy', 'true');
  }

  document.body.classList.add('overflow-hidden');

  function showLoader() {
    if (loader) {
      loader.classList.remove('hidden');
      loader.style.opacity = '1';
      loader.style.pointerEvents = 'auto';
    }

    if (content) {
      content.classList.add('hidden');
      content.setAttribute('aria-busy', 'true');
    }

    document.body.classList.add('overflow-hidden');
  }

  function hideLoader() {
    if (loader) {
      loader.style.opacity = '0';
      loader.style.transition = `opacity ${transitionMs}ms ease`;
      window.setTimeout(() => {
        loader.classList.add('hidden');
        loader.style.opacity = '1';
      }, transitionMs);
    }

    if (content) {
      content.classList.remove('hidden');
      content.setAttribute('aria-busy', 'false');
    }

    document.body.classList.remove('overflow-hidden');
  }

  return { showLoader, hideLoader };
}
