import { storeWhatsapp } from './contacts.js?v=15';
/* Galpão dos Tecidos — catálogo de consulta comercial, sem compra ou valores individuais. */
(() => {
    'use strict';
    const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const simple = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
    const params = new URLSearchParams(location.search);
    const inPreview = params.get('galpao_preview') === '1' && parent !== window && !!params.get('galpao_preview_token');
    const KEY = inPreview ? 'galpao_preview_list_' + params.get('galpao_preview_token') : 'galpao_lista_interesse_v1';
    const storage = () => inPreview ? sessionStorage : localStorage;
    const catalog = () => window.STORE_DATA || { products: [], categories: [], config: {} };
    let list = [];
    try {
        const parsed = JSON.parse(storage().getItem(KEY) || '[]');
        if (Array.isArray(parsed))
            list = parsed.filter(x => typeof x === 'string').slice(0, 200);
    }
    catch { }
    list = [...new Set(list)];
    const available = p => p && p.availability !== 'unavailable';
    function persist() { try {
        storage().setItem(KEY, JSON.stringify(list));
    }
    catch { } renderList(); }
    function toast(message) { const e = $('#toast'); if (!e)
        return; e.textContent = message; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 3800); }
    function product(id) { return catalog().products.find(p => p.id === id); }
    function openDrawer() { const d = $('#cart-drawer'); if (!d)
        return; closeMenu(); closeFilters(); toggleSearch(false); d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); $('#drawer-overlay').hidden = false; document.body.style.overflow = 'hidden'; $('[data-close-cart]', d)?.focus(); }
    function closeDrawer() { const d = $('#cart-drawer'); if (!d)
        return; d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); $('#drawer-overlay').hidden = true; document.body.style.overflow = ''; }
    function renderList() {
        const valid = list.map(id => product(id)).filter(Boolean);
        $$('[data-cart-count]').forEach(x => { x.textContent = valid.length; x.hidden = valid.length === 0; });
        $$('[data-cart-count-text]').forEach(x => x.textContent = valid.length === 1 ? '1 tecido' : valid.length + ' tecidos');
        const content = $('#drawer-items');
        if (content)
            content.innerHTML = valid.length ? valid.map(p => `<article class="interest-line"><a href="produto.html?id=${encodeURIComponent(p.id)}"><img loading="lazy" src="${esc(p.photo_url)}" alt="${esc(p.name)}"></a><div><a class="interest-name" href="produto.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a><span>${p.availability === 'unavailable' ? 'Indisponível no momento' : 'Cores, estampas e valores sob consulta'}</span><button type="button" data-remove-interest="${esc(p.id)}">REMOVER</button></div></article>`).join('') : `<div class="drawer-empty"><h3>Sua lista está vazia.</h3><p>Escolha os tecidos que deseja conhecer. Não é necessário informar cores ou quantidades.</p><a href="catalogo.html">EXPLORAR CATÁLOGO</a></div>`;
        const send = $('[data-send-interest]');
        if (send)
            send.disabled = !valid.some(available);
        const clear = $('[data-clear-interest]');
        if (clear)
            clear.disabled = !valid.length;
        $$('[data-add-interest]').forEach(b => { const active = list.includes(b.dataset.addInterest); if (!b.disabled)
            b.textContent = active ? 'JÁ ESTÁ NA LISTA' : 'ADICIONAR À LISTA'; });
    }
    function add(id) { const p = product(id); if (!available(p)) {
        toast('Este tecido não está disponível para adicionar à lista.');
        return;
    } if (!list.includes(id)) {
        list.push(id);
        persist();
        toast('Tecido adicionado à sua lista.');
    }
    else
        toast('Este tecido já está na sua lista.'); openDrawer(); }
    function makeMessage() {
        const selected = list.map(product).filter(available);
        if (!selected.length)
            return '';
        const numbered = selected.map((p, i) => `${i + 1}. ${p.name}`).join('\n');
        return `Olá! Estive olhando o catálogo do Galpão dos Tecidos e gostaria de consultar a disponibilidade e os valores destes tecidos:\n\n${numbered}\n\nPoderiam informar as cores e estampas disponíveis, os valores e as condições de atacado e varejo?`;
    }
    function sendList() {
        const message = makeMessage();
        if (!message) {
            toast('Adicione um tecido à lista antes de consultar.');
            return;
        }
        const phone = storeWhatsapp(catalog().config);
        if (!/^55\d{10,11}$/.test(phone)) {
            toast('O WhatsApp da loja ainda não foi configurado.');
            return;
        }
        const a = document.createElement('a');
        a.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.append(a);
        a.click();
        a.remove();
        // A lista é preservada para que a consulta possa ser retomada ou reenviada.
    }
    function toggleSearch(open) { const overlay = $('#search-overlay'); if (!overlay)
        return; overlay.hidden = !open; const backdrop = $('#search-backdrop'); if (backdrop)
        backdrop.hidden = !open; $$('[data-open-search]').forEach(b => b.setAttribute('aria-expanded', String(open))); if (open) {
        closeDrawer();
        closeMenu();
        closeFilters();
        $('#global-search')?.focus();
    } }
    function openMenu() { const m = $('#mobile-menu'); if (!m)
        return; closeDrawer(); closeFilters(); toggleSearch(false); m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); $('#drawer-overlay').hidden = false; }
    function closeMenu() { const m = $('#mobile-menu'); m?.classList.remove('open'); m?.setAttribute('aria-hidden', 'true'); if (!$('#cart-drawer')?.classList.contains('open') && !$('#filters')?.classList.contains('open'))
        $('#drawer-overlay').hidden = true; }
    function openFilters() { const f = $('#filters'); if (!f)
        return; closeDrawer(); closeMenu(); toggleSearch(false); f.classList.add('open'); f.setAttribute('aria-hidden', 'false'); $('#filter-toggle')?.setAttribute('aria-expanded', 'true'); $('#drawer-overlay').hidden = false; $('[data-close-filters]', f)?.focus(); }
    function closeFilters() { const f = $('#filters'); const wasOpen = f?.classList.contains('open'); f?.classList.remove('open'); f?.setAttribute('aria-hidden', 'true'); $('#filter-toggle')?.setAttribute('aria-expanded', 'false'); $('#drawer-overlay').hidden = $('#cart-drawer')?.classList.contains('open') !== true && $('#mobile-menu')?.classList.contains('open') !== true; if (wasOpen)
        $('#filter-toggle')?.focus(); }
    function applyFilters() {
        const grid = $('#catalog-grid');
        if (!grid)
            return;
        const cards = $$('[data-product-card]', grid), search = simple($('#catalog-search')?.value ?? new URLSearchParams(location.search).get('q') ?? '');
        const cats = $$('#filters [name="categoria"]:checked').map(x => x.value);
        const subs = $$('#filters [name="subcategoria"]:checked').map(x => x.value);
        const onlyAvailable = $('#filter-available')?.checked;
        let items = cards.filter(card => (!cats.length || cats.includes(card.dataset.category)) && (!subs.length || subs.includes(card.dataset.category + '::' + card.dataset.subcategory)) && (!onlyAvailable || card.dataset.available === 'true') && (!search || simple(card.dataset.search).includes(search)));
        const sort = $('#catalog-sort')?.value || 'featured';
        if (sort === 'name')
            items.sort((a, b) => simple($('.product-name', a)?.textContent).localeCompare(simple($('.product-name', b)?.textContent), 'pt-BR'));
        else if (sort === 'recentes')
            items.sort((a, b) => Number(b.dataset.new === 'true') - Number(a.dataset.new === 'true'));
        else
            items.sort((a, b) => Number(b.dataset.featured === 'true') - Number(a.dataset.featured === 'true'));
        const set = new Set(items);
        cards.forEach(card => card.hidden = !set.has(card));
        items.forEach(card => grid.append(card));
        const count = $('[data-results-count]');
        if (count)
            count.textContent = items.length;
        const empty = $('#empty-results');
        if (empty)
            empty.hidden = items.length > 0;
        const badge = $('.filter-active-count');
        if (badge) {
            const count = cats.length + subs.length + Number(!!onlyAvailable);
            badge.textContent = count;
            badge.hidden = count === 0;
        }
    }
    function searchMatches() {
        const field = $('#global-search'), out = $('#search-matches');
        if (!field || !out)
            return;
        const q = simple(field.value.trim());
        out.hidden = !q;
        if (!q) {
            out.replaceChildren();
            return;
        }
        const items = catalog().products.filter(p => simple(p.name + ' ' + p.description + ' ' + (catalog().categories.find(c => c.id === p.category)?.name || '')).includes(q)).slice(0, 5);
        out.innerHTML = items.length ? '<p class="search-matches-heading">TECIDOS ENCONTRADOS</p><div class="search-matches-grid">' + items.map(p => `<a class="search-match" href="produto.html?id=${encodeURIComponent(p.id)}"><img src="${esc(p.photo_url)}" data-fallback="${esc(p.backup_photo || 'assets/img/hero-tecidos.webp')}" alt="" loading="lazy"><div><strong>${esc(p.name)}</strong><span>Ver detalhes e consultar no WhatsApp</span></div></a>`).join('') + '</div>' : '<p class="search-no-matches">Nenhum tecido encontrado.</p>';
    }
    let heroTimer = null, heroListeners = null;
    function initHero() {
        clearTimeout(heroTimer);
        heroListeners?.abort();
        heroListeners = new AbortController();
        const signal = heroListeners.signal;
        const hero = $('#hero'), slides = $$('[data-hero-slide]', hero || document), dots = $$('[data-hero-dot]', hero || document);
        if (!slides.length)
            return;
        let n = slides.findIndex(s => s.classList.contains('is-active'));
        if (n < 0)
            n = 0;
        const show = index => { n = (index + slides.length) % slides.length; slides.forEach((s, i) => { s.classList.toggle('is-active', i === n); s.setAttribute('aria-hidden', String(i !== n)); }); dots.forEach((s, i) => s.classList.toggle('active', i === n)); clearTimeout(heroTimer); if (slides.length > 1 && !document.hidden) {
            heroTimer = setTimeout(() => show(n + 1), Number(slides[n].dataset.slideDuration) || 6000);
        } };
        dots.forEach((d, i) => d.addEventListener('click', () => show(i), { signal }));
        let start = null;
        hero?.addEventListener('touchstart', e => { start = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true, signal });
        hero?.addEventListener('touchend', e => { if (!start || !e.changedTouches.length)
            return; const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3)
            show(n + (dx < 0 ? 1 : -1)); start = null; }, { passive: true, signal });
        show(n);
    }
    function init() {
        // delegation: mantém ações funcionais quando o painel troca o HTML na prévia.
        document.addEventListener('click', event => {
            const el = event.target.closest('button,a');
            if (!el)
                return;
            if (el.matches('a') && el.closest('#mobile-menu'))
                closeMenu();
            if (el.matches('[data-add-interest]')) {
                event.preventDefault();
                add(el.dataset.addInterest);
            }
            else if (el.matches('[data-remove-interest]')) {
                list = list.filter(id => id !== el.dataset.removeInterest);
                persist();
            }
            else if (el.matches('[data-clear-interest]')) {
                list = [];
                persist();
            }
            else if (el.matches('[data-send-interest]')) {
                sendList();
            }
            else if (el.matches('[data-open-cart]')) {
                event.preventDefault();
                openDrawer();
            }
            else if (el.matches('[data-close-cart]')) {
                closeDrawer();
            }
            else if (el.matches('[data-open-search]')) {
                toggleSearch(true);
            }
            else if (el.matches('[data-close-search]')) {
                toggleSearch(false);
            }
            else if (el.matches('[data-open-menu]')) {
                openMenu();
            }
            else if (el.matches('[data-close-menu]')) {
                closeMenu();
            }
            else if (el.matches('#filter-toggle')) {
                openFilters();
            }
            else if (el.matches('[data-close-filters]')) {
                closeFilters();
            }
            else if (el.matches('#clear-filters,#empty-reset')) {
                $$('#filters input[type="checkbox"]').forEach(c => c.checked = false);
                if ($('#catalog-search'))
                    $('#catalog-search').value = '';
                applyFilters();
            }
            else if (el.matches('[data-gallery-image]')) {
                const main = $('#gallery-primary');
                if (main)
                    main.src = el.dataset.galleryImage;
                $$('[data-gallery-image]').forEach(e => e.classList.toggle('active', e === el));
            }
            else if (el.matches('[data-arrivals-prev],[data-arrivals-next]')) {
                const track = $('#arrivals-track');
                if (track) {
                    const first = $('.product-card', track);
                    const step = (first?.clientWidth || 220) + 15;
                    track.scrollBy({ left: step * (el.matches('[data-arrivals-next]') ? 1 : -1), behavior: 'smooth' });
                }
            }
            else if (el.matches('#back-top'))
                window.scrollTo({ top: 0, behavior: 'smooth' });
            if (el.matches('[data-open-menu],[data-open-search]'))
                event.preventDefault();
        });
        $('#drawer-overlay')?.addEventListener('click', () => { closeDrawer(); closeMenu(); closeFilters(); });
        $('#search-backdrop')?.addEventListener('click', () => toggleSearch(false));
        document.addEventListener('keydown', e => { if (e.key === 'Escape') {
            closeDrawer();
            closeMenu();
            closeFilters();
            toggleSearch(false);
        } });
        $('#global-search')?.addEventListener('input', searchMatches);
        $('#global-search-form')?.addEventListener('submit', e => { const q = $('#global-search')?.value.trim(); if (!q) {
            e.preventDefault();
            return;
        } e.preventDefault(); const url = 'catalogo.html?q=' + encodeURIComponent(q); if (window.galpaoPreviewNavigate)
            window.galpaoPreviewNavigate(url);
        else
            location.href = url; });
        const initialSearch = new URLSearchParams(location.search).get('q') || '';
        if ($('#catalog-search') && initialSearch)
            $('#catalog-search').value = initialSearch;
        $('#catalog-search')?.addEventListener('input', applyFilters);
        $('#catalog-sort')?.addEventListener('change', applyFilters);
        $('#filters')?.addEventListener('change', applyFilters);
        document.addEventListener('error', e => { const el = e.target; if (el instanceof HTMLImageElement && el.dataset.fallback && !el.dataset.fallbackTried) {
            el.dataset.fallbackTried = '1';
            el.src = el.dataset.fallback;
        } }, true);
        window.addEventListener('scroll', () => { const sc = window.scrollY > 40; $('.site-header')?.classList.toggle('is-scrolled', sc); $('#back-top')?.classList.toggle('is-visible', window.scrollY > 300); }, { passive: true });
        document.addEventListener('visibilitychange', () => { if (!document.hidden)
            initHero();
        else
            clearTimeout(heroTimer); });
        window.addEventListener('galpao:rerender', () => { renderList(); applyFilters(); initHero(); });
        renderList();
        applyFilters();
        initHero();
    }
    init();
})();
