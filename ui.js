/* Shared markup for the Figma badge and icon-only disclosure button components. */
((root) => {
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const icon = name => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-${name}"></use></svg>`;
  const badge = (label, variant = 'blue', radius = 'rounded') => `<span class="badge badge-${variant}" data-radius="${radius}">${escape(label)}</span>`;
  const disclosureButton = (id, expanded) => `<button class="button button-light button-outline button-icon-only" type="button" data-disclosure aria-controls="faq-answer-${id}" aria-expanded="${expanded}" aria-label="${expanded ? 'Свернуть ответ' : 'Развернуть ответ'}"><span class="when-closed">${icon('plus')}</span><span class="when-open">${icon('miinus')}</span></button>`;
  const navbarItem = item => {
    const content = `<span class="navbar-item-text"><span class="navbar-item-title">${escape(item.title)}</span><span class="navbar-item-description">${escape(item.description)}</span></span><img class="navbar-item-image" src="${escape(item.image)}" width="64" height="64" alt="" loading="lazy" decoding="async">`;
    return item.action === 'demo' ? `<button class="navbar-item demo-open" type="button">${content}</button>` : `<a class="navbar-item" href="${escape(item.href)}">${content}</a>`;
  };
  const api = { badge, disclosureButton, navbarItem };
  if (typeof module !== 'undefined') module.exports = api;
  else root.RedisUI = api;
})(typeof window === 'undefined' ? globalThis : window);
