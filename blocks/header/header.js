import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

const AREAS = ['brand', 'product', 'tools'];

/**
 * Header: logo, product name and one action, all authored in the /nav document.
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const fragment = await loadFragment(navPath);

  block.textContent = '';
  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main');
  if (!fragment) {
    block.append(nav);
    return;
  }

  [...fragment.children].forEach((section, i) => {
    section.classList.add('nav-area', `nav-${AREAS[i] || 'extra'}`);
    nav.append(section);
  });

  // a logo-only link needs an accessible name
  nav.querySelectorAll('.nav-brand a').forEach((link) => {
    const img = link.querySelector('img');
    if (img && !link.textContent.trim() && !img.alt) {
      const name = (img.dataset.iconName || 'home').replace(/-/g, ' ');
      img.alt = name.charAt(0).toUpperCase() + name.slice(1);
    }
  });

  block.append(nav);
}
