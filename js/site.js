(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined';
  const money = (n) => n ? n.toLocaleString('ru-RU').replace(/ |,/g, ' ') + ' so‘m' : '';
  const CAT = { joynamoz: 'Joynamoz', gilam: 'Gilam', hadya: 'Hadya to‘plami' };
  const tgLink = (v) => v ? (/^https?:/.test(v) ? v : 'https://t.me/' + v.replace(/^@|^t\.me\//, '')) : '';
  const igLink = (v) => v ? (/^https?:/.test(v) ? v : 'https://instagram.com/' + v.replace(/^@/, '')) : '';

  let S = {}, P = [], STATIC = false;
  $('#year').textContent = new Date().getFullYear();

  // ---------- smooth scroll ----------
  let lenis;
  if (!reduce && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); $('.top').classList.remove('open'); $('.menu-btn').setAttribute('aria-expanded', 'false');
    lenis ? lenis.scrollTo(t, { offset: -70 }) : t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  // header
  const top = $('.top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('.menu-btn').addEventListener('click', (e) => { const o = top.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); });

  // ---------- HERO: tong otishi + chok chizilishi ----------
  function buildStitches() {
    const svg = $('.stitches'); const NS = 'http://www.w3.org/2000/svg';
    // ravoq chizig'i (clipPath bilan bir xil shakl, 7% ichkarida)
    const k = 0.9, ox = 5, oy = 7, W = 100, H = 140;
    const pt = (x, y) => `${(ox + x * W * k).toFixed(2)},${(oy + y * (H - oy - 6)).toFixed(2)}`;
    const d = `M${pt(0, 1)} L${pt(0, .36)} C${pt(0, .2)} ${pt(.26, .13)} ${pt(.42, .06)} Q${pt(.47, .04)} ${pt(.5, 0)} Q${pt(.53, .04)} ${pt(.58, .06)} C${pt(.74, .13)} ${pt(1, .2)} ${pt(1, .36)} L${pt(1, 1)}`;
    const path = document.createElementNS(NS, 'path'); path.setAttribute('d', d); path.setAttribute('fill', 'none');
    svg.appendChild(path);
    const len = path.getTotalLength(), step = 4.2, out = [];
    for (let l = 0; l <= len; l += step) {
      const p = path.getPointAtLength(l), u = document.createElementNS(NS, 'use');
      u.setAttribute('href', '#x'); u.setAttribute('x', p.x - 1.6); u.setAttribute('y', p.y - 1.6); u.setAttribute('width', 3.2); u.setAttribute('height', 3.2);
      svg.appendChild(u); out.push(u);
    }
    path.remove();
    return out;
  }
  const stitches = buildStitches();

  function heroIntro() {
    const img = $('.hero-img'), dawn = $('.dawn'), copy = $$('.hero-copy > *');
    if (!hasGsap || reduce) {
      img.style.filter = 'none'; img.style.transform = 'none'; dawn.style.transform = 'none'; dawn.style.opacity = '.45';
      stitches.forEach((s) => (s.style.opacity = 1)); return;
    }
    // chok ikki tomondan bir vaqtda, pastdan yuqoriga qarab tikiladi
    const half = Math.ceil(stitches.length / 2);
    const left = stitches.slice(0, half), right = stitches.slice(half).reverse();
    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
    tl.from(copy, { y: 26, opacity: 0, duration: 1, stagger: .09 }, 0.15)
      .to(dawn, { yPercent: -70, duration: 2.4, ease: 'power1.inOut' }, 0.1)
      .to(img, { filter: 'brightness(1) saturate(1)', scale: 1, duration: 2.6, ease: 'power2.inOut' }, 0.3)
      .to(left, { opacity: 1, duration: .25, stagger: { each: 1.5 / half } }, 0.6)
      .to(right, { opacity: 1, duration: .25, stagger: { each: 1.5 / half } }, 0.6)
      .to(dawn, { opacity: .45, duration: 1.2 }, 2.3);
    gsap.to('.hero-arch', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  // ---------- usta bosqichlari ----------
  function craftSteps() {
    const steps = $$('.step'), imgs = $$('.step-media img');
    const set = (i) => { steps.forEach((s, j) => s.classList.toggle('is-active', i === j)); imgs.forEach((m, j) => m.classList.toggle('is-active', i === j)); };
    if (hasGsap) steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 62%', end: 'bottom 62%', onToggle: (e) => e.isActive && set(i) }));
    else steps.forEach((s, i) => s.addEventListener('mouseenter', () => set(i)));
  }

  // ---------- ma'lumotni joylash ----------
  function fillSettings() {
    $$('[data-s]').forEach((el) => { const v = S[el.dataset.s]; if (v) el.textContent = v; });
    const hp = P.find((p) => String(p.id) === String(S.hero_product_id)) || P.find((p) => p.featured);
    if (hp?.images[0]) $('.hero-img').src = hp.images[0].url;
    const g = $('#giftGallery');
    g.innerHTML = (S.gift_images || []).map((u) => `<img src="${esc(u)}" alt="Al Fajr hadya qadog‘i" loading="lazy">`).join('');
    const rows = [];
    if (S.phone) rows.push(['Telefon', `<a href="tel:${esc(S.phone.replace(/[^\d+]/g, ''))}">${esc(S.phone)}</a>`]);
    if (S.phone2) rows.push(['Qo‘shimcha raqam', `<a href="tel:${esc(S.phone2.replace(/[^\d+]/g, ''))}">${esc(S.phone2)}</a>`]);
    if (S.telegram) rows.push(['Telegram', `<a href="${esc(tgLink(S.telegram))}" target="_blank" rel="noopener">@${esc(S.telegram.replace(/^@|.*t\.me\//, ''))}</a>`]);
    if (S.instagram) rows.push(['Instagram', `<a href="${esc(igLink(S.instagram))}" target="_blank" rel="noopener">@${esc(S.instagram.replace(/^@|.*instagram\.com\//, ''))}</a>`]);
    if (S.address) rows.push(['Manzil', S.map_url ? `<a href="${esc(S.map_url)}" target="_blank" rel="noopener">${esc(S.address)}</a>` : esc(S.address)]);
    if (S.hours) rows.push(['Ish vaqti', esc(S.hours)]);
    if (S.delivery) rows.push(['Yetkazib berish', esc(S.delivery)]);
    $('#contactList').innerHTML = rows.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('');
  }

  let cat = 'all';
  function renderGrid() {
    const list = P.filter((p) => cat === 'all' || p.category === cat);
    const grid = $('#grid');
    if (!list.length) { grid.innerHTML = '<p class="empty">Bu turkumda hozircha mahsulot yo‘q. Boshqa turkumni tanlang yoki buyurtma qoldiring.</p>'; return; }
    grid.innerHTML = list.map((p) => `
      <button class="item${p.status === 'sold' ? ' sold' : ''}" data-id="${p.id}" aria-label="${esc(p.name)}: batafsil">
        <div class="pic">${p.images[0] ? `<img src="${esc(p.images[0].url)}" alt="${esc(p.name)}" loading="lazy">` : ''}
          ${p.status === 'sold' ? '<span class="badge">Sotildi</span>' : ''}${p.flat ? '<span class="b3d">3D</span>' : ''}</div>
        <div class="cap"><h3>${esc(p.name)}</h3><span class="price">${p.price ? money(p.price) : 'Narxini so‘rang'}</span></div>
      </button>`).join('');
    if (hasGsap && !reduce) gsap.from('#grid .item', { opacity: 0, y: 24, duration: .6, stagger: .05, ease: 'power2.out', clearProps: 'all' });
  }
  $$('.filters button').forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.cat; $$('.filters button').forEach((x) => x.setAttribute('aria-selected', x === b)); renderGrid();
  }));
  $('#grid').addEventListener('click', (e) => { const it = e.target.closest('.item'); if (it) openDrawer(+it.dataset.id); });

  // ---------- mahsulot oynasi ----------
  const dlg = $('#drawer');
  let current = null, viewer = null, viewerP = null;
  function setView(v) {
    $$('.d-view button').forEach((b) => b.setAttribute('aria-selected', b.dataset.view === v));
    $('#dPhoto').hidden = v !== 'photo'; $('#dThumbs').hidden = v !== 'photo'; $('#d3d').hidden = v !== '3d';
    if (v === '3d' && current?.flat) open3D(current.flat);
  }
  function open3D(url) {
    const load = $('#d3dLoad'); load.hidden = false; load.textContent = '3D yuklanmoqda…';
    viewerP ||= import('./rug3d.js' + (window.AF_V ? '?v=' + window.AF_V : '')).then((m) => (viewer = m.createRugViewer($('#d3d'))));
    viewerP.then((v) => v.load(url)).then(() => (load.hidden = true))
      .catch(() => { load.textContent = '3D ko‘rinishni ochib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.'; viewerP = null; });
  }
  $$('.d-view button').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  $('#dReplay').addEventListener('click', () => viewer?.replay());
  $('#dPhoto').addEventListener('click', (e) => {
    const box = e.currentTarget, img = $('img', box);
    if (box.classList.toggle('zoom')) { const r = img.getBoundingClientRect(); img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; }
  });

  function openDrawer(id, { push = true } = {}) {
    const p = P.find((x) => x.id === id); if (!p) return;
    current = p;
    $('#dTitle').textContent = p.name;
    $('#dPrice').innerHTML = p.status === 'sold' ? 'Sotildi. O‘xshashini buyurtma qilish mumkin'
      : p.price ? money(p.price) + (p.old_price ? ` <s>${money(p.old_price)}</s>` : '') : 'Narxini so‘rang';
    const tags = p.status === 'sold' ? ['<li class="sold">Sotilgan</li>'] : [];
    tags.push('<li>Yagona nusxa</li>', '<li>100% tabiiy teri</li>', '<li>Qo‘l choki</li>');
    if (p.flat) tags.push('<li>3D ko‘rish mumkin</li>');
    $('#dTags').innerHTML = tags.join('');
    const specs = [['Turkum', CAT[p.category]], ['O‘lchami', p.size || 'So‘rang, aniq o‘lchab aytamiz'], ['Material', p.material],
      ['Qadoq', 'Hadya qadog‘ida, tabrik kartasi bilan'], ['Parvarish', S.care_text], ['Yetkazib berish', S.delivery]].filter((r) => r[1]);
    $('#dSpecs').innerHTML = specs.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('');
    $('#dDesc').textContent = p.description || '';
    $('#dNote').textContent = '';
    const main = $('#dMain'), th = $('#dThumbs'), ph = $('#dPhoto');
    const show = (i) => { ph.classList.remove('zoom'); main.src = p.images[i]?.url || ''; main.alt = `${p.name}, ${i + 1}-rasm`; $$('button', th).forEach((b, j) => b.setAttribute('aria-current', i === j)); };
    th.innerHTML = p.images.length > 1 ? p.images.map((im, i) => `<button aria-label="${i + 1}-rasm"><img src="${esc(im.url)}" alt=""></button>`).join('') : '';
    $$('button', th).forEach((b, i) => b.addEventListener('click', () => show(i)));
    show(0);
    $('#v3dBtn').hidden = !p.flat;
    setView('photo');
    const tg = $('#dTg');
    if (S.telegram) { tg.hidden = false; tg.href = tgLink(S.telegram); } else tg.hidden = true;
    $('#dOrder').onclick = (e) => {
      e.preventDefault(); $('#productSelect').value = String(p.id); closeDrawer();
      setTimeout(() => { const t = $('#buyurtma'); lenis ? lenis.scrollTo(t, { offset: -70 }) : t.scrollIntoView(); $('#orderForm [name=name]').focus({ preventScroll: true }); }, 250);
    };
    if (push) history.replaceState(null, '', '#joynamoz-' + p.id);
    if (!dlg.open) {
      dlg.showModal(); lenis?.stop();
      if (hasGsap && !reduce) gsap.fromTo(dlg, { xPercent: 100 }, { xPercent: 0, duration: .55, ease: 'power3.out' });
    }
    dlg.scrollTop = 0;
  }
  function closeDrawer() {
    const done = () => { dlg.close(); lenis?.start(); current = null; if (location.hash.startsWith('#joynamoz-')) history.replaceState(null, '', location.pathname + location.search); };
    hasGsap && !reduce ? gsap.to(dlg, { xPercent: 100, duration: .35, ease: 'power2.in', onComplete: done }) : done();
  }
  $('.drawer .close').addEventListener('click', closeDrawer);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeDrawer(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDrawer(); });
  $('#dShare').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#joynamoz-' + current.id;
    try {
      if (navigator.share) await navigator.share({ title: current.name + ' — Al Fajr', url });
      else { await navigator.clipboard.writeText(url); $('#dNote').textContent = 'Havola nusxalandi.'; }
    } catch {}
  });

  // ---------- savollar ----------
  function renderFaq() {
    const blocks = String(S.faq || '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    const sec = $('#savollar');
    if (!blocks.length) { sec.hidden = true; return; }
    $('#faqList').innerHTML = blocks.map((b) => { const [q, ...a] = b.split('\n'); return `<details><summary>${esc(q)}</summary><p>${esc(a.join(' '))}</p></details>`; }).join('');
  }

  // telefonda pastki tugma: bosh ekrandan o'tgach chiqadi, buyurtma bo'limida yashirinadi
  const fab = $('#fab');
  const fabCheck = () => { const o = $('#buyurtma').getBoundingClientRect(); fab.classList.toggle('show', scrollY > innerHeight * .8 && o.top > innerHeight * .6); };
  addEventListener('scroll', fabCheck, { passive: true });

  // ---------- buyurtma formasi ----------
  $('#orderForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget, msg = $('.form-msg', f), btn = $('button[type=submit]', f);
    const data = Object.fromEntries(new FormData(f));
    msg.className = 'form-msg wide';
    if (data.name.trim().length < 2) { msg.textContent = 'Ismingizni yozing.'; msg.classList.add('err'); f.name.focus(); return; }
    if (data.phone.replace(/\D/g, '').length < 9) { msg.textContent = 'Telefon raqamini to‘liq yozing, masalan +998 90 123 45 67.'; msg.classList.add('err'); f.phone.focus(); return; }
    if (STATIC) {
      // serversiz saytda: tayyor xabar bilan Telegram yoki telefon ochiladi
      const pname = P.find((p) => String(p.id) === data.product_id)?.name;
      const text = `Assalomu alaykum! Ismim ${data.name.trim()}, telefonim ${data.phone.trim()}.` + (pname ? ` “${pname}” joynamozi qiziqtirdi.` : '') + (data.message.trim() ? ` ${data.message.trim()}` : '');
      if (S.telegram) {
        try { await navigator.clipboard.writeText(text); } catch {}
        open(tgLink(S.telegram), '_blank', 'noopener');
        msg.textContent = 'Telegram ochildi. Xabaringiz nusxalandi: chatga qo‘yib yuboring.'; msg.classList.add('ok');
      } else if (S.phone) {
        location.href = 'tel:' + S.phone.replace(/[^\d+]/g, '');
        msg.textContent = `Qo‘ng‘iroq qiling: ${S.phone}`; msg.classList.add('ok');
      } else {
        msg.textContent = `Instagram orqali yozing: @${(S.instagram || 'alfajr_premium').replace(/^@/, '')}`; msg.classList.add('ok');
        open(igLink(S.instagram || 'alfajr_premium'), '_blank', 'noopener');
      }
      return;
    }
    btn.disabled = true; btn.textContent = 'Yuborilmoqda…';
    try {
      const r = await fetch('api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      f.reset(); msg.textContent = `So‘rov yuborildi. ${S.hours ? 'Ish vaqtida (' + S.hours + ')' : 'Tez orada'} qo‘ng‘iroq qilamiz.`; msg.classList.add('ok');
    } catch (err) {
      msg.textContent = err.message || 'Internet aloqasini tekshirib, qayta yuboring.'; msg.classList.add('err');
    } finally { btn.disabled = false; btn.textContent = 'So‘rov yuborish'; }
  });

  // ---------- start ----------
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  heroIntro();
  craftSteps();
  // lokal serverda /api/site, GitHub Pages'da esa data/site.json o'qiladi
  const loadStatic = () => { STATIC = true; return fetch('data/site.json?v=' + (window.AF_V || Date.now()), { cache: 'no-cache' }).then((r) => r.json()); };
  (window.AF_STATIC ? loadStatic() : fetch('api/site').then((r) => { if (!r.ok) throw 0; return r.json(); }).catch(loadStatic))
    .then((j) => {
    S = j.settings; P = j.products;
    fillSettings(); renderGrid(); renderFaq();
    const m = location.hash.match(/^#joynamoz-(\d+)$/); if (m) openDrawer(+m[1], { push: false });
    $('#productSelect').insertAdjacentHTML('beforeend', P.filter((p) => p.status === 'available').map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join(''));
    if (hasGsap) ScrollTrigger.refresh();
  }).catch(() => { $('#grid').innerHTML = '<p class="empty">Kolleksiyani yuklab bo‘lmadi. Sahifani yangilang.</p>'; });
})();
