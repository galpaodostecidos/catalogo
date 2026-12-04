import { instagramProfile, storeWhatsapp } from './contacts.js?v=15';
/* Catálogo comercial público. Nenhum preço, quantidade ou variante é lido/exibido. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (value, fallback = '') => { try {
    if (typeof value !== 'string' || !value.trim())
        return fallback;
    const u = new URL(value, document.baseURI);
    return (u.protocol === 'https:' || (u.protocol === 'http:' && u.origin === location.origin)) ? u.href : fallback;
}
catch {
    return fallback;
} };
const productHref = p => 'produto.html?id=' + encodeURIComponent(p.id);
const categoryHref = c => 'catalogo.html?categoria=' + encodeURIComponent(c.id);
const imageFallback = 'assets/img/hero-tecidos.webp';
const backupSlugs = new Set(['alfaiataria', 'linho', 'linhocell', 'duna', 'tricoline', 'crepe', 'tela', 'chifon', 'chiffon', 'malha-hering', 'malha-suplex', 'malha-canelada', 'malha', 'jeans', 'crepe-misto', 'tecido-infantil', 'crepe-bordado', 'helanca', 'forro', 'dray-frit', 'cetim', 'seda', 'oxford-liso', 'oxford-estampado']);
const localFabricBackup = (p) => { const slug = (p.slug || '').replace(/[^a-z0-9-]/g, ''); return backupSlugs.has(slug) ? `assets/img/tecidos/${slug === 'chiffon' ? 'chifon' : slug}.webp` : imageFallback; };
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const statusText = { available: 'Disponível', consultation: 'Disponibilidade sob consulta', unavailable: 'Indisponível' };
function availability(p) { return ['available', 'consultation', 'unavailable'].includes(p.availability) ? p.availability : 'consultation'; }
export function normalizeStore(raw) {
    const categories = (raw.categories || []).filter(c => c.active === true).map(c => ({ id: String(c.id), name: String(c.name || ''), slug: c.slug || '', description: c.description || '', imageUrl: safeUrl(c.imageUrl), order: Number(c.order) || 0, subcategories: (c.subcategories || []).map(s => typeof s === 'string' ? { id: s.toLowerCase(), name: s } : s) })).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'pt-BR'));
    const valid = new Set(categories.map(c => c.id));
    const products = (raw.products || []).filter(p => p.status === 'published' && valid.has(p.categoryId)).map(p => ({
        id: String(p.id), name: String(p.name || ''), slug: p.slug || '', category: p.categoryId, subcategoryId: p.subcategoryId || '', description: p.description || '', details: p.details || '', unit: p.unit || '', availability: availability(p), photo_url: safeUrl(p.imageUrl, imageFallback), backup_photo: localFabricBackup(p), images: [safeUrl(p.imageUrl, imageFallback), ...(Array.isArray(p.imageUrls) ? p.imageUrls : []).map(u => safeUrl(u)).filter(Boolean)], featured: !!p.featured, new: !!p.newArrival, order: Number(p.order) || 0, seoTitle: p.seoTitle || '', seoDescription: p.seoDescription || ''
    })).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'pt-BR'));
    const contents = Object.fromEntries((raw.contents || []).map(c => [c.id, c]));
    return { config: raw.settings || {}, categories: categories.filter(c => products.some(p => p.category === c.id)), products, banners: (raw.banners || []).filter(x => x.active === true).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)), contents };
}
function card(p, categories, carousel = false) {
    const c = categories.find(x => x.id === p.category);
    const label = p.availability === 'unavailable' ? 'INDISPONÍVEL' : p.new ? 'NOVIDADE' : p.featured ? 'DESTAQUE' : '';
    const href = productHref(p);
    return `<article class="product-card ${carousel ? 'carousel-product' : ''}" data-product-card data-product-id="${esc(p.id)}" data-category="${esc(p.category)}" data-subcategory="${esc(p.subcategoryId)}" data-available="${p.availability !== 'unavailable'}" data-new="${p.new}" data-featured="${p.featured}" data-search="${esc([p.name, c?.name || '', p.description].join(' '))}">
 <div class="product-image"><a href="${href}" aria-label="Ver ${esc(p.name)}"><img src="${esc(p.photo_url)}" data-fallback="${esc(p.backup_photo)}" loading="lazy" width="840" height="960" alt="${esc(p.name)}"></a>${label ? `<span class="tag ${p.availability === 'unavailable' ? 'tag-sold' : ''}">${label}</span>` : ''}</div>
 <div class="product-info"><span class="catalog-card-category">${esc(c?.name || 'Tecidos')}</span><a class="product-name" href="${href}">${esc(p.name)}</a><span class="catalog-card-status">${esc(statusText[p.availability])}</span><div class="catalog-card-actions"><a class="catalog-details-link" href="${href}">VER DETALHES ${arrow}</a><button type="button" class="catalog-add-btn" data-add-interest="${esc(p.id)}" ${p.availability === 'unavailable' ? 'disabled' : ''}>${p.availability === 'unavailable' ? 'INDISPONÍVEL' : 'ADICIONAR À LISTA'}</button></div></div></article>`;
}
function renderHero(store) {
    const hero = $('#hero');
    if (!hero)
        return;
    if (hero._galpaoInitialMarkup === undefined)
        hero._galpaoInitialMarkup = hero.innerHTML;
    if (!store.banners.length) {
        if (hero._galpaoBannerMarkup !== undefined) {
            hero.innerHTML = hero._galpaoInitialMarkup;
            delete hero._galpaoBannerMarkup;
        }
        const kicker = $('.hero-slide.is-active .hero-kicker', hero);
        if (kicker && store.contents?.home?.heroLabel)
            kicker.textContent = store.contents.home.heroLabel;
        return;
    }
    const home = store.contents.home || {};
    const slides = store.banners.map((b, i) => {
        const url = String(b.buttonUrl || '/catalogo.html');
        const href = url.startsWith('https://') ? url : url.startsWith('/') ? url.slice(1) : url.startsWith('catalogo.html') ? url : 'catalogo.html';
        const img = safeUrl(b.imageUrl, imageFallback), mobile = safeUrl(b.mobileImageUrl);
        return `<div class="hero-slide ${i === 0 ? 'is-active' : ''}" data-hero-slide aria-hidden="${i !== 0}" data-slide-duration="${Math.min(30, Math.max(3, Number(b.duration) || 6)) * 1000}"><picture>${mobile ? `<source media="(max-width: 700px)" srcset="${esc(mobile)}">` : ''}<img src="${esc(img)}" alt="${esc(b.title || 'Tecidos')}" data-fallback="${imageFallback}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></picture><div class="hero-shade"></div><div class="hero-center"><span class="hero-kicker">${esc(b.eyebrow || home.heroLabel || 'GALPÃO DOS TECIDOS')}</span><${i ? 'h2' : 'h1'}>${esc(b.title || 'Descubra nossos tecidos')}</${i ? 'h2' : 'h1'}><a class="hero-cta" href="${esc(href)}">${esc(b.buttonText || 'VER CATÁLOGO')}</a></div></div>`;
    }).join('');
    const markup = slides + (store.banners.length > 1 ? `<div class="hero-dots">${store.banners.map((_, i) => `<button type="button" data-hero-dot="${i}" class="${i === 0 ? 'active' : ''}" aria-label="Ver banner ${i + 1}"><span></span></button>`).join('')}</div>` : '');
    if (hero._galpaoBannerMarkup !== markup) {
        hero.innerHTML = markup;
        hero._galpaoBannerMarkup = markup;
    }
}
function instagramWidget(value) { try {
    const u = new URL(String(value || ''));
    if (u.protocol === 'https:' && ['snapwidget.com', 'www.snapwidget.com'].includes(u.hostname) && /^\/embed\/\d+\/?$/.test(u.pathname))
        return 'https://snapwidget.com' + u.pathname;
}
catch { } return ''; }
function renderInstagram(store) {
    const cfg = store.config || {}, data = store.contents.instagram || {}, profile = instagramProfile(cfg.instagram), section = $('#instagram'), gallery = $('#instagram-carousel'), host = $('#instagram-live');
    $$('[data-instagram-profile]').forEach(a => { if (a.classList.contains('instagram-profile')) {
        a.hidden = !profile;
        a.textContent = profile?.name || '';
    } a.href = profile?.href || 'index.html#instagram'; if (profile) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
    }
    else
        a.removeAttribute('target'); });
    if (!section || !gallery || !host)
        return;
    $('h2', section).textContent = data.title || 'INSTAGRAM';
    // O @ é sempre o perfil salvo em Configurações, nunca um texto solto.
    const subtitle = $('.instagram-subtitle', section);
    const description = String(data.subtitle ?? 'Acompanhe novidades, tecidos e inspirações da nossa loja.').trim();
    if (subtitle) {
        const isHandle = /^@[a-zA-Z0-9._]+$/.test(description);
        subtitle.textContent = isHandle ? '' : description;
        subtitle.hidden = isHandle || !description;
    }
    const feed = profile ? instagramWidget(data.feedUrl) : '';
    const signature = JSON.stringify([feed, profile?.href, data.images]);
    if (host.dataset.signature === signature)
        return;
    host.dataset.signature = signature;
    if (!gallery.dataset.initialMarkup)
        gallery.dataset.initialMarkup = gallery.innerHTML;
    const photos = Array.isArray(data.images) ? data.images.map(x => safeUrl(x)).filter(Boolean) : [];
    gallery.innerHTML = photos.length ? photos.map(u => `<div class="instagram-shot"><img src="${esc(u)}" loading="lazy" alt="Inspiração em tecidos"></div>`).join('') : gallery.dataset.initialMarkup;
    // As fotografias editoriais levam ao perfil, não a uma publicação inexistente.
    for (const shot of $$('.instagram-shot', gallery)) {
        if (!profile)
            continue;
        const link = document.createElement('a');
        link.className = shot.className;
        link.href = profile.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', 'Visitar ' + profile.name + ' no Instagram');
        link.append(...shot.childNodes);
        shot.replaceWith(link);
    }
    host.hidden = !feed;
    gallery.hidden = false;
    if (!feed) {
        host.replaceChildren();
        return;
    }
    const showConsent = () => { host.innerHTML = '<div class="instagram-consent"><strong>Direto do nosso Instagram</strong><p>Veja as publicações recentes. O conteúdo é fornecido pelo SnapWidget e só será carregado com sua autorização.</p><button type="button" data-load-instagram>VER PUBLICAÇÕES</button></div>'; host.querySelector('[data-load-instagram]').addEventListener('click', () => { const frame = document.createElement('iframe'); frame.src = feed; frame.title = 'Publicações do Instagram de ' + profile.name; frame.loading = 'lazy'; frame.referrerPolicy = 'strict-origin-when-cross-origin'; frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'); host.replaceChildren(frame); const controls = document.createElement('div'); controls.className = 'instagram-live-actions'; controls.innerHTML = `<a href="${esc(profile.href)}" target="_blank" rel="noopener noreferrer">Ver perfil ${esc(profile.name)}</a><button type="button">OCULTAR PUBLICAÇÕES</button>`; controls.querySelector('button').addEventListener('click', showConsent); host.append(controls); }); };
    showConsent();
}
function renderHome(store) {
    renderHero(store);
    const home = store.contents.home || {};
    const arrival = $('#arrivals-track');
    if (arrival) {
        const items = store.products.filter(p => p.featured || p.new).slice(0, 12);
        arrival.innerHTML = (items.length ? items : store.products.slice(0, 8)).map(p => card(p, store.categories, true)).join('') || '<p class="catalog-empty-note">Conheça os tecidos em nosso catálogo.</p>';
        const hd = $('.arrivals-head');
        if (hd) {
            if ($('.eyebrow', hd))
                $('.eyebrow', hd).textContent = home.arrivalsEyebrow || 'CATÁLOGO DE TECIDOS';
            if ($('h2', hd))
                $('h2', hd).textContent = home.arrivalsTitle || 'CONHEÇA NOSSOS TECIDOS';
            if ($('p', hd))
                $('p', hd).textContent = home.arrivalsDescription || 'Escolha seus tecidos e consulte cores, estampas e valores com nossa equipe.';
        }
    }
    const catgrid = $('#categorias .categories-grid');
    if (catgrid)
        catgrid.innerHTML = store.categories.map(c => `<a class="category-tile" href="${categoryHref(c)}"><img src="${esc(c.imageUrl || imageFallback)}" data-fallback="${imageFallback}" loading="lazy" alt="${esc(c.name)}"><span class="category-tile-label">${esc(c.name)}</span></a>`).join('') || '<p>Conheça todas as categorias no catálogo.</p>';
    const catTitle = $('#categorias h2');
    if (catTitle && home.categoriesTitle)
        catTitle.textContent = home.categoriesTitle;
    const loc = store.contents.location || {}, cfg = store.config || {}, locInfo = $('#nossa-loja .home-location-info');
    if (locInfo) {
        if ('eyebrow' in loc && $('.eyebrow', locInfo))
            $('.eyebrow', locInfo).textContent = loc.eyebrow;
        if ('title' in loc && $('h2', locInfo))
            $('h2', locInfo).textContent = loc.title;
        if ('description' in loc && $('p', locInfo))
            $('p', locInfo).textContent = loc.description;
        const hint = $('.home-location-hint', locInfo);
        if (hint)
            hint.textContent = 'Referência: ' + (loc.reference || cfg.reference || '');
        const btn = $('.location-button', locInfo);
        if (btn) {
            btn.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([cfg.address, cfg.city, cfg.state, 'Brasil'].filter(Boolean).join(', '));
            if ('buttonText' in loc) {
                const text = [...btn.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
                if (text)
                    text.textContent = loc.buttonText + ' ';
            }
        }
    }
    // Chamada geral (sem preços por produto). Pode ser editada e desativada limpando o campo.
    let promo = $('#catalog-promo');
    if (!promo && $('#hero')) {
        promo = document.createElement('section');
        promo.id = 'catalog-promo';
        promo.className = 'catalog-promo';
        $('#hero').insertAdjacentElement('afterend', promo);
    }
    if (promo) {
        const txt = home.promoText === undefined ? 'Tecidos selecionados a partir de R$ 5,00' : String(home.promoText ?? '');
        promo.hidden = !txt.trim();
        promo.innerHTML = txt.trim() ? `<div class="promo-inner"><div><span class="eyebrow">ATACADO E VAREJO</span><h2>${esc(txt)}</h2><p>${esc(home.promoDisclaimer || 'Em produtos selecionados. Consulte preços e disponibilidade pelo WhatsApp.')}</p></div><a class="btn btn-dark" href="catalogo.html">EXPLORAR CATÁLOGO ${arrow}</a></div>` : '';
    }
}
function renderFilters(store) {
    const filters = $('#filters');
    if (!filters)
        return;
    const categories = $('[data-categories-filter]', filters);
    if (categories) {
        categories.innerHTML = store.categories.map(c => `<label class="checkbox-filter"><input name="categoria" type="checkbox" value="${esc(c.id)}"><span>${esc(c.name)}</span></label>`).join('');
    }
    const subs = $('[data-subcategories-filter]', filters);
    if (subs)
        subs.innerHTML = store.categories.flatMap(c => c.subcategories.map(s => `<label class="checkbox-filter"><input name="subcategoria" type="checkbox" value="${esc(c.id + '::' + s.id)}"><span>${esc(s.name)}</span></label>`)).join('');
}
function renderCatalog(store) {
    const grid = $('#catalog-grid');
    if (!grid)
        return;
    const params = new URLSearchParams(location.search), categoryId = params.get('categoria') || store.categories.find(c => c.slug === params.get('categoriaSlug'))?.id;
    const category = store.categories.find(c => c.id === categoryId);
    // Os grupos são apresentados apenas no filtro lateral; todos os tecidos continuam acessíveis.
    let items = store.products;
    if (location.pathname.endsWith('ofertas.html'))
        items = items.filter(p => p.featured || p.new);
    // Não removemos tecidos da grade; o filtro lateral controla quais ficam visíveis.
    grid.innerHTML = items.map(p => card(p, store.categories)).join('');
    const intro = $('.catalog-intro'), txt = store.contents.catalog || {};
    if (intro) {
        const title = $('h1', intro), description = $('p', intro);
        if (category) {
            if (title)
                title.textContent = category.name;
            if (description)
                description.textContent = category.description || 'Escolha seus tecidos e consulte nossa equipe.';
            setPageMetadata(category.name + ' | Galpão dos Tecidos', category.description || `Conheça os tecidos da categoria ${category.name} e consulte a loja pelo WhatsApp.`);
        }
        else if (location.pathname.endsWith('ofertas.html')) {
            if (title)
                title.textContent = txt.offersTitle || 'Tecidos em destaque';
            if (description)
                description.textContent = 'Uma seleção de tecidos para conhecer e consultar pelo WhatsApp.';
        }
        else {
            if (title)
                title.textContent = txt.catalogTitle || 'Todos os tecidos';
            if (description)
                description.textContent = txt.catalogDescription || 'Explore o catálogo e monte sua lista de interesse.';
        }
    }
    renderFilters(store);
    if (category) {
        const box = $$('[name="categoria"]', document).find(el => el.value === category.id);
        if (box)
            box.checked = true;
    }
    const count = $('[data-results-count]');
    if (count)
        count.textContent = items.length;
    const empty = $('#empty-results');
    if (empty)
        empty.hidden = items.length > 0;
}
// SEO básico gerado a partir dos conteúdos que o lojista já cadastra.
function setPageMetadata(title, description) {
    const normalized = String(description || '').replace(/\s+/g, ' ').trim();
    const summary = normalized.length > 160 ? normalized.slice(0, 157).trimEnd() + '…' : normalized;
    document.title = title;
    for (const [selector, value] of [
        ['meta[name="description"]', summary],
        ['meta[property="og:title"]', title],
        ['meta[property="og:description"]', summary]
    ]) {
        const meta = $(selector);
        if (meta) meta.content = value;
    }
}
function renderProduct(store) {
    const target = $('[data-product-detail]');
    if (!target)
        return;
    const q = new URLSearchParams(location.search), p = store.products.find(x => x.id === q.get('id') || (q.has('slug') && x.slug === q.get('slug'))), related = $('.related-products');
    if (!p) {
        target.innerHTML = '<div class="catalog-empty-note"><h1>Tecido não encontrado.</h1><p>Este item não está publicado no catálogo.</p><a href="catalogo.html" class="btn btn-dark">VER CATÁLOGO</a></div>';
        if (related)
            related.hidden = true;
        return;
    }
    const cat = store.categories.find(c => c.id === p.category), pictures = [...new Set(p.images.filter(Boolean))].slice(0, 13);
    target.dataset.productDetail = p.id;
    const images = pictures.map((url, i) => `<button type="button" class="gallery-thumb ${i === 0 ? 'active' : ''}" data-gallery-image="${esc(url)}" aria-label="Ver foto ${i + 1}"><img src="${esc(url)}" data-fallback="${esc(p.backup_photo)}" loading="lazy" alt="${esc(p.name)}"></button>`).join('');
    const phone = storeWhatsapp(store.config);
    const message = `Olá! Vi o tecido ${p.name} no catálogo do Galpão dos Tecidos. Poderiam me informar cores, estampas, disponibilidade e valores?`;
    const url = /^55\d{10,11}$/.test(phone) ? 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message) : '';
    const available = p.availability !== 'unavailable';
    const unit = { metro: 'Metro', quilo: 'Quilo', ambos: 'Metro e quilo', corte: 'Corte' }[p.unit] || 'A confirmar';
    target.innerHTML = `<nav class="breadcrumbs" aria-label="Você está aqui"><a href="index.html">Início</a><span>/</span><a href="catalogo.html">Tecidos</a><span>/</span><a href="${categoryHref(cat || { id: p.category })}">${esc(cat?.name || 'Categoria')}</a><span>/</span><span>${esc(p.name)}</span></nav>
 <div class="product-layout"><div class="gallery"><div class="gallery-main"><img id="gallery-primary" src="${esc(p.photo_url)}" data-fallback="${esc(p.backup_photo)}" alt="${esc(p.name)}" fetchpriority="high"></div><div class="gallery-thumbs">${images}</div><p class="photo-reference-note">Imagens ilustrativas. Consulte as opções reais de cores e estampas disponíveis.</p></div>
 <div class="product-summary"><div class="summary-sticky"><span class="eyebrow">${esc((cat?.name || 'TECIDOS').toUpperCase())} / NOSSO CATÁLOGO</span><h1>${esc(p.name)}</h1>
 <div class="consultation-status ${p.availability}">${esc(statusText[p.availability])}</div><p class="consultation-description">Cores, estampas, valores e condições de atacado e varejo são confirmados diretamente com a loja.</p><p class="consultation-unit"><strong>COMERCIALIZAÇÃO:</strong> ${esc(unit)}</p>
 <div class="product-actions"><button class="btn btn-dark btn-full" type="button" data-add-interest="${esc(p.id)}" ${available ? '' : 'disabled'}>${available ? 'ADICIONAR À LISTA' : 'INDISPONÍVEL PARA CONSULTA'} ${arrow}</button>${url ? `<a class="btn btn-outline btn-full" href="${esc(url)}" target="_blank" rel="noopener noreferrer">CONSULTAR PELO WHATSAPP ${arrow}</a>` : ''}</div><div class="summary-divider"></div>
 <details class="product-accordion"><summary>DESCRIÇÃO</summary><p>${esc(p.description || 'Entre em contato com nossa equipe para conhecer melhor o tecido.')}</p></details><details class="product-accordion"><summary>CARACTERÍSTICAS</summary><p>${esc(p.details || 'Consulte nossa equipe sobre composição, gramatura e aplicações.')}</p></details><details class="product-accordion"><summary>COMO FUNCIONA A CONSULTA?</summary><p>${esc(store.contents.catalog?.productHelp || 'Adicione tecidos à sua lista e envie ao WhatsApp. Nossa equipe confirma cores, estampas, valores e condições de compra.')}</p></details></div></div></div>`;
    setPageMetadata(p.name + ' | Galpão dos Tecidos', p.description || `Conheça ${p.name} no Galpão dos Tecidos, em Lagarto-SE. Consulte disponibilidade e valores pelo WhatsApp.`);
    if (related) {
        const other = store.products.filter(x => x.id !== p.id && x.category === p.category).slice(0, 4);
        related.hidden = !other.length;
        const grid = $('.products-grid', related);
        if (grid)
            grid.innerHTML = other.map(x => card(x, store.categories)).join('');
    }
}
function renderShared(store) {
    const cfg = store.config || {}, cats = store.categories, links = cats.map(c => `<a href="${categoryHref(c)}">${esc(c.name)}</a>`).join('');
    const mega = $('.mega-links');
    if (mega)
        mega.innerHTML = links;
    const example = $('#search-examples');
    if (example)
        example.innerHTML = '<span>SUGESTÕES</span>' + links;
    const mobile = $('#mobile-menu');
    if (mobile) {
        $$('a[href*="categoria/"],a[href*="?categoria="]', mobile).forEach(a => a.remove());
        const first = $('a[href="catalogo.html"]', mobile);
        if (first)
            first.insertAdjacentHTML('afterend', links);
    }
    const footerLinks = $$('.footer-links')[0];
    if (footerLinks)
        footerLinks.innerHTML = '<span>TECIDOS</span><a href="catalogo.html">Ver todos</a>' + links + '<a href="ofertas.html">Destaques</a>';
    renderInstagram(store);
    const phone = storeWhatsapp(cfg);
    // Atualiza os contatos estáticos sem apagar a mensagem de consulta do produto.
    $$('a[data-whatsapp-contact]').forEach(a => {
        a.hidden = !phone;
        if (phone) a.href = 'https://wa.me/' + phone;
    });
    const footer = store.contents.footer || {};
    $('.footer-brand > p')?.remove();
    $('.footer-brand .footer-social')?.remove();
    if ('helpText' in footer && $('.footer-help-text'))
        $('.footer-help-text').textContent = footer.helpText;
    const address = $('.footer-address p');
    if (address && cfg.address)
        address.innerHTML = [cfg.address, [cfg.city, cfg.state].filter(Boolean).join(' — '), cfg.reference, cfg.openingHours].filter(Boolean).map(esc).join('<br>');
    // O cabeçalho é editado pelo documento siteContent/header. Dados antigos de
    // A marca nova é o padrão; o campo brandLogoUrl é editável sem sobrescrever dados antigos.
    const header = store.contents.header || {};
    const customLogo = safeUrl(header.brandLogoUrl);
    const isDefault = !customLogo || /\/logo-galpao(?:-clara|-escura)?\.webp(?:[?#].*)?$/.test(customLogo);
    const logo = isDefault ? 'assets/img/logo-galpao-clara.webp' : customLogo;
    const labels = {
        'homeLabel': 'INÍCIO', 'catalogLabel': 'TECIDOS', 'featuredLabel': 'DESTAQUES', 'storeLabel': 'NOSSA LOJA'
    };
    const navSelectors = { homeLabel: '.desktop-nav > a[href="index.html"]', catalogLabel: '.desktop-nav .nav-group > a[href="catalogo.html"]', featuredLabel: '.desktop-nav > a[href="ofertas.html"]', storeLabel: '.desktop-nav > a[href="index.html#nossa-loja"]' };
    for (const [key, selector] of Object.entries(navSelectors)) {
        const link = $(selector);
        if (!link)
            continue;
        const label = String(header[key] || labels[key]);
        const node = [...link.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
        if (node)
            node.textContent = label + ' ';
        else
            link.prepend(document.createTextNode(label + ' '));
    }
    const mobileNav = { 'homeLabel': '#mobile-menu > a[href="index.html"]', 'catalogLabel': '#mobile-menu > a[href="catalogo.html"]', 'featuredLabel': '#mobile-menu > a[href="ofertas.html"]', 'storeLabel': '#mobile-menu > a[href="index.html#nossa-loja"]' };
    for (const [key, selector] of Object.entries(mobileNav)) {
        const link = $(selector);
        if (link)
            link.textContent = String(header[key] || labels[key]);
    }
    $$('.site-header .brand,.footer .brand').forEach(el => {
        const logo = isDefault && el.closest('.footer') ? 'assets/img/logo-galpao-escura.webp' : (isDefault ? 'assets/img/logo-galpao-clara.webp' : customLogo);
        if (!el.dataset.originalLogo)
            el.dataset.originalLogo = el.innerHTML;
        if (logo && el.dataset.invalidLogo !== logo) {
            if (el.dataset.currentLogo !== logo) {
                el.innerHTML = `<img class="brand-logo-img" src="${esc(logo)}" alt="${esc(cfg.name || 'Galpão dos Tecidos')}">`;
                el.dataset.currentLogo = logo;
                const logoImage = $('img.brand-logo-img', el);
                logoImage?.addEventListener('error', () => {
                    if (el.dataset.currentLogo === logo) {
                        el.dataset.invalidLogo = logo;
                        el.dataset.currentLogo = '';
                        el.innerHTML = el.dataset.originalLogo;
                    }
                }, { once: true });
            }
        }
        else if (el.innerHTML !== el.dataset.originalLogo) {
            el.innerHTML = el.dataset.originalLogo;
            el.dataset.currentLogo = '';
        }
        $('.brand-subtitle', el)?.remove();
    });
}
export function renderStore(store) { renderHome(store); renderCatalog(store); renderProduct(store); renderShared(store); document.documentElement.classList.add('store-firebase-ready'); window.dispatchEvent(new Event('galpao:rerender')); }
