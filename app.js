(() => {
  'use strict';
  const data = window.REDIS_DATA;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const icon = name => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-${name}"></use></svg>`;
  const priceIcons = [['app','catalog','order-test','staff'],['app','e-commerce','payment','staff','notification','analytics'],['app','loyalty','segmentation','staff','scenarios','analytics-extended'],['app','api','projects','staff','extended-roles','analytics-extended']];
  const media = window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tags = (items, accent = false) => items.map(item => `<span class="tag${accent ? ' accent' : ''}">${esc(item)}</span>`).join('');
  const image = (src, alt, width, height, classes = '') => `<img src="${esc(src)}" alt="${esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async" class="${classes}">`;

  $('#route-steps').innerHTML = data.routes.map((step, i) => `<li class="route-step"><span class="step-number" aria-hidden="true">${i + 1}</span><h4>${esc(step.title)}</h4><p>${esc(step.description)}</p>${image(step.image, '', 300, 160)}</li>`).join('');
  $('#route-redis-image').src = data.routeRedis;
  $('#feature-list').innerHTML = data.features.map((feature, i) => `<article class="feature-card" id="feature-${i + 1}"><div class="feature-copy"><h3>${esc(feature.title)}</h3><p>${esc(feature.description)}</p><div class="feature-actions"><button class="button button-light create-app" type="button">${esc(feature.cta)}</button><button class="text-button feature-more" type="button" data-feature="${i}">Подробнее</button></div></div><div class="feature-visual">${image(feature.image, feature.title + ' в MAX', 500, 400)}<div class="tags">${tags(feature.tags)}</div></div></article>`).join('');
  $('#bento-grid').innerHTML = data.bento.map((panel, i) => `<article class="bento-card" id="panel-${i + 1}">${image(panel.image, 'Экран: ' + panel.title, 750, 450)}<div class="bento-copy"><h3>${esc(panel.title)}</h3><p>${esc(panel.description)}</p></div></article>`).join('');
  $('#integration-layout').style.setProperty('--scheme-image', `url('${data.integrationBg}')`);
  data.integrations.forEach(category => {
    const card = document.createElement('article'); card.className = 'integration-category';
    card.innerHTML = `<h3>${esc(category.title)}</h3><div class="integration-chips">${category.items.map(item => `<span class="integration-chip">${image(item.image, '', 24, 24)}${esc(item.name)}</span>`).join('')}</div>`;
    $('#integration-layout').append(card);
  });
  $('#support-image').src = data.support;
  $('#cases-carousel').innerHTML = data.cases.map((item, i) => `<article class="case-card" id="case-${i + 1}"><div class="case-copy"><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><div class="case-meta"><p>Шаблон</p><div class="tags">${tags([item.template], true)}</div><p>Технологии</p><div class="tags">${tags(item.tags)}</div></div><button class="button button-white case-open" type="button" data-case="${i}">Изучить опыт</button></div>${image(item.image, 'Приложение ' + item.title, 500, 400)}</article>`).join('');
  const money = number => new Intl.NumberFormat('ru-RU').format(number);
  $('#price-grid').innerHTML = data.pricing.map((price, i) => `<article class="price-card${price.popular ? ' popular' : ''}" id="price-${i + 1}"><div class="price-head"><h3>${esc(price.title)}</h3><p>${esc(price.description)}</p>${price.popular ? '<span class="popular-label">популярный</span>' : ''}</div><ul class="price-features">${price.features.map((feature, j) => `<li>${icon(priceIcons[i][j])}${esc(feature)}</li>`).join('')}</ul><div class="price-footer"><div><span class="price-amount"><span data-price="${i}">${money(price.yearly)}</span> <small>₽/мес</small></span>${price.monthly ? `<span class="price-old" data-old-price="${i}">${money(price.monthly)}</span>` : ''}</div><button class="button button-white create-app" type="button">Выбрать</button></div></article>`).join('');
  $('#faq-list').innerHTML = data.faq.map((item, i) => `<details class="faq-item" id="faq-${i + 1}"${i === 0 ? ' open' : ''}><summary>${esc(item.question)}<span class="faq-toggle" aria-hidden="true"><span class="when-closed">${icon("plus")}</span><span class="when-open">${icon("miinus")}</span></span></summary><p class="faq-answer">${esc(item.answer)}</p></details>`).join('');
  $('#blog-carousel').innerHTML = data.posts.map((post, i) => `<button class="post-card" id="post-${i + 1}" type="button" data-post="${i}" aria-label="${esc(post.title)}">${image(post.image, '', 349, 349)}<span class="post-copy"><span class="post-title" role="heading" aria-level="3">${esc(post.title)}</span><span class="post-author">${image(post.avatar, '', 32, 32)}${esc(post.author)}</span><span class="post-stats"><span>${icon("eye")} ${esc(post.views)}</span><span>${icon("heart")} ${esc(post.likes)}</span><span>${icon("time")} ${esc(post.time)}</span></span><span class="post-date">${esc(post.date)} <span>${esc(post.category)}</span></span></span></button>`).join('');
  $('.cta-section').style.setProperty('--cta-image', `url('${data.cta}')`);

  // Tabs retain the source prices, expressed per month for each payment period.
  function setBilling(period) {
    const yearly = period === 'year';
    $('#billing-year').classList.toggle('active', yearly); $('#billing-month').classList.toggle('active', !yearly);
    $('#billing-year').setAttribute('aria-pressed', String(yearly)); $('#billing-month').setAttribute('aria-pressed', String(!yearly));
    $$('[data-price]').forEach(el => { const price = data.pricing[Number(el.dataset.price)]; el.textContent = money(yearly ? price.yearly : price.monthly); });
    $$('[data-old-price]').forEach(el => { el.hidden = !yearly; });
  }
  $('#billing-year').addEventListener('click', () => setBilling('year'));
  $('#billing-month').addEventListener('click', () => setBilling('month'));
  $$('.faq-item').forEach(item => item.addEventListener('toggle', () => {
    if (!item.open) return;
    $$('.faq-item').forEach(other => { if (other !== item) other.open = false; });
  }));

  // Each carousel is a native, touch-scrollable region. Controls share its state.
  const scrollers = ['bento-grid', 'cases-carousel', 'price-grid', 'blog-carousel'].map(id => document.getElementById(id));
  function updateScroller(el) {
    const overflow = Math.max(0, el.scrollWidth - el.clientWidth);
    const track = $(`[data-scroll-track="${el.id}"] span`);
    if (track) {
      const fraction = el.clientWidth / Math.max(el.scrollWidth, 1);
      track.style.width = `${fraction * 100}%`;
      track.style.marginLeft = `${overflow ? (el.scrollLeft / overflow) * (1 - fraction) * 100 : 0}%`;
      track.parentElement.hidden = overflow < 2;
    }
    $$(`[data-carousel="${el.id}"]`).forEach(button => {
      button.disabled = Number(button.dataset.direction) < 0 ? el.scrollLeft < 2 : el.scrollLeft >= overflow - 2;
    });
  }
  scrollers.forEach(el => {
    el.addEventListener('scroll', () => updateScroller(el), { passive: true });
    new ResizeObserver(() => updateScroller(el)).observe(el);
    updateScroller(el);
  });
  $$('[data-carousel]').forEach(button => button.addEventListener('click', () => {
    const el = document.getElementById(button.dataset.carousel);
    const step = el.firstElementChild.getBoundingClientRect().width + 8;
    el.scrollBy({ left: step * Number(button.dataset.direction), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }));
  $$('[data-all]').forEach(button => button.addEventListener('click', () => {
    document.getElementById(button.dataset.all).scrollTo({ left: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }));

  const dropdowns = $$('.nav-dropdown');
  function closeMenu(except) { dropdowns.forEach(item => { if (item !== except) item.open = false; }); }
  dropdowns.forEach(item => {
    item.addEventListener('toggle', () => { if (item.open) closeMenu(item); });
    item.addEventListener('pointerenter', () => { if (media.matches) { closeMenu(item); item.open = true; } });
    item.addEventListener('pointerleave', () => { if (media.matches && !item.contains(document.activeElement)) item.open = false; });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.primary-nav')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const open = dropdowns.find(x => x.open); if (open) open.querySelector('summary').focus(); closeMenu(); } });
  window.matchMedia('(min-width:769px)').addEventListener('change', () => closeMenu());

  // Dialogs are native: focus is contained and Escape always returns to the opener.
  const contentDialog = $('#content-dialog');
  function showContent(title, markup) { $('#dialog-title').textContent = title; $('#dialog-content').innerHTML = markup; contentDialog.showModal(); }
  $$('.close-dialog').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  $$('dialog').forEach(dialog => dialog.addEventListener('click', e => { if (e.target !== dialog) return; const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); }));
  function showFeature(i) { const item = data.features[i]; showContent(item.title, `${image(item.image, item.title, 500, 400, 'dialog-illustration')}<p class="dialog-intro">${esc(item.description)}</p><div class="tags">${tags(item.tags)}</div><div class="dialog-actions"><button class="button button-dark create-app" type="button">${esc(item.cta)}</button></div>`); }
  $$('.feature-more').forEach(button => button.addEventListener('click', () => showFeature(Number(button.dataset.feature))));
  $$('.case-open').forEach(button => button.addEventListener('click', () => {
    const item = data.cases[Number(button.dataset.case)]; showContent(item.title, `${image(item.image, item.title, 500, 400, 'dialog-illustration')}<p class="dialog-intro">${esc(item.description)}</p><div class="tags">${tags([item.template], true)}${tags(item.tags)}</div>`);
  }));
  $$('.post-card').forEach(button => button.addEventListener('click', () => {
    const post = data.posts[Number(button.dataset.post)]; showContent(post.title, `${image(post.image, '', 349, 349, 'dialog-illustration')}<p class="dialog-intro">${esc(post.author)} · ${esc(post.date)} · ${esc(post.time)}</p><div class="tags">${tags([post.category])}</div>`);
  }));
  $$('.demo-open').forEach(button => button.addEventListener('click', () => {
    showContent('Панель бизнеса и клиентский экран', `<div class="demo-grid">${data.features.slice(0, 3).map((item, i) => `<button type="button" data-demo-feature="${i}">${image(item.image, '', 500, 400)}${esc(item.title)}</button>`).join('')}</div>`);
    $$('[data-demo-feature]').forEach(button => button.addEventListener('click', () => showFeature(Number(button.dataset.demoFeature))));
  }));
  $('#integration-catalog-open').addEventListener('click', () => {
    showContent('Каталог интеграций', data.integrations.map(category => `<section><h3>${esc(category.title)}</h3><div class="catalog-chips">${category.items.map(item => `<span class="integration-chip">${image(item.image, '', 24, 24)}${esc(item.name)}</span>`).join('')}</div><hr></section>`).join(''));
  });
  $('#compare-open').addEventListener('click', () => {
    const rows = [
      ['Приложения', '1', 'До 3', 'До 5', 'До 20'],
      ['Филиалы и сотрудники', '1 филиал, 1 сотрудник', '1 филиал, до 2 сотрудников', 'До 5 филиалов и 5 сотрудников', 'До 20 сотрудников, расширенные филиалы'],
      ['Аналитика', 'Базовая', 'Базовая', 'Расширенная', 'Расширенная'],
      ['Лояльность и бонусы', '—', '—', 'Да', 'Да'],
      ['API + Webhooks', '—', '—', '—', 'Да']
    ];
    showContent('Сравнение тарифов', `<div class="comparison-table-wrap"><table class="comparison-table"><thead><tr><th>Возможности</th>${data.pricing.map(price => `<th>${esc(price.title)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((cell, i) => `<${i ? 'td' : 'th'}>${esc(cell)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</tbody></table></div>`);
  });
  $$('.documents-open').forEach(button => button.addEventListener('click', () => {
    showContent(button.textContent === 'Документы' ? 'Документы сервиса Редис' : button.textContent, '<ul class="document-list"><li>Политика конфиденциальности</li><li>Публичная оферта</li><li>Согласие на обработку персональных данных</li><li>Пользовательское соглашение</li><li>Реквизиты</li></ul>');
  }));
  $('#contact-form').addEventListener('submit', e => { e.preventDefault(); $('#form-status').textContent = 'Данные не отправлены: это локальная версия интерфейса.'; });

  // Search deliberately matches whole words, never word prefixes or substrings.
  const searchDialog = $('#search-dialog'); const input = $('#site-search'); const list = $('#search-results');
  const index = [
    { title: 'Возможности Редиса', description: 'Магазин, услуги, запись, бронирование, MAX', target: 'features' },
    ...data.features.map((item, i) => ({ title: item.title, description: item.description + ' ' + item.tags.join(' '), target: `feature-${i + 1}` })),
    ...data.bento.map((item, i) => ({ title: item.title, description: item.description, target: `panel-${i + 1}` })),
    { title: 'Интеграции', description: data.integrations.flatMap(item => item.items.map(i => i.name)).join(' '), target: 'integrations' },
    { title: 'Тарифы', description: data.pricing.map(item => item.title + ' ' + item.description + ' ' + item.features.join(' ')).join(' '), target: 'pricing' },
    ...data.faq.map((item, i) => ({ title: item.question, description: item.answer, target: `faq-${i + 1}` })),
    ...data.cases.map((item, i) => ({ title: item.title, description: item.description, target: `case-${i + 1}` })),
    ...data.posts.map((item, i) => ({ title: item.title, description: item.category + ' ' + item.author, target: `post-${i + 1}` })),
    { title: 'Поддержка и помощь', description: 'Контакты, телефон, почта, вопросы, настройка приложения', target: 'footer' }
  ];
  let results = []; let active = -1;
  function setActive(value) {
    active = value; const options = [...list.querySelectorAll('[role=option]')];
    options.forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
    if (options[active]) { input.setAttribute('aria-activedescendant', options[active].id); options[active].scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  }
  function goToResult(result) {
    searchDialog.close(); const el = document.getElementById(result.target);
    if (el.tagName === 'DETAILS') el.open = true;
    const scroller = el.closest('.carousel, .bento-grid, .price-grid');
    if (scroller && scroller.scrollWidth > scroller.clientWidth) scroller.scrollLeft = el.offsetLeft - scroller.firstElementChild.offsetLeft;
    el.scrollIntoView({ block: 'center', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
    el.addEventListener('blur', () => el.removeAttribute('tabindex'), { once: true });
  }
  function updateSearch() {
    results = window.RedisSearch.search(index, input.value, 10); active = -1;
    list.replaceChildren();
    results.forEach((result, i) => {
      const li = document.createElement('li'); li.setAttribute('role', 'presentation');
      const option = document.createElement('a'); option.href = '#' + result.target; option.id = 'search-option-' + i;
      option.setAttribute('role', 'option'); option.setAttribute('aria-selected', 'false'); option.textContent = result.title;
      const summary = document.createElement('small'); summary.textContent = result.description.length > 100 ? result.description.slice(0, 100) + '…' : result.description; option.append(summary);
      option.addEventListener('click', e => { e.preventDefault(); goToResult(result); });
      option.addEventListener('pointermove', () => setActive(i)); li.append(option); list.append(li);
    });
    input.setAttribute('aria-expanded', String(results.length > 0)); input.removeAttribute('aria-activedescendant');
    $('#search-status').textContent = !input.value.trim() ? 'Начните вводить' : results.length ? `Найдено: ${results.length}` : 'Совпадений по целым словам нет';
  }
  $$('.search-open').forEach(button => button.addEventListener('click', () => { closeMenu(); searchDialog.showModal(); updateSearch(); input.focus(); }));
  input.addEventListener('input', updateSearch);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && results.length) { e.preventDefault(); setActive((active + 1) % results.length); }
    if (e.key === 'ArrowUp' && results.length) { e.preventDefault(); setActive((active - 1 + results.length) % results.length); }
    if (e.key === 'Enter') { e.preventDefault(); if (results.length) goToResult(results[active < 0 ? 0 : active]); }
  });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!contentDialog.open && !searchDialog.open) { searchDialog.showModal(); input.focus(); } } });

  // Frame images are never interpolated or transformed; their original alpha is preserved.
  const heroElement = $('#hero-mascot'); const hero = $('.hero'); const heroButton = $('#hero-create');
  const heroFrames = Array.from({ length: 17 }, (_, i) => `assets/sequence/hero/frame=${i + 1}.png`);
  const frameCache = new Map();
  function preload(url) {
    if (frameCache.has(url)) return frameCache.get(url);
    const img = new Image(); img.src = url; frameCache.set(url, img); return img;
  }
  let heroPosition = 0, heroTarget = 0, heroRaf = 0, heroVisible = true, shownHero = 0;
  function moveHero() {
    heroRaf = 0;
    if (!heroVisible || !media.matches || reducedMotion.matches || document.hidden) return;
    const difference = heroTarget - heroPosition;
    heroPosition += Math.abs(difference) < .025 ? difference : difference * .16;
    const frame = Math.max(0, Math.min(16, Math.round(heroPosition)));
    if (frame !== shownHero) { const cached = preload(heroFrames[frame]); if (cached.complete && cached.naturalWidth) { heroElement.src = heroFrames[frame]; shownHero = frame; } }
    if (Math.abs(heroTarget - heroPosition) > .005) heroRaf = requestAnimationFrame(moveHero);
  }
  function wakeHero() { if (!heroRaf) heroRaf = requestAnimationFrame(moveHero); }
  hero.addEventListener('pointermove', e => {
    if (!media.matches || reducedMotion.matches) return;
    const rect = heroButton.getBoundingClientRect();
    const dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
    const dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
    heroTarget = 16 * Math.max(0, 1 - Math.hypot(dx, dy) / 650); wakeHero();
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { heroTarget = 0; wakeHero(); });
  new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; if (heroVisible) wakeHero(); else { cancelAnimationFrame(heroRaf); heroRaf = 0; } }).observe(hero);
  const warmHero = () => { if (media.matches && !reducedMotion.matches) heroFrames.forEach(preload); };
  if ('requestIdleCallback' in window) requestIdleCallback(warmHero, { timeout: 1500 }); else setTimeout(warmHero, 400);

  const widget = $('#mascot-widget'), idleImage = $('#widget-idle'), hoverImage = $('#widget-hover');
  const series = {
    idle: Array.from({ length: 16 }, (_, i) => `assets/sequence/widget/idle/series=idle, frame=${String(i + 1).padStart(2, '0')}.png`),
    look: Array.from({ length: 24 }, (_, i) => `assets/sequence/widget/look/series=2, frame=${String(i + 1).padStart(2, '0')}.png`),
    hover: Array.from({ length: 9 }, (_, i) => `assets/sequence/widget/hover/series=hover, frame=${String(i + 1).padStart(2, '0')}.png`)
  };
  let widgetTimer = 0, widgetRaf = 0, nextIdle = 'idle', isHover = false;
  function stopWidget() { clearTimeout(widgetTimer); cancelAnimationFrame(widgetRaf); widgetTimer = 0; widgetRaf = 0; }
  function playFrames(frames, img, fps, done) {
    const start = performance.now(); let last = -1;
    const tick = now => {
      const frame = Math.min(frames.length - 1, Math.floor((now - start) / (1000 / fps)));
      if (frame !== last) { img.src = frames[frame]; last = frame; }
      if (frame < frames.length - 1) widgetRaf = requestAnimationFrame(tick);
      else { widgetRaf = 0; if (done) done(); }
    };
    widgetRaf = requestAnimationFrame(tick);
  }
  function scheduleIdle(delay = 5000) {
    if (!media.matches || reducedMotion.matches || isHover || document.hidden) return;
    widgetTimer = setTimeout(() => {
      const key = nextIdle; nextIdle = key === 'idle' ? 'look' : 'idle';
      playFrames(series[key], idleImage, 20, () => scheduleIdle(key === 'idle' ? 6500 : 7500));
    }, delay);
  }
  function enterWidget() {
    if (!media.matches || isHover) return;
    isHover = true; stopWidget(); widget.classList.add('is-hover');
    hoverImage.src = series.hover[0];
    if (!reducedMotion.matches) playFrames(series.hover, hoverImage, 18);
  }
  function leaveWidget() {
    if (widget.matches(':focus-within')) return;
    isHover = false; stopWidget(); widget.classList.remove('is-hover'); idleImage.src = series.idle[0]; scheduleIdle(5000);
  }
  widget.addEventListener('pointerenter', enterWidget);
  widget.addEventListener('pointerleave', leaveWidget);
  widget.addEventListener('focusin', enterWidget);
  widget.addEventListener('focusout', e => { if (!widget.contains(e.relatedTarget)) { isHover = false; stopWidget(); widget.classList.remove('is-hover'); idleImage.src = series.idle[0]; scheduleIdle(); } });
  function updateMotion() {
    stopWidget(); cancelAnimationFrame(heroRaf); heroRaf = 0;
    if (!media.matches || reducedMotion.matches || document.hidden) {
      isHover = false; widget.classList.remove('is-hover'); idleImage.src = series.idle[0]; heroElement.src = heroFrames[0]; heroPosition = heroTarget = shownHero = 0;
    } else { Object.values(series).flat().forEach(preload); warmHero(); scheduleIdle(2500); }
  }
  media.addEventListener('change', updateMotion); reducedMotion.addEventListener('change', updateMotion); document.addEventListener('visibilitychange', updateMotion);
  updateMotion();
})();
