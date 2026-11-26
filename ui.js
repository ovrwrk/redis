/* Shared markup for the Figma badge and icon-only disclosure button components. */
((root) => {
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const icon = name => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-${name}"></use></svg>`;
  const badge = (label, variant = 'blue', radius = 'rounded') => `<span class="badge badge-${variant}" data-radius="${radius}">${escape(label)}</span>`;
  const disclosureButton = (id, expanded) => `<button class="button button-light button-outline button-icon-only" type="button" data-disclosure aria-controls="faq-answer-${id}" aria-expanded="${expanded}" aria-label="${expanded ? 'Свернуть ответ' : 'Развернуть ответ'}"><span class="when-closed">${icon('plus')}</span><span class="when-open">${icon('miinus')}</span></button>`;
  const api = { badge, disclosureButton };
  if (typeof module !== 'undefined') module.exports = api;
  else root.RedisUI = api;
})(typeof window === 'undefined' ? globalThis : window);
