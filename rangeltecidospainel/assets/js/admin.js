import { instagramProfile, whatsappNumber } from '../../../assets/js/contacts.js?v=15';
import { configured, auth, db, onAuthStateChanged, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, collection, doc, getDoc, getDocs, getDocsFromServer, query, where, setDoc, deleteDoc, onSnapshot, writeBatch, serverTimestamp } from './firebase-service.js';
const $ = (q, base = document) => base.querySelector(q);
const $$ = (q, base = document) => [...base.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = value => Number(String(value ?? '').replace(',', '.'));
const unit = value => ({ metro: 'Metro', quilo: 'Quilo', ambos: 'Metro e quilo', corte: 'Corte' })[value] || 'A consultar';
const slugify = str => String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const localImage = s => /^assets\/img\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:webp|png|jpe?g|svg)$/i.test(String(s || ''));
const urlOk = (s, optional = true) => !s ? optional : localImage(s) || (/^https:\/\//i.test(s) && (() => { try {
    const u = new URL(s);
    return Boolean(u.hostname && u.hostname.includes('.'));
}
catch {
    return false;
} })());
// Imagens do catálogo vivem na raiz do projeto. Site e painel usam a MESMA origem.
// Assim, qualquer Live Server ou domínio funciona sem depender de porta específica.
const getSiteBase = () => new URL('../../../', import.meta.url).href;
const photoUrl = url => localImage(url) ? new URL(url, getSiteBase()).href : url;
const img = (url, className = 'thumb') => urlOk(url) ? `<img class="${className}" src="${esc(photoUrl(url))}" alt="Imagem atual do site" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden class="${className} image-placeholder">Imagem indisponível</span>` : `<span class="${className} image-placeholder">Sem imagem</span>`;
const getText = (id, value = '', placeholder = '') => `<input type="text" id="${id}" name="${id}" value="${esc(value)}" placeholder="${esc(placeholder)}">`;
const input = (name, label, value = '', extra = '', help = '') => `<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" value="${esc(value)}" ${extra}>${help ? `<small class="field-help">${help}</small>` : ''}</div>`;
const textArea = (name, label, value = '', extra = '') => `<div class="field"><label for="${name}">${label}</label><textarea id="${name}" name="${name}" rows="3" ${extra}>${esc(value)}</textarea></div>`;
const check = (name, label, value = false) => `<label class="checkbox-row"><input type="checkbox" name="${name}" ${value ? 'checked' : ''}> ${label}</label>`;
const select = (name, label, options, value) => `<div class="field"><label for="${name}">${label}</label><select name="${name}" id="${name}">${options.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
const fieldGroup = (title, body, description = '') => `<section class="panel-section"><h3>${title}</h3>${description ? `<p>${description}</p>` : ''}${body}</section>`;
const action = (label, fn, id = '', kind = '') => `<button type="button" class="small-action ${(fn === 'archive' || fn === 'delete-category') ? 'danger' : ''}" data-action="${fn}" data-id="${esc(id)}" data-kind="${kind}">${label}</button>`;
const status = (text, type = '') => `<span class="status ${type}">${esc(text)}</span>`;
const pageHeader = (eyebrow, title, description, buttons = '') => `<div class="page-head"><div><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${description}</p></div>${buttons ? `<div class="page-actions">${buttons}</div>` : ''}</div>`;
const blank = (title, message, button = '') => `<div class="empty">${icon('box')}<h3>${title}</h3><p>${message}</p>${button}</div>`;
const titleByPage = { dashboard: 'Visão geral', products: 'Produtos', categories: 'Categorias', banners: 'Banners', content: 'Conteúdo do site', promotions: 'Atacado e varejo', settings: 'Configurações' };
const icons = { dashboard: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>', box: '<path d="m12 2 9 5-9 5-9-5 9-5ZM3 7v10l9 5 9-5V7M12 12v10"/>', grid: '<rect x="3" y="3" width="18" height="18"/><path d="M3 10h18M10 3v18"/>', image: '<rect x="3" y="3" width="18" height="18" rx="1"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 16-5-5L5 21"/>', edit: '<path d="m4 20 4-1 12-12-3-3L5 16 4 20Z M15 6l3 3"/>', tag: '<path d="M3 3h10l8 8-10 10-8-8V3Z"/><circle cx="8" cy="8" r="1"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3m10-10h-3M5 12H2m17-7-2 2M7 17l-2 2m14 0-2-2M7 7 5 5"/>', external: '<path d="M12 5h7v7m0-7-9 9M19 13v6H5V5h6"/>', logout: '<path d="M9 4H4v16h5M13 8l4 4-4 4m4-4H8"/>', menu: '<path d="M3 7h18M3 12h18M3 17h18"/>', check: '<path d="m3 12 6 6L21 6"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>', plus: '<path d="M12 4v16M4 12h16"/>', heart: '<path d="M20.8 4.5a5 5 0 0 0-7.3 0L12 6l-1.5-1.5a5 5 0 0 0-7.3 7.3L12 21l8.8-9.2a5 5 0 0 0 0-7.3Z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>', trend: '<path d="M3 17 9 11l4 4 8-9M15 6h6v6"/>' };
function icon(name) { return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.box}</svg>`; }
$$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const state = { page: 'dashboard', contentTab: 'home-header', products: [], categories: [], banners: [], siteContent: [], settings: {}, unsubs: [], filter: '', search: '', loading: false };
// Estes conteúdos são os que já aparecem no HTML do site, mesmo antes da primeira edição no Firebase.
const SITE_STARTER_BANNERS = [{ "id": "galpao-banner-inicial-1", "imageUrl": "https://images.pexels.com/photos/34375574/pexels-photo-34375574.jpeg?auto=compress&cs=tinysrgb&w=1800", "mobileImageUrl": "", "title": "Uma variedade que inspira novas ideias.", "eyebrow": "GALPÃO DOS TECIDOS · LAGARTO / SE", "buttonText": "EXPLORAR CATÁLOGO", "buttonUrl": "/catalogo.html", "order": 0, "duration": 6, "active": true }, { "id": "galpao-banner-inicial-2", "imageUrl": "https://images.pexels.com/photos/30616038/pexels-photo-30616038.jpeg?auto=compress&cs=tinysrgb&w=1800", "mobileImageUrl": "", "title": "Tecidos para cada estilo, projeto e ocasião.", "eyebrow": "GALPÃO DOS TECIDOS · LAGARTO / SE", "buttonText": "EXPLORAR CATÁLOGO", "buttonUrl": "/catalogo.html", "order": 1, "duration": 6, "active": true }, { "id": "galpao-banner-inicial-3", "imageUrl": "https://images.pexels.com/photos/6461393/pexels-photo-6461393.jpeg?auto=compress&cs=tinysrgb&w=1800", "mobileImageUrl": "", "title": "Escolha o tecido. O resto a gente conversa.", "eyebrow": "GALPÃO DOS TECIDOS · LAGARTO / SE", "buttonText": "EXPLORAR CATÁLOGO", "buttonUrl": "/catalogo.html", "order": 2, "duration": 6, "active": true }];
const SITE_STARTER_INSTAGRAM = ["https://images.pexels.com/photos/34375574/pexels-photo-34375574.jpeg?auto=compress&cs=tinysrgb&w=700", "https://images.pexels.com/photos/8774406/pexels-photo-8774406.jpeg?auto=compress&cs=tinysrgb&w=700", "https://images.pexels.com/photos/7676660/pexels-photo-7676660.jpeg?auto=compress&cs=tinysrgb&w=700", "https://images.pexels.com/photos/36299787/pexels-photo-36299787.jpeg?auto=compress&cs=tinysrgb&w=700", "https://images.pexels.com/photos/2933636/pexels-photo-2933636.jpeg?auto=compress&cs=tinysrgb&w=700", "https://images.pexels.com/photos/6461393/pexels-photo-6461393.jpeg?auto=compress&cs=tinysrgb&w=700"];
let toastTime;
function notify(message, isError = false) { const el = $('#toast'); el.textContent = message; el.classList.toggle('error', isError); el.classList.add('show'); clearTimeout(toastTime); toastTime = setTimeout(() => el.classList.remove('show'), 4200); }
// Confirmações do painel: modal acessível, sem janelas nativas do navegador.
let confirmationResolver = null;
function askConfirm(message, { title = 'Confirmar ação', confirmLabel = 'CONFIRMAR', danger = false } = {}) {
    return new Promise(resolve => {
        if (confirmationResolver) {
            confirmationResolver(false);
            confirmationResolver = null;
        }
        const dialog = $('#confirm-dialog');
        $('#confirm-title').textContent = title;
        $('#confirm-message').textContent = message;
        const button = $('#confirm-accept');
        button.textContent = confirmLabel;
        button.classList.toggle('btn-danger', danger);
        button.classList.toggle('btn-dark', !danger);
        confirmationResolver = resolve;
        dialog.showModal();
        button.focus();
    });
}
function closeConfirmation(result) { const dlg = $('#confirm-dialog'); if (dlg.open)
    dlg.close(); if (confirmationResolver) {
    const resolve = confirmationResolver;
    confirmationResolver = null;
    resolve(result);
} }
$('#confirm-accept').addEventListener('click', () => closeConfirmation(true));
$('#confirm-cancel').addEventListener('click', () => closeConfirmation(false));
$('#confirm-dialog').addEventListener('cancel', event => { event.preventDefault(); closeConfirmation(false); });
function errorText(error) { const code = String(error?.code || ''); const map = { 'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/invalid-email': 'Digite um e-mail válido.', 'auth/too-many-requests': 'Muitas tentativas. Tente novamente mais tarde.', 'auth/user-disabled': 'Este acesso foi desativado.', 'auth/network-request-failed': 'Sem conexão. Verifique sua internet.', 'permission-denied': 'Sem permissão. Confirme as regras e o cadastro do administrador.', 'unavailable': 'O serviço está indisponível. Tente novamente.', 'failed-precondition': 'Verifique os índices ou a configuração do Firestore.' }; return map[code] || error?.message || 'Não foi possível concluir esta ação.'; }
function showScreen(screen) { ['app-loading', 'setup-screen', 'login-screen', 'panel-screen'].forEach(id => $('#' + id).hidden = id !== screen); }
function closeSidebar() { $('#sidebar')?.classList.remove('open'); $('#sidebar-scrim').hidden = true; }
function nav(page) { if (!titleByPage[page])
    return; const dirty = $('#content-form[data-dirty="true"],#settings-form[data-dirty="true"],#promo-form[data-dirty="true"]'); if (dirty) {
    askConfirm('Existem alterações não salvas. Sair desta seção sem publicar?', { title: 'Alterações não salvas', confirmLabel: 'DESCARTAR ALTERAÇÕES' }).then(ok => { if (ok) {
        dirty.dataset.dirty = 'false';
        nav(page);
    } });
    return;
} state.page = page; state.search = ''; state.filter = ''; $$('[data-nav]').forEach(el => el.classList.toggle('active', el.dataset.nav === page)); $('#topbar-current').textContent = titleByPage[page].toUpperCase(); closeSidebar(); history.replaceState(null, '', '#' + page); render(); }
function checkSiteImagePreview() { }
function subscribeData() { state.unsubs.forEach(fn => fn()); state.unsubs = []; const collections = ['products', 'categories', 'banners', 'siteContent']; for (const key of collections) {
    const unsub = onSnapshot(collection(db, key), snap => { state[key] = snap.docs.map(d => ({ id: d.id, ...d.data() })); checkSiteImagePreview(); render(); }, err => { notify(`Erro ao carregar ${key}: ${errorText(err)}`, true); });
    state.unsubs.push(unsub);
} const unsubscribe = onSnapshot(doc(db, 'settings', 'store'), snap => { state.settings = snap.exists() ? snap.data() : {}; checkSiteImagePreview(); render(); }, err => notify(`Configurações: ${errorText(err)}`, true)); state.unsubs.push(unsubscribe); }
if (!configured) {
    showScreen('setup-screen');
}
else {
    onAuthStateChanged(auth, async (user) => { state.unsubs.forEach(fn => fn()); state.unsubs = []; if (!user) {
        showScreen('login-screen');
        return;
    } try {
        const snap = await getDoc(doc(db, 'admins', user.uid));
        if (!snap.exists() || snap.data().active !== true) {
            await signOut(auth);
            showScreen('login-screen');
            $('#login-feedback').hidden = false;
            $('#login-feedback').textContent = 'Sua conta não está autorizada. No Firestore, cadastre o UID desta conta em admins e defina active como true (booleano).';
            return;
        }
        $('#user-email').textContent = user.email || 'Administrador';
        showScreen('panel-screen');
        subscribeData();
        nav(titleByPage[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard');
    }
    catch (error) {
        showScreen('login-screen');
        $('#login-feedback').hidden = false;
        $('#login-feedback').textContent = errorText(error);
    } }, () => showScreen('login-screen'));
}
// Defesa em camadas: espera local após tentativas falhas. Não é rate limiting de servidor:
// as proteções reais dependem do Firebase Authentication e do provedor de hospedagem.
const LOGIN_LIMIT = 5, LOGIN_WINDOW = 15 * 60 * 1000;
function loginFailures() {
    try {
        const x = JSON.parse(sessionStorage.getItem('galpao-admin-login-failures') || '{}');
        return x.until > Date.now() ? x : { count: 0, until: Date.now() + LOGIN_WINDOW };
    }
    catch {
        return { count: 0, until: Date.now() + LOGIN_WINDOW };
    }
}
function showLoginFeedback(message) { const el = $('#login-feedback'); el.textContent = message; el.hidden = false; }
$('#login-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const failures = loginFailures();
    if (failures.count >= LOGIN_LIMIT) {
        showLoginFeedback('Muitas tentativas neste navegador. Tente novamente mais tarde.');
        return;
    }
    const btn = $('#login-form button[type=submit]');
    btn.disabled = true;
    $('#login-feedback').hidden = true;
    try {
        await signInWithEmailAndPassword(auth, $('#login-email').value.trim(), $('#login-password').value);
        sessionStorage.removeItem('galpao-admin-login-failures');
        $('#login-password').value = '';
    }
    catch (error) {
        const next = { count: failures.count + 1, until: failures.until };
        sessionStorage.setItem('galpao-admin-login-failures', JSON.stringify(next));
        showLoginFeedback(next.count >= LOGIN_LIMIT ? 'Muitas tentativas neste navegador. Tente novamente em 15 minutos.' : errorText(error));
    }
    finally {
        btn.disabled = false;
    }
});
$('#reset-password')?.addEventListener('click', async () => {
    const email = $('#login-email').value.trim();
    if (!email) {
        showLoginFeedback('Digite seu e-mail para receber as instruções.');
        return;
    }
    let last = 0;
    try {
        last = Number(sessionStorage.getItem('galpao-admin-last-reset') || 0);
    }
    catch { }
    if (Date.now() - last < 60000) {
        showLoginFeedback('Aguarde um minuto antes de solicitar novamente.');
        return;
    }
    try {
        sessionStorage.setItem('galpao-admin-last-reset', String(Date.now()));
        await sendPasswordResetEmail(auth, email);
        notify('Se o e-mail estiver cadastrado, você receberá instruções para recuperar a senha.');
    }
    catch (err) {
        notify(errorText(err), true);
    }
});
$('#signout')?.addEventListener('click', async () => { state.unsubs.forEach(fn => fn()); state.unsubs = []; await signOut(auth); });
$('#menu-toggle')?.addEventListener('click', () => { $('#sidebar').classList.add('open'); $('#sidebar-scrim').hidden = false; });
$('#sidebar-scrim')?.addEventListener('click', closeSidebar);
$('#dialog-close')?.addEventListener('click', () => { cleanupPreview($('#dialog-preview')); $('#edit-dialog').close(); });
$('#dialog-cancel')?.addEventListener('click', () => { cleanupPreview($('#dialog-preview')); $('#edit-dialog').close(); });
$('#edit-dialog')?.addEventListener('close', () => cleanupPreview($('#dialog-preview')));
function sorted(arr) { return [...arr].sort((a, b) => Number(a.order || 0) - Number(b.order || 0) || String(a.name || a.title || '').localeCompare(String(b.name || b.title || ''), 'pt-BR')); }
const categoryById = id => state.categories.find(c => c.id === id);
function statuses(p) {
    if (p.status === 'archived')
        return status('Arquivado', 'archived');
    if (p.status !== 'published')
        return status('Oculto / rascunho');
    if (p.availability === 'unavailable')
        return status('Indisponível', 'out');
    if (p.availability === 'available')
        return status('Disponível', 'published');
    return status('Sob consulta');
}
function render() { if ($('#panel-screen').hidden || !$('#main-content'))
    return; if ($('#content-form[data-dirty="true"],#settings-form[data-dirty="true"],#promo-form[data-dirty="true"]')) {
    const flag = $('#external-update-indicator');
    if (flag)
        flag.hidden = false;
    return;
} cleanupPreview($('[data-preview-box]', $('#main-content'))); const map = { dashboard: renderDashboard, products: renderProducts, categories: renderCategories, banners: renderBanners, content: renderContent, promotions: renderPromotions, settings: renderSettings }; $('#main-content').innerHTML = map[state.page](); const box = $('[data-preview-box]', $('#main-content')); if (box) {
    box.innerHTML = previewBoxHTML();
    setupPreview(box);
} }
function renderDashboard() {
    const published = state.products.filter(p => p.status === 'published');
    const out = published.filter(p => p.availability === 'unavailable');
    const featured = published.filter(p => p.featured);
    const recent = [...state.products].sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0)).slice(0, 6);
    const stat = (label, n, ic) => `<div class="stat-card"><div class="stat-label">${label} ${icon(ic)}</div><div class="stat-number">${n}</div></div>`;
    return `${pageHeader('CONTROLE DO CATÁLOGO', 'Tudo em ordem por aqui.', 'Gerencie os tecidos e conteúdos da loja sem editar o site.', `<button class="btn btn-dark" data-action="new" data-kind="product">${icon('plus')} ADICIONAR TECIDO</button>`)}
 <div class="stat-grid">${stat('Produtos', state.products.length, 'box')}${stat('Categorias', state.categories.length, 'grid')}${stat('Em destaque', featured.length, 'heart')}${stat('Indisponíveis', out.length, 'clock')}${stat('Ocultos', state.products.filter(p => p.status !== 'published').length, 'box')}</div>
 <div class="split-grid"><section class="surface"><div class="surface-top"><h2>Produtos recentes</h2><button class="surface-link" data-nav="products">VER PRODUTOS →</button></div>
 ${recent.length ? recent.map(p => `<div class="recent-line">${img(p.imageUrl, 'recent-photo')}<div class="recent-copy"><strong>${esc(p.name)}</strong><small>${esc(categoryById(p.categoryId)?.name || 'Sem categoria')}</small></div><span>${statuses(p)}</span></div>`).join('') : '<p class="muted">Cadastre seu primeiro tecido.</p>'}</section>
 <section class="surface"><div class="surface-top"><h2>Acesso rápido</h2></div><div class="action-stack"><button data-action="new" data-kind="product">Novo tecido ${icon('plus')}</button><button data-action="new" data-kind="category">Nova categoria ${icon('plus')}</button><button data-action="new" data-kind="banner">Novo banner ${icon('plus')}</button><button data-action="edit-promo">Chamadas comerciais ${icon('edit')}</button></div></section></div>`;
}
function renderProducts() {
    let ps = [...state.products].sort((a, b) => String(a.name).localeCompare(String(b.name), 'pt-BR'));
    if (state.filter)
        ps = ps.filter(p => p.status === state.filter);
    if (state.search)
        ps = ps.filter(p => (p.name + ' ' + p.slug + ' ' + (categoryById(p.categoryId)?.name || '')).toLocaleLowerCase('pt-BR').includes(state.search.toLocaleLowerCase('pt-BR')));
    return `${pageHeader('CATÁLOGO', 'Seus tecidos.', 'Cadastre, edite e organize os tecidos disponíveis na loja.', `<button class="btn btn-dark" data-action="new" data-kind="product">${icon('plus')} NOVO TECIDO</button>`)}
 <div class="toolbar"><input type="search" id="list-search" placeholder="Buscar tecido ou categoria..." value="${esc(state.search)}" aria-label="Buscar produtos"><select id="list-filter" aria-label="Filtrar produtos"><option value="">Todos os produtos</option><option value="published" ${state.filter === 'published' ? 'selected' : ''}>Publicados</option><option value="draft" ${state.filter === 'draft' ? 'selected' : ''}>Ocultos / rascunhos</option><option value="archived" ${state.filter === 'archived' ? 'selected' : ''}>Arquivados</option></select></div>
 ${ps.length ? `<div class="table-scroll"><table><thead><tr><th>Produto</th><th>Categoria</th><th>Disponibilidade</th><th>Publicação</th><th>Ações</th></tr></thead><tbody>
 ${ps.map(p => `<tr><td><div class="item-cell">${img(p.imageUrl)}<div><strong>${esc(p.name)}</strong><small>${p.featured ? 'Em destaque · ' : ''}${esc(unit(p.unit) || 'Unidade sob consulta')}</small></div></div></td><td>${esc(categoryById(p.categoryId)?.name || 'Sem categoria')}</td><td>${esc(({ available: 'Disponível', consultation: 'Sob consulta', unavailable: 'Indisponível' })[p.availability] || 'Sob consulta')}</td><td>${status(p.status === 'published' ? 'Publicado' : p.status === 'archived' ? 'Arquivado' : 'Oculto / rascunho', p.status === 'published' ? 'published' : 'archived')}</td><td class="actions-cell">${action('Editar', 'edit', p.id, 'product')}${action(p.status === 'archived' ? 'Restaurar' : 'Arquivar', 'archive', p.id, 'product')}${action('Excluir', 'delete-product', p.id, 'product')}</td></tr>`).join('')}</tbody></table></div>` : blank('Nenhum produto encontrado.', 'Adicione seu primeiro tecido.', `<button class="btn btn-dark" data-action="new" data-kind="product">ADICIONAR TECIDO</button>`)}`;
}
function renderCategories() {
    const cats = sorted(state.categories);
    return `${pageHeader('ORGANIZAÇÃO', 'Categorias.', 'Organize os tecidos em categorias para facilitar a busca no site.', `<button class="btn btn-dark" data-action="new" data-kind="category">${icon('plus')} NOVA CATEGORIA</button>`)}
 ${cats.length ? `<div class="table-scroll"><table><thead><tr><th>Categoria</th><th>Produtos</th><th>Ordem</th><th>Situação</th><th>Ações</th></tr></thead><tbody>${cats.map(c => { const total = state.products.filter(p => p.categoryId === c.id).length; return `<tr><td><div class="item-cell">${img(c.imageUrl)}<div><strong>${esc(c.name)}</strong><small>${esc(c.description || 'Sem descrição')}</small></div></div></td><td>${total}</td><td>${Number(c.order || 0)}</td><td>${status(c.active ? 'Ativa' : 'Oculta', c.active ? 'published' : 'archived')}</td><td class="actions-cell">${action('Editar', 'edit', c.id, 'category')}${total ? action('Transferir produtos', 'transfer', c.id, 'category') : ''}${action('Excluir', 'delete-category', c.id, 'category')}</td></tr>`; }).join('')}</tbody></table></div>` : blank('Comece pelas categorias.', 'Crie categorias para organizar seus produtos.', `<button class="btn btn-dark" data-action="new" data-kind="category">NOVA CATEGORIA</button>`)}
 <p class="table-note">Excluir uma categoria só é permitido quando ela não contém produtos — inclusive rascunhos e arquivados. Para excluí-la, transfira primeiro os produtos para outra categoria.</p>`;
}
function renderBanners() { const banners = sorted(state.banners.length ? state.banners : SITE_STARTER_BANNERS); return `${pageHeader('PÁGINA INICIAL', 'Banners.', 'Altere imagens, textos, botões e a ordem dos banners do carrossel.', `<button class="btn btn-dark" data-action="new" data-kind="banner">${icon('plus')} NOVO BANNER</button>`)}${banners.length ? `<div class="card-grid">${banners.map(b => `<article class="media-card">${img(b.imageUrl, 'media-card-img')}<div class="media-card-body">${status(b.active ? 'Visível' : 'Oculto', b.active ? 'published' : 'archived')}${!state.banners.length ? '<span class="inherited-site-label">BANNER ORIGINAL DO SITE</span>' : ''}<h3>${esc(b.title || 'Sem título')}</h3><p>Ordem ${Number(b.order || 0)} · ${Number(b.duration || 6)} segundos</p><div class="media-card-actions">${action('Editar', 'edit', b.id, 'banner')}${action(b.active ? 'Ocultar' : 'Exibir', 'toggle', b.id, 'banner')}</div></div></article>`).join('')}</div>` : blank('Nenhum banner cadastrado.', 'Adicione uma foto e uma chamada para a home.', `<button class="btn btn-dark" data-action="new" data-kind="banner">NOVO BANNER</button>`)}<p class="table-note">${!state.banners.length ? 'Estes são os 3 banners que já estão no HTML do site. Ao salvar a primeira alteração, os 3 serão registrados no Firestore, sem precisar cadastrar novamente. ' : ''}O carrossel usa a ordem dos banners ativos. Você pode usar outra URL de foto para o celular.</p>`; }
function renderPromotions() {
    const h = state.siteContent.find(x => x.id === 'home') || {};
    const title = h.promoText ?? 'Tecidos selecionados a partir de R$ 5,00';
    const legal = h.promoDisclaimer ?? 'Em produtos selecionados. Consulte preços e disponibilidade pelo WhatsApp.';
    return `${pageHeader('PÁGINA INICIAL / FAIXA AMARELA', 'Atacado e varejo.', 'Edite aqui a faixa AMARELA da página inicial. Os textos aparecem imediatamente na prévia à direita; só são publicados ao salvar.')}
 <div class="inline-editor-layout"><section class="surface"><div class="section-subhead"><div><span class="eyebrow">ONDE APARECE: INÍCIO → ABAIXO DO BANNER</span><h2>Faixa amarela de ofertas</h2><p class="muted">Não é preciso procurar esses campos em outras telas. Use apenas chamadas reais confirmadas pelo proprietário.</p></div></div>
 <form id="promo-form" class="section-form"><section class="panel-section promo-fields">
 ${textArea('promoText', 'Título principal (ex.: Tecidos selecionados a partir de R$ 5,00)', title, 'rows="3"')}
 ${textArea('promoDisclaimer', 'Texto menor, abaixo do título', legal, 'rows="3"')}
 <p class="field-help">O botão "EXPLORAR CATÁLOGO" é mantido automaticamente. Se deixar o título vazio, a faixa ficará oculta.</p>
 </section><div class="form-footer"><button type="submit" class="btn btn-dark">SALVAR FAIXA AMARELA →</button></div></form></section>
 <aside class="preview-side" data-preview-box="promotions"></aside></div>`;
}
// Cada opção representa uma seção VISÍVEL da loja. Os campos continuam salvos nos
// documentos originais do Firestore (home, location, instagram, catalog, footer).
// Isso preserva os textos publicados e não exige migração de banco.
const contentViews = {
    'home-header': { page: 'home', doc: 'header', title: 'Cabeçalho (header)', description: 'Edite a identidade da barra superior: logotipo e nomes do menu. A prévia começa no cabeçalho e permite navegar em desktop ou celular.', number: '00', anchor: 'top', fields: [
            ['brandLogoUrl', 'Logo do cabeçalho (URL HTTPS ou arquivo em assets/img/)', 'assets/img/logo-galpao-clara.webp'],
            ['homeLabel', 'Nome do link para a página inicial', 'INÍCIO'],
            ['catalogLabel', 'Nome do link para os tecidos', 'TECIDOS'],
            ['featuredLabel', 'Nome do link para os destaques', 'DESTAQUES'],
            ['storeLabel', 'Nome do link para a loja', 'NOSSA LOJA']
        ] },
    'home-selection': { page: 'home', doc: 'home', title: 'Seleção de tecidos', description: 'A seção que aparece logo depois da faixa amarela. Edite apenas os três textos acima dos cards de tecidos.', number: '03', anchor: 'novidades', fields: [
            ['arrivalsEyebrow', 'Texto pequeno acima do título', 'SELEÇÃO DE TECIDOS'],
            ['arrivalsTitle', 'Título principal da seleção', 'CONHEÇA NOSSOS TECIDOS'],
            ['arrivalsDescription', 'Texto de apoio abaixo do título', 'Uma seleção de tecidos para inspirar sua próxima criação.']
        ] },
    'home-groups': { page: 'home', doc: 'home', title: 'Categorias de tecidos', description: 'Título acima das quatro categorias que organizam o catálogo.', number: '04', anchor: 'categorias', fields: [
            ['categoriesTitle', 'Título da seção de categorias', 'ESCOLHA POR CATEGORIA']
        ] },
    'home-location': { page: 'home', doc: 'location', title: 'Visite nossa loja', description: 'A seção de localização e atendimento da página inicial.', number: '05', anchor: 'nossa-loja', fields: [
            ['eyebrow', 'Texto pequeno acima do título', 'VISITE NOSSA LOJA'],
            ['title', 'Título principal', 'Veja de perto. Sinta cada textura.'],
            ['description', 'Texto sobre a loja', 'Escolha seu tecido com calma na nossa loja em Lagarto.'],
            ['reference', 'Ponto de referência', 'Descendo o supermercado Fasouto'],
            ['buttonText', 'Texto do botão de localização', 'COMO CHEGAR']
        ] },
    'home-instagram': { page: 'home', doc: 'instagram', title: 'Instagram', description: 'Edite o título, o texto de apoio e as fotos. O @ e o destino dos cliques são definidos em Configurações. O feed automático é opcional.', number: '06', anchor: 'instagram', fields: [
            ['title', 'Título', 'INSTAGRAM'], ['subtitle', 'Texto de apoio', 'Acompanhe novidades, tecidos e inspirações da nossa loja.'],
            ['feedUrl', 'URL do iframe SnapWidget (https://snapwidget.com/embed/...)', ''],
            ['images', 'Fotografias ilustrativas de reserva (uma URL HTTPS por linha)', '']
        ] },
    'catalog-list': { page: 'catalog', doc: 'catalog', title: 'Todos os tecidos', description: 'Cabeçalho do catálogo, acima da busca e dos filtros de grupos.', number: '01', fields: [
            ['catalogTitle', 'Título da página', 'Todos os tecidos'],
            ['catalogDescription', 'Texto abaixo do título', 'Conheça nossos tecidos e consulte cores, estampas e valores pelo WhatsApp.']
        ] },
    'catalog-featured': { page: 'catalog', doc: 'catalog', title: 'Destaques', description: 'Título da página que apresenta os tecidos em destaque.', number: '02', fields: [
            ['offersTitle', 'Título da página de destaques', 'Tecidos em destaque']
        ] },
    'catalog-detail': { page: 'catalog', doc: 'catalog', title: 'Detalhes do tecido', description: 'Texto explicativo da consulta pelo WhatsApp dentro da página de cada tecido.', number: '03', fields: [
            ['productHelp', 'Orientação ao visitante', 'Adicione à lista os tecidos que deseja conhecer. Nossa equipe confirma cores, estampas, preços e condições de compra.']
        ] },
    'footer': { page: 'footer', doc: 'footer', title: 'Rodapé', description: 'Frases exibidas na base do site, em todas as páginas.', number: '01', anchor: 'footer', fields: [
            ['helpText', 'Texto de ajuda próximo aos links', 'Fale com a gente para tirar dúvidas sobre os tecidos.']
        ] }
};
const contentPages = {
    home: { title: 'Página inicial', description: 'As seções estão na mesma ordem em que aparecem no site.', items: [
            { view: 'home-header' },
            { title: 'Banner principal', number: '01', redirect: 'banners', description: 'Fotos e chamadas do carrossel' },
            { title: 'Atacado e varejo', number: '02', redirect: 'promotions', description: 'Faixa amarela de R$ 5,00' },
            { view: 'home-selection' }, { view: 'home-groups' }, { view: 'home-location' }, { view: 'home-instagram' }
        ] },
    catalog: { title: 'Catálogo', description: 'Escolha qual página do catálogo deseja editar.', items: [{ view: 'catalog-list' }, { view: 'catalog-featured' }, { view: 'catalog-detail' }] },
    footer: { title: 'Rodapé', description: 'Textos que aparecem na parte inferior do site.', items: [{ view: 'footer' }] }
};
const contentPage = () => contentViews[state.contentTab]?.page || 'home';
function contentFieldsHTML(view, doc) {
    return view.fields.map(([name, label, initial]) => {
        const value = Array.isArray(doc[name]) ? doc[name].join('\n') : (doc[name] ?? initial);
        return `<div class="content-field">${(view.doc === 'header' || name === 'feedUrl') ? input(name, label, value, 'maxlength="300"') : textArea(name, label, value, 'rows="3"')}</div>`;
    }).join('');
}
function renderContent() {
    const view = contentViews[state.contentTab] || contentViews['home-selection'];
    const page = contentPages[view.page];
    const rawDoc = state.siteContent.find(s => s.id === view.doc) || {};
    const docData = view.doc === 'header' ? { ...rawDoc, brandLogoUrl: rawDoc.brandLogoUrl || 'assets/img/logo-galpao-clara.webp' } : view.doc === 'instagram' && !Array.isArray(rawDoc.images) ? { ...rawDoc, images: SITE_STARTER_INSTAGRAM } : rawDoc;
    const navHTML = page.items.map(item => {
        const data = item.view ? contentViews[item.view] : item;
        const selected = item.view === state.contentTab;
        return `<button type="button" class="section-choice ${selected ? 'selected' : ''}" ${item.view ? `data-content-view="${esc(item.view)}"` : `data-content-redirect="${esc(item.redirect)}"`} aria-pressed="${selected}">
    <span class="section-choice-num">${esc(data.number)}</span><span class="section-choice-label">${esc(data.title)}</span>${item.redirect ? '<span class="section-choice-arrow" aria-hidden="true">↗</span>' : ''}
   </button>`;
    }).join('');
    return `${pageHeader('PERSONALIZAÇÃO', 'Conteúdo do site.', 'Escolha a página e depois a seção. Você verá somente os campos dessa parte e uma prévia correspondente.')}
 <nav class="content-page-tabs" aria-label="Escolher página do site">${Object.entries(contentPages).map(([id, p]) => `<button type="button" data-content-page="${id}" class="${id === view.page ? 'selected' : ''}" aria-current="${id === view.page ? 'page' : 'false'}">${esc(p.title)}</button>`).join('')}</nav>
 <div class="content-section-nav"><div class="content-section-nav-head"><strong>SEÇÕES · ${esc(page.title.toUpperCase())}</strong><span>${esc(page.description)}</span></div><div class="content-section-list">${navHTML}</div></div>
 <div class="inline-editor-layout"><section class="surface content-editor-surface">
 <div class="section-subhead"><div><span class="eyebrow">${esc(page.title.toUpperCase())} / ${esc(view.number)} · ${esc(view.title.toUpperCase())}</span><h2>${esc(view.title)}</h2><p class="muted">${esc(view.description)}</p></div></div>
 ${view.doc === 'header' ? `<div class="existing-photo-set"><span class="field-help">LOGOTIPO ATUAL · ALTERA CONFORME VOCÊ DIGITA</span><div id="header-logo-preview">${img(docData.brandLogoUrl, 'image-preview prominent')}</div><p class="field-help">Deixe o campo vazio para usar a nova logo oficial da marca. O menu mobile mostra ícones; os nomes aparecem no menu lateral.</p></div>` : ''}
 ${view.doc === 'instagram' ? `<div class="existing-photo-set"><span class="field-help">FOTOGRAFIAS ILUSTRATIVAS DE RESERVA</span><div class="gallery-preview-strip" id="instagram-photos-preview">${(Array.isArray(docData.images) ? docData.images : []).map(u => img(u, 'image-preview small')).join('') || '<span class="field-help">Sem fotos cadastradas.</span>'}</div></div>` : ''}
 <p id="external-update-indicator" class="hint" hidden>Os dados foram modificados em outro acesso. Salve ou descarte suas alterações para carregar a atualização.</p>
 <form id="content-form" data-content="${esc(view.doc)}" data-view="${esc(state.contentTab)}" class="section-form">${contentFieldsHTML(view, docData)}<div class="form-footer"><button type="submit" class="btn btn-dark">SALVAR ${esc(view.title.toUpperCase())} →</button></div></form>
 </section><aside class="preview-side" data-preview-box="content"></aside></div>`;
}
function renderSettings() { const s = state.settings || {}; return `${pageHeader('DADOS DA LOJA', 'Configurações.', 'Atualize contato, localização, redes sociais e informações gerais.')}<div class="inline-editor-layout"><section class="surface settings-wrap"><p id="external-update-indicator" class="hint" hidden>Dados alterados em outro acesso. Salve ou descarte suas alterações para ver a atualização.</p><form id="settings-form" class="section-form">${fieldGroup('Informações da loja', `<div class="field-row">${input('name', 'Nome da loja', s.name || 'Galpão dos Tecidos', 'required maxlength="120"')}${input('whatsapp', 'WhatsApp (com DDD)', s.whatsapp || '5579999340043', 'required inputmode="tel"', 'Informe o DDD e o número. O código 55 do Brasil é acrescentado se necessário.')}</div><div class="field-row">${input('instagram', 'Instagram da loja (@usuario ou link do perfil)', s.instagram || '', 'placeholder="@daloja" autocapitalize="none" spellcheck="false"')}<p class="field-help">Ao salvar, o @, as fotos da seção Instagram e os contatos de WhatsApp do site são atualizados automaticamente.</p></div>`)}${fieldGroup('Localização', `<div class="field-row">${input('address', 'Endereço', s.address || 'Rua Felipe Santiago, 90', 'required')}${input('city', 'Cidade', s.city || 'Lagarto', 'required')}</div><div class="field-row">${input('state', 'Estado', s.state || 'SE', 'required maxlength="2"')}${input('reference', 'Ponto de referência', s.reference || 'Descendo o supermercado Fasouto')}</div>${textArea('openingHours', 'Horário de atendimento', s.openingHours || 'Confirme os horários pelo WhatsApp')}`)}<div class="form-footer"><button type="submit" class="btn btn-dark">SALVAR CONFIGURAÇÕES <span>→</span></button></div></form></section><aside class="preview-side" data-preview-box="settings"></aside></div>`; }
function subcategoryOptions(categoryId, chosen = '') {
    const category = categoryById(categoryId), subs = (category?.subcategories || []).map(s => typeof s === 'string' ? { id: slugify(s), name: s } : s);
    const options = [['', 'Sem subcategoria'], ...subs.map(x => [x.id, x.name])];
    return options.map(([value, label]) => `<option value="${esc(value)}" ${String(value) === String(chosen) ? 'selected' : ''}>${esc(label)}</option>`).join('');
}
function subcategoryRow(s = {}) {
    return `<div class="subcategory-row" data-sub-id="${esc(s.id || '')}"><label class="field">Nome da subcategoria<input type="text" class="subcategory-name" required maxlength="90" placeholder="Ex.: Gabardine" value="${esc(s.name || '')}"></label><button type="button" class="small-action danger" data-action="remove-subcategory">Excluir</button></div>`;
}
function productFields(p = {}) {
    const cats = sorted(state.categories).filter(c => c.active || c.id === p.categoryId);
    const current = categoryById(p.categoryId);
    const previousSub = (current?.subcategories || []).map(x => typeof x === 'string' ? { id: slugify(x), name: x } : x).find(x => x.id === p.subcategoryId || slugify(x.name) === slugify(p.subcategory || ''));
    return fieldGroup('Informações do tecido', `${input('name', 'Nome do tecido', p.name || '', 'required maxlength="140" placeholder="Ex.: Linhocell"')}
 <div class="field-row">${input('slug', 'Identificador amigável', p.slug || '', 'placeholder="gerado-automaticamente" pattern="[a-z0-9-]+"')}${select('categoryId', 'Categoria', [['', 'Selecione uma categoria'], ...cats.map(c => [c.id, c.name])], p.categoryId || '')}</div>
 <div class="field-row">
 ${select('status', 'Visibilidade no catálogo', [['published', 'Publicado no site'], ['draft', 'Oculto / rascunho'], ['archived', 'Arquivado']], p.status || 'draft')}</div>
 ${textArea('description', 'Descrição', p.description || '')}${textArea('details', 'Características (composição, textura e usos)', p.details || '')}`, 'Não cadastre cores ou estampas; elas serão informadas durante o atendimento.') +
        fieldGroup('Fotos do tecido', `${input('imageUrl', 'Foto principal (link HTTPS)', p.imageUrl || '', 'placeholder="https://... ou assets/img/tecidos/linho.webp" required')}<div class="existing-photo-set"><span class="field-help">FOTO ATUAL · ATUALIZA AO EDITAR</span><div id="product-image-preview">${img(p.imageUrl, 'image-preview prominent')}</div><div id="product-gallery-preview" class="gallery-preview-strip">${(p.imageUrls || []).map(x => img(x, 'image-preview small')).join('')}</div></div>${textArea('imageUrls', 'Galeria adicional — uma URL por linha', (p.imageUrls || []).join('\n'), 'placeholder="https://..."')}`, 'Não é necessário cadastrar as diferentes cores e estampas: inclua fotos representativas se desejar.') +
        fieldGroup('Consulta e disponibilidade', `${select('unit', 'Unidade comercializada', [['', 'Consultar com a loja'], ['metro', 'Metro'], ['quilo', 'Quilo'], ['ambos', 'Metro e quilo'], ['corte', 'Corte']], p.unit || '')}${select('availability', 'Disponibilidade', [['consultation', 'Sob consulta'], ['available', 'Disponível'], ['unavailable', 'Indisponível']], p.availability || 'consultation')}
 <div class="checkbox-group">${check('featured', 'Produto em destaque', p.featured || false)}${check('newArrival', 'Mostrar em novidades', p.newArrival || false)}</div>${input('order', 'Ordem de exibição', p.order ?? 0, 'type="number" min="0" step="1"')}`, 'Indisponível: aparece no catálogo, mas não pode ser adicionado à lista. Oculto: não aparece no site.');
}
function categoryFields(c = {}) {
    return fieldGroup('Grupo do catálogo', `${input('name', 'Nome do grupo', c.name || '', 'required maxlength="100"')}${input('slug', 'Identificador amigável', c.slug || '', 'placeholder="gerado-automaticamente" pattern="[a-z0-9-]+"')}${textArea('description', 'Descrição', c.description || '')}${input('imageUrl', 'Foto de capa (URL HTTPS)', c.imageUrl || '', 'type="text" placeholder="https://images.pexels.com/..."')}<div id="category-image-preview" class="existing-photo-set"><span class="field-help">FOTO ATUAL DA CATEGORIA</span>${img(c.imageUrl, 'image-preview prominent')}</div><div class="field-row">${input('order', 'Ordem de exibição', c.order ?? 0, 'type="number" step="1" min="0"')}${select('active', 'Situação', [['true', 'Ativo'], ['false', 'Oculto']], String(c.active !== false))}</div>`, 'Cada grupo reúne vários tecidos. Não crie uma categoria para cada tipo de produto.');
}
function transferFields(category) {
    const targets = sorted(state.categories).filter(c => c.id !== category.id && c.active);
    if (!targets.length)
        return '<p class="hint">Crie outra categoria ativa para poder transferir estes produtos.</p>';
    return fieldGroup('Transferir produtos', `<p>Todos os produtos de <b>${esc(category.name)}</b>, incluindo rascunhos e arquivados, serão movidos para a nova categoria sem alterar fotos ou descrições.</p><div class="field-row">${select('targetCategoryId', 'Categoria de destino', [['', 'Selecione uma categoria'], ...targets.map(c => [c.id, c.name])], '')}</div><p class="field-help">Os tecidos mantêm fotos e descrições; a subcategoria antiga será removida.</p>`);
}
function bannerFields(b = {}) { return fieldGroup('Mensagem do banner', `${input('eyebrow', 'Chamada pequena', b.eyebrow || 'GALPÃO DOS TECIDOS')}${input('title', 'Título principal', b.title || '', 'required')}${input('buttonText', 'Texto do botão', b.buttonText || 'VER TECIDOS')}${input('buttonUrl', 'Destino do botão', b.buttonUrl || '/catalogo.html', 'placeholder="/catalogo.html"')}`) + fieldGroup('Fotos e exibição', `${input('imageUrl', 'Imagem principal (URL)', b.imageUrl || '', 'type="url" required placeholder="https://..."')}<div id="banner-image-preview" class="existing-photo-set"><span class="field-help">BANNER ATUAL / NOVA FOTO</span>${img(b.imageUrl, 'image-preview banner')}</div>${input('mobileImageUrl', 'Imagem para celular (URL, opcional)', b.mobileImageUrl || '', 'type="url" placeholder="https://..."')}<div class="existing-photo-set"><span class="field-help">IMAGEM NO CELULAR (SE VAZIA, USA A PRINCIPAL)</span><div id="banner-mobile-image-preview">${img(b.mobileImageUrl || b.imageUrl, 'image-preview banner')}</div></div><div class="field-row three">${input('order', 'Ordem', b.order ?? 0, 'type="number" min="0" step="1"')}${input('duration', 'Tempo (segundos)', b.duration ?? 6, 'type="number" min="3" max="30" step="1"')}${select('active', 'Situação', [['true', 'Visível'], ['false', 'Oculto']], String(b.active !== false))}</div>`); }
function readBanner(form) {
    const eyebrow = fd(form, 'eyebrow'), title = fd(form, 'title'), buttonText = fd(form, 'buttonText');
    if (!title)
        throw new Error('Informe o título do banner.');
    const imageUrl = fd(form, 'imageUrl'), mobileImageUrl = fd(form, 'mobileImageUrl');
    validateUrl(imageUrl, 'Imagem principal', false);
    validateUrl(mobileImageUrl, 'Imagem para celular');
    const buttonUrl = fd(form, 'buttonUrl') || '/catalogo.html';
    // Aceita caminhos internos do site e URLs HTTPS, sem protocolos executáveis.
    try {
        const target = new URL(buttonUrl, 'https://galpao-local.invalid/');
        if (target.protocol !== 'https:' || (target.origin !== 'https://galpao-local.invalid' && !buttonUrl.startsWith('https://'))) {
            throw new Error('Destino inválido');
        }
    }
    catch {
        throw new Error('Destino do botão: use /catalogo.html ou uma URL HTTPS válida.');
    }
    const order = num(fd(form, 'order')), duration = num(fd(form, 'duration'));
    if (!Number.isInteger(order) || order < 0)
        throw new Error('A ordem do banner deve ser um número inteiro a partir de zero.');
    if (!Number.isInteger(duration) || duration < 3 || duration > 30)
        throw new Error('O tempo do banner deve estar entre 3 e 30 segundos.');
    return { eyebrow, title, buttonText, buttonUrl, imageUrl, mobileImageUrl, order, duration, active: fd(form, 'active') === 'true' };
}
// Prévia no site REAL: alterações locais enviadas exclusivamente ao iframe (não grava nada).
const previewTimers = new WeakMap();
const previewBoxes = new Set();
const previewObservers = new WeakMap();
function cleanupPreview(box) { if (!box)
    return; previewBoxes.delete(box); clearTimeout(previewTimers.get(box)); previewObservers.get(box)?.disconnect(); previewObservers.delete(box); try {
    sessionStorage.removeItem('galpao_preview_list_' + box.dataset.previewId);
    sessionStorage.removeItem('galpao_preview_cookies_' + box.dataset.previewId);
}
catch { } }
function previewBoxHTML() {
    return `<div class="preview-heading"><div><span class="eyebrow">SEU SITE, AGORA</span><h3>Prévia interativa</h3></div><span class="preview-tag">NÃO PUBLICADO</span></div>
  <p class="preview-explainer">Navegue pelo site real e teste os menus, a busca, o catálogo e a lista de interesse. Role dentro da prévia para explorar.</p>
  <div class="preview-origin"><span class="origin-dot"></span><span>Conectado ao site deste projeto</span><a href="${esc(new URL('index.html', getSiteBase()).href)}" target="_blank" rel="noopener noreferrer">ABRIR SITE PUBLICADO ↗</a></div>
  <div class="preview-toolbar"><button type="button" class="preview-device active" data-device="desktop">COMPUTADOR</button><button type="button" class="preview-device" data-device="mobile">CELULAR</button><button type="button" class="preview-refresh" aria-label="Voltar à seção em edição" title="Voltar à seção em edição">↻</button></div>
  <div class="preview-stage"><div class="preview-fallback"><strong>Carregando seu site...</strong><p>Os campos já cadastrados serão exibidos automaticamente.</p></div></div>
  <small class="preview-hint">A prévia começa na seção selecionada. Use ↻ para voltar a ela. Nada é publicado até você clicar em Salvar.</small>`;
}
function setupPreview(box) {
    if (!box)
        return;
    const stage = $('.preview-stage', box);
    if (!stage)
        return;
    if (!box.dataset.previewId)
        box.dataset.previewId = 'preview-' + (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
    const create = () => {
        previewBoxes.delete(box);
        const kind = box.dataset.previewBox || 'content', id = $('#edit-form')?.dataset.id || '';
        let path = 'index.html';
        if (kind === 'product')
            path = 'produto.html?id=' + encodeURIComponent(id || 'preview-product');
        else if (kind === 'category')
            path = 'index.html#categorias';
        else if (kind === 'promotions')
            path = 'index.html#catalog-promo';
        else if (kind === 'banner')
            path = 'index.html#hero';
        else if (kind === 'content') {
            const routes = { 'home-header': 'index.html', 'home-selection': 'index.html#novidades', 'home-groups': 'index.html#categorias', 'home-location': 'index.html#nossa-loja', 'home-instagram': 'index.html#instagram', 'catalog-list': 'catalogo.html', 'catalog-featured': 'ofertas.html', 'footer': 'index.html#footer' };
            if (state.contentTab === 'catalog-detail')
                path = 'produto.html?id=' + encodeURIComponent(state.products.find(p => p.status === 'published')?.id || state.products[0]?.id || 'preview-product');
            else
                path = routes[state.contentTab] || 'index.html';
        }
        const target = new URL(path, getSiteBase());
        target.searchParams.set('galpao_preview', '1');
        target.searchParams.set('galpao_preview_origin', location.origin);
        target.searchParams.set('galpao_preview_token', box.dataset.previewId);
        box.dataset.targetOrigin = target.origin;
        box.dataset.targetUrl = target.href;
        stage.replaceChildren();
        const frame = document.createElement('iframe');
        frame.className = 'preview-frame';
        frame.title = 'Prévia interativa do site, antes da publicação';
        frame.src = target.href;
        frame.loading = 'eager';
        previewBoxes.add(box);
        stage.append(frame);
        fitPreviewStage(box);
    };
    $$('[data-device]', box).forEach(btn => btn.addEventListener('click', () => {
        $$('[data-device]', box).forEach(b => b.classList.toggle('active', b === btn));
        stage.classList.toggle('mobile-device', btn.dataset.device === 'mobile');
        fitPreviewStage(box);
    }));
    $('.preview-refresh', box)?.addEventListener('click', create);
    if (typeof ResizeObserver !== 'undefined') {
        previewObservers.get(box)?.disconnect();
        const observer = new ResizeObserver(() => fitPreviewStage(box));
        observer.observe(stage);
        previewObservers.set(box, observer);
    }
    create();
}
function unsavedData(box) {
    const kind = box.dataset.previewBox, form = (kind === 'product' || kind === 'category' || kind === 'banner' || kind === 'transfer') ? $('#edit-form') : (kind === 'content' ? $('#content-form') : (kind === 'promotions' ? $('#promo-form') : $('#settings-form')));
    if (!form)
        return null;
    const snapshot = { products: state.products.map(x => ({ ...x })), categories: state.categories.map(x => ({ ...x })), banners: (state.banners.length || kind !== 'banner' ? state.banners : SITE_STARTER_BANNERS).map(x => ({ ...x })), contents: state.siteContent.map(x => ({ ...x })), settings: { ...state.settings } };
    if (['content', 'promotions', 'settings'].includes(kind) && form.dataset.dirty !== 'true') {
        snapshot.banners = state.banners.map(x => ({ ...x }));
        return snapshot;
    }
    const id = $('#edit-form')?.dataset.id || '';
    const field = (name) => fd(form, name);
    const put = (key, item, ref) => { const idx = snapshot[key].findIndex(x => x.id === ref); if (idx < 0)
        snapshot[key].push(item);
    else
        snapshot[key][idx] = item; };
    if (kind === 'product') {
        const ref = id || 'preview-product', old = state.products.find(x => x.id === id) || {};
        let categoryId = field('categoryId') || snapshot.categories[0]?.id || 'preview-category';
        if (!snapshot.categories.find(x => x.id === categoryId))
            snapshot.categories.push({ id: categoryId, name: 'Tecidos', active: true, subcategories: [] });
        snapshot.categories = snapshot.categories.map(c => c.id === categoryId ? { ...c, active: true } : c);
        put('products', { ...old, id: ref, name: field('name') || 'Nome do tecido', slug: field('slug') || 'preview', categoryId, subcategoryId: field('subcategoryId'), description: field('description') || 'Descrição do tecido', details: field('details'), imageUrl: field('imageUrl') || 'assets/img/hero-tecidos.webp', imageUrls: field('imageUrls').split('\n').filter(Boolean), unit: field('unit'), availability: field('availability') || 'consultation', featured: ff(form, 'featured'), newArrival: ff(form, 'newArrival'), status: 'published' }, ref);
    }
    else if (kind === 'category') {
        const ref = id || 'preview-category', old = state.categories.find(x => x.id === id) || {};
        put('categories', { ...old, id: ref, name: field('name') || 'Nova categoria', description: field('description'), imageUrl: field('imageUrl') || 'assets/img/hero-tecidos.webp', active: true, order: Number(field('order')) || 0, subcategories: [] }, ref);
    }
    else if (kind === 'banner') {
        const ref = id || 'preview-banner', old = state.banners.find(x => x.id === id) || SITE_STARTER_BANNERS.find(x => x.id === id) || {};
        put('banners', { ...old, id: ref, eyebrow: field('eyebrow'), title: field('title') || 'Novo banner', buttonText: field('buttonText'), buttonUrl: field('buttonUrl') || '/catalogo.html', imageUrl: field('imageUrl') || 'assets/img/hero-tecidos.webp', mobileImageUrl: field('mobileImageUrl'), order: id ? Number(field('order')) : -1, duration: Number(field('duration')) || 6, active: true }, ref);
        // Mantém os demais banners publicados para uma prévia fiel do carrossel.
        snapshot.banners = snapshot.banners.map(b => b.id === ref ? { ...b, order: -10000, active: true } : b);
    }
    else if (kind === 'content') {
        const key = form.dataset.content, view = contentViews[form.dataset.view], old = snapshot.contents.find(x => x.id === key) || { id: key };
        const item = { ...old };
        for (const [name] of (view?.fields || []))
            item[name] = name === 'images' ? field(name).split('\n').map(x => x.trim()).filter(Boolean) : field(name);
        put('contents', item, key);
    }
    else if (kind === 'promotions') {
        const old = snapshot.contents.find(c => c.id === 'home') || { id: 'home' };
        put('contents', { ...old, promoText: field('promoText'), promoDisclaimer: field('promoDisclaimer') }, 'home');
    }
    else if (kind === 'settings') {
        for (const name of ['name', 'whatsapp', 'instagram', 'address', 'city', 'state', 'reference', 'openingHours'])
            snapshot.settings[name] = field(name);
    }
    return snapshot;
}
function fitPreviewStage(box) {
    const stage = $('.preview-stage', box), frame = $('.preview-frame', stage);
    if (!stage || !frame)
        return;
    const mobile = $('.preview-device.active', box)?.dataset.device === 'mobile';
    const width = mobile ? 390 : 1280;
    const scale = Math.min(1, Math.max(0.1, stage.clientWidth / width));
    frame.style.width = width + 'px';
    frame.style.transform = 'scale(' + scale + ')';
    frame.style.transformOrigin = 'top left';
    frame.style.position = 'absolute';
    frame.style.top = '0';
    frame.style.left = Math.max(0, (stage.clientWidth - width * scale) / 2) + 'px';
    const height = mobile ? 780 : 850;
    frame.style.height = height + 'px';
    stage.style.height = Math.ceil(height * scale) + 'px';
}
function sendPreview(box) {
    const frame = $('.preview-frame', box);
    if (!frame?.contentWindow || !box.dataset.targetOrigin)
        return;
    const data = unsavedData(box);
    if (!data)
        return;
    try {
        frame.contentWindow.postMessage({ type: 'galpao-preview-update', token: box.dataset.previewId, data: JSON.parse(JSON.stringify(data)) }, box.dataset.targetOrigin);
    }
    catch (error) {
        console.warn('[Painel] Erro na prévia', error);
    }
}
function schedulePreview(box) { if (!box)
    return; clearTimeout(previewTimers.get(box)); previewTimers.set(box, setTimeout(() => sendPreview(box), 200)); }
window.addEventListener('message', ev => { if (ev.data?.type !== 'galpao-preview-ready')
    return; for (const box of previewBoxes) {
    if ($('.preview-frame', box)?.contentWindow === ev.source && ev.origin === box.dataset.targetOrigin && ev.data.token === box.dataset.previewId) {
        sendPreview(box);
        break;
    }
} });
function openEditor(kind, id = '') {
    let record = {};
    if (id) {
        const col = ({ product: 'products', category: 'categories', banner: 'banners', transfer: 'categories' })[kind];
        record = (state[col] || []).find(x => x.id === id) || (kind === 'banner' ? SITE_STARTER_BANNERS.find(x => x.id === id) : null) || {};
        if (!record.id) {
            notify('Item não encontrado.', true);
            return;
        }
    }
    if (kind === 'product' && !id && !state.categories.some(x => x.active)) {
        notify('Cadastre uma categoria antes de adicionar produtos.', true);
        nav('categories');
        return;
    }
    if (kind === 'transfer' && !state.categories.some(x => x.active && x.id !== id)) {
        notify('Cadastre outra categoria ativa antes de transferir os produtos.', true);
        return;
    }
    const labels = { product: 'produto', category: 'categoria', banner: 'banner', transfer: 'transferência' };
    $('#edit-form').dataset.kind = kind;
    $('#edit-form').dataset.id = id;
    $('#edit-form').dataset.mobileTab = 'edit';
    $$('[data-dialog-tab]').forEach(b => b.classList.toggle('selected', b.dataset.dialogTab === 'edit'));
    $('#dialog-title').textContent = kind === 'transfer' ? 'Transferir produtos' : (id ? 'Editar ' : 'Novo ') + labels[kind];
    $('#dialog-kicker').textContent = kind === 'transfer' ? 'REORGANIZAR CATÁLOGO' : id ? 'ALTERAR CADASTRO' : 'NOVO CADASTRO';
    $('#dialog-fields').innerHTML = { product: () => productFields(record), category: () => categoryFields(record), banner: () => bannerFields(record), transfer: () => transferFields(record) }[kind]();
    $('#save-button').textContent = kind === 'transfer' ? 'TRANSFERIR PRODUTOS' : 'SALVAR ALTERAÇÕES';
    $('#save-button').disabled = false;
    $('#dialog-preview').dataset.previewBox = kind;
    $('#dialog-preview').innerHTML = previewBoxHTML();
    $('#edit-dialog').showModal();
    $('#edit-dialog').scrollTop = 0;
    setTimeout(() => setupPreview($('#dialog-preview')), 0);
}
function fd(form, k) { return (form.elements.namedItem(k)?.value || '').trim(); }
function ff(form, k) { return Boolean(form.elements.namedItem(k)?.checked); }
function validateUrl(str, label, optional = true) { if (!urlOk(str, optional))
    throw new Error(`${label}: informe uma URL HTTPS válida.`); }
function uniqueSlug(kind, slug, id) { const arr = state[{ product: 'products', category: 'categories' }[kind]] || []; if (arr.some(x => x.slug === slug && x.id !== id))
    throw new Error('Este identificador já está em uso. Escolha outro.'); }
function readSubcategories(form, old = []) {
    const subs = $$('.subcategory-row', form).map(row => ({ id: row.dataset.subId || '', name: $('.subcategory-name', row)?.value.trim() || '' }));
    if (subs.some(x => !x.name))
        throw new Error('Preencha o nome de todas as subcategorias.');
    if (subs.length > 40)
        throw new Error('Uma categoria pode ter no máximo 40 subcategorias.');
    const keys = subs.map(x => slugify(x.name));
    if (new Set(keys).size !== keys.length)
        throw new Error('Não repita subcategorias com o mesmo nome.');
    const seen = new Set();
    return subs.map((s, i) => {
        let id = s.id || slugify(s.name);
        if (!id)
            throw new Error('Nome de subcategoria inválido.');
        if (seen.has(id))
            throw new Error('Existem identificadores repetidos nas subcategorias.');
        seen.add(id);
        return { id, name: s.name, order: i };
    });
}
function readProduct(form, id) {
    const original = state.products.find(p => p.id === id) || {}, name = fd(form, 'name');
    const slug = fd(form, 'slug') || original.slug || slugify(name);
    if (!name || !slug)
        throw new Error('Informe o nome do tecido.');
    uniqueSlug('product', slug, id);
    const categoryId = fd(form, 'categoryId'), category = categoryById(categoryId);
    if (!category)
        throw new Error('Selecione uma categoria válida.');
    const productStatus = fd(form, 'status');
    if (!['published', 'draft', 'archived'].includes(productStatus))
        throw new Error('Visibilidade inválida.');
    if (productStatus === 'published' && !category.active)
        throw new Error('Selecione uma categoria ativa para publicar.');
    const subcategoryId = fd(form, 'subcategoryId');
    const subcategory = (category.subcategories || []).map(s => typeof s === 'string' ? { id: slugify(s), name: s } : s).find(s => s.id === subcategoryId);
    if (subcategoryId && !subcategory)
        throw new Error('Subcategoria inválida para esta categoria.');
    const imageUrl = fd(form, 'imageUrl');
    validateUrl(imageUrl, 'Foto principal', false);
    const imageUrls = fd(form, 'imageUrls').split('\n').map(s => s.trim()).filter(Boolean);
    if (imageUrls.length > 12)
        throw new Error('Use até 12 fotos adicionais.');
    imageUrls.forEach(u => validateUrl(u, 'Foto adicional'));
    const availability = fd(form, 'availability');
    if (!['consultation', 'available', 'unavailable'].includes(availability))
        throw new Error('Disponibilidade inválida.');
    const selectedUnit = fd(form, 'unit');
    if (!['', 'metro', 'quilo', 'ambos', 'corte'].includes(selectedUnit))
        throw new Error('Unidade comercial inválida.');
    const order = Number(fd(form, 'order'));
    if (!Number.isInteger(order) || order < 0)
        throw new Error('Ordem de exibição inválida.');
    return { name, slug, categoryId, subcategoryId, subcategory: subcategory?.name || '', description: fd(form, 'description'), details: fd(form, 'details'), unit: selectedUnit, availability, imageUrl, imageUrls, featured: ff(form, 'featured'), newArrival: ff(form, 'newArrival'), order, status: productStatus, seoTitle: original.seoTitle || '', seoDescription: original.seoDescription || '' };
}
function readCategory(form, id) {
    const old = state.categories.find(c => c.id === id) || {};
    const name = fd(form, 'name'), slug = fd(form, 'slug') || old.slug || slugify(name);
    if (!name || !slug)
        throw new Error('Informe o nome da categoria.');
    uniqueSlug('category', slug, id);
    const imageUrl = fd(form, 'imageUrl');
    validateUrl(imageUrl, 'Foto da categoria');
    const active = fd(form, 'active') === 'true';
    const subcategories = old.subcategories || [];
    return { name, slug, description: fd(form, 'description'), imageUrl, subcategories, order: num(fd(form, 'order')) || 0, active };
}
async function saveDialog(event) {
    event.preventDefault();
    const form = event.currentTarget, kind = form.dataset.kind, id = form.dataset.id;
    const btn = $('#save-button');
    btn.disabled = true;
    try {
        if (kind === 'transfer') {
            const finished = await transferProducts(id, fd(form, 'targetCategoryId'), fd(form, 'targetSubcategoryId'));
            if (finished)
                $('#edit-dialog').close();
            return;
        }
        const col = { product: 'products', category: 'categories', banner: 'banners' }[kind];
        if (!col)
            return;
        const data = ({ product: () => readProduct(form, id), category: () => readCategory(form, id), banner: () => readBanner(form) })[kind]();
        const ref = id ? doc(db, col, id) : doc(collection(db, col));
        const original = (state[col] || []).find(x => x.id === id);
        if (kind === 'category' && id) {
            const changes = new Map((original?.subcategories || []).filter(x => typeof x === 'object').map(old => {
                const next = data.subcategories.find(sub => sub.id === old.id);
                return next && next.name !== old.name ? [old.id, next.name] : null;
            }).filter(Boolean));
            if (changes.size) {
                const affected = await getDocs(query(collection(db, 'products'), where('categoryId', '==', id)));
                if (affected.size > 300)
                    throw new Error('Há muitos produtos nesta categoria para renomear as subcategorias de uma vez. Entre em contato com o suporte.');
                const batch = writeBatch(db);
                batch.set(ref, { ...data, createdAt: original?.createdAt || serverTimestamp(), updatedAt: serverTimestamp() });
                for (const docSnap of affected.docs) {
                    const prod = docSnap.data();
                    const subId = prod.subcategoryId || (original.subcategories || []).find(old => slugify(old.name || old) === slugify(prod.subcategory || ''))?.id;
                    if (changes.has(subId))
                        batch.update(docSnap.ref, { subcategory: changes.get(subId), updatedAt: serverTimestamp() });
                }
                await batch.commit();
            }
            else
                await setDoc(ref, { ...data, createdAt: original?.createdAt || serverTimestamp(), updatedAt: serverTimestamp() });
        }
        else if (kind === 'banner' && !state.banners.length && !id) {
            const batch = writeBatch(db);
            for (const item of SITE_STARTER_BANNERS)
                batch.set(doc(db, 'banners', item.id), { ...item, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
            batch.set(ref, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
            await batch.commit();
        }
        else if (kind === 'banner' && !state.banners.length && SITE_STARTER_BANNERS.some(x => x.id === id)) {
            // Converte os banners originais do HTML em documentos ao salvar o primeiro;
            // os outros dois continuam aparecendo no carrossel e ficam editáveis.
            const batch = writeBatch(db);
            for (const originalBanner of SITE_STARTER_BANNERS) {
                const item = originalBanner.id === id ? { ...originalBanner, ...data } : originalBanner;
                batch.set(doc(db, 'banners', originalBanner.id), { ...item, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
            }
            await batch.commit();
        }
        else
            await setDoc(ref, { ...data, createdAt: original?.createdAt || serverTimestamp(), updatedAt: serverTimestamp() });
        $('#edit-dialog').close();
        notify('Alterações salvas com sucesso.');
    }
    catch (error) {
        notify(errorText(error), true);
    }
    finally {
        btn.disabled = false;
    }
}
$('#edit-form')?.addEventListener('submit', saveDialog);
$$('[data-dialog-tab]').forEach(btn => btn.addEventListener('click', () => { $('#edit-form').dataset.mobileTab = btn.dataset.dialogTab; $$('[data-dialog-tab]').forEach(b => b.classList.toggle('selected', b === btn)); if (btn.dataset.dialogTab === 'preview')
    schedulePreview($('#dialog-preview')); }));
$('#dialog-fields')?.addEventListener('click', event => {
    setTimeout(() => schedulePreview($('#dialog-preview')), 0);
    if (event.target.closest('[data-action="add-subcategory"]'))
        $('#subcategory-rows').insertAdjacentHTML('beforeend', subcategoryRow());
    if (event.target.closest('[data-action="remove-subcategory"]')) {
        const row = event.target.closest('.subcategory-row'), id = row?.dataset.subId, catId = $('#edit-form')?.dataset.id;
        const category = categoryById(catId), existing = (category?.subcategories || []).find(x => x.id === id);
        const linked = existing && state.products.some(p => p.categoryId === catId && (p.subcategoryId === id || (!p.subcategoryId && slugify(p.subcategory || '') === slugify(existing.name))));
        if (linked) {
            notify('Existem produtos nessa subcategoria. Mude os produtos de subcategoria antes de excluí-la.', true);
            return;
        }
        row?.remove();
    }
});
$('#dialog-fields')?.addEventListener('input', event => {
    schedulePreview($('#dialog-preview'));
    if (event.target.name === 'imageUrl') {
        for (const [id, className] of [['product-image-preview', 'image-preview prominent'], ['banner-image-preview', 'image-preview banner'], ['category-image-preview', 'image-preview prominent']]) {
            const area = $('#' + id);
            if (area) {
                if (id === 'product-image-preview')
                    area.innerHTML = img(event.target.value, className);
                else
                    area.innerHTML = '<span class="field-help">NOVA IMAGEM</span>' + img(event.target.value, className);
            }
        }
    }
    if (event.target.name === 'mobileImageUrl' && $('#banner-mobile-image-preview'))
        $('#banner-mobile-image-preview').innerHTML = img(event.target.value || $('#edit-form [name="imageUrl"]')?.value, 'image-preview banner');
    if (event.target.name === 'imageUrls') {
        $('#product-gallery-preview')?.replaceChildren(...event.target.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 12).map(x => { const span = document.createElement('span'); span.innerHTML = img(x, 'image-preview small'); return span; }));
    }
});
$('#dialog-fields')?.addEventListener('change', event => {
    schedulePreview($('#dialog-preview'));
    if (event.target.name === 'categoryId') {
        const sel = $('#subcategoryId');
        if (sel)
            sel.innerHTML = subcategoryOptions(event.target.value);
    }
    if (event.target.name === 'targetCategoryId') {
        const sel = $('#targetSubcategoryId');
        if (sel)
            sel.innerHTML = subcategoryOptions(event.target.value);
    }
});
async function transferProducts(sourceId, targetId, subcategoryId = '') {
    if (!sourceId || !targetId || sourceId === targetId)
        throw new Error('Selecione uma categoria de destino diferente da categoria atual.');
    const source = categoryById(sourceId), target = categoryById(targetId);
    if (!source || !target || !target.active)
        throw new Error('Selecione outra categoria ativa.');
    const sub = target.subcategories?.find(x => x.id === subcategoryId);
    if (subcategoryId && !sub)
        throw new Error('A subcategoria escolhida não pertence ao destino.');
    const found = await getDocs(query(collection(db, 'products'), where('categoryId', '==', sourceId)));
    if (found.empty) {
        notify('Esta categoria não possui produtos para transferir.');
        return;
    }
    const count = found.size;
    if (!await askConfirm(`Transferir ${count} ${count === 1 ? 'produto' : 'produtos'} de “${source.name}” para “${target.name}”? As fotografias, descrições e demais informações serão preservadas.`, { title: 'Confirmar transferência', confirmLabel: 'TRANSFERIR PRODUTOS' }))
        return false;
    let processed = 0;
    // Executa operações em blocos menores para não ultrapassar os limites de batched writes.
    // Em caso de falha após um bloco, os anteriores permanecem concluídos e o usuário recebe a contagem.
    try {
        const docs = found.docs;
        for (let i = 0; i < docs.length; i += 100) {
            const batch = writeBatch(db);
            for (const snapshot of docs.slice(i, i + 100))
                batch.update(snapshot.ref, { categoryId: targetId, subcategoryId: subcategoryId || '', subcategory: sub?.name || '', updatedAt: serverTimestamp() });
            await batch.commit();
            processed += Math.min(100, docs.length - i);
        }
        notify(`${processed} ${processed === 1 ? 'produto transferido' : 'produtos transferidos'} para ${target.name}.`);
        return true;
    }
    catch (error) {
        throw new Error(`${processed} de ${count} produtos transferidos. Confira a lista antes de tentar novamente. ${errorText(error)}`);
    }
}
async function deleteCategory(id) {
    const category = categoryById(id);
    if (!category)
        return;
    // Consulta os produtos atuais antes de permitir a exclusão da categoria.
    const found = await getDocs(query(collection(db, 'products'), where('categoryId', '==', id)));
    if (!found.empty) {
        const count = found.size;
        if (await askConfirm(`A categoria “${category.name}” possui ${count} ${count === 1 ? 'produto' : 'produtos'}. Transfira-os antes de excluir. Deseja abrir a transferência agora?`, { title: 'Categoria com produtos', confirmLabel: 'ABRIR TRANSFERÊNCIA' }))
            openEditor('transfer', id);
        return;
    }
    if (!await askConfirm(`Excluir definitivamente a categoria “${category.name}”? Esta ação não pode ser desfeita.`, { title: 'Excluir categoria', confirmLabel: 'EXCLUIR CATEGORIA', danger: true }))
        return;
    const batch = writeBatch(db);
    batch.delete(doc(db, 'categories', id));
    batch.set(doc(db, 'settings', 'store'), { catalogInitialized: true }, { merge: true });
    await batch.commit();
    notify('Categoria excluída.');
}
async function deleteProduct(id) {
    const p = state.products.find(x => x.id === id);
    if (!p)
        return;
    if (!await askConfirm(`Excluir definitivamente o tecido “${p.name}”? A exclusão não poderá ser desfeita.`, { title: 'Excluir tecido', confirmLabel: 'EXCLUIR TECIDO', danger: true }))
        return;
    try {
        const batch = writeBatch(db);
        batch.delete(doc(db, 'products', id));
        batch.set(doc(db, 'settings', 'store'), { catalogInitialized: true }, { merge: true });
        await batch.commit();
        notify('Tecido excluído do catálogo.');
    }
    catch (e) {
        notify(errorText(e), true);
    }
}
async function archiveItem(kind, id) { if (kind === 'product') {
    const p = state.products.find(x => x.id === id);
    if (!p)
        return;
    const next = p.status === 'archived' ? 'draft' : 'archived';
    const label = next === 'archived' ? 'Arquivar' : 'Restaurar';
    if (!await askConfirm(`${label} o produto “${p.name}”?`, { title: `${label} produto`, confirmLabel: label.toUpperCase(), danger: next === 'archived' }))
        return;
    try {
        await setDoc(doc(db, 'products', id), { status: next, updatedAt: serverTimestamp() }, { merge: true });
        notify('Situação atualizada.');
    }
    catch (err) {
        notify(errorText(err), true);
    }
} }
async function toggleBanner(id) {
    const b = state.banners.find(x => x.id === id) || SITE_STARTER_BANNERS.find(x => x.id === id);
    if (!b)
        return;
    try {
        if (!state.banners.length && SITE_STARTER_BANNERS.some(x => x.id === id)) {
            const batch = writeBatch(db);
            for (const item of SITE_STARTER_BANNERS)
                batch.set(doc(db, 'banners', item.id), { ...item, active: item.id === id ? !item.active : item.active, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
            await batch.commit();
        }
        else
            await setDoc(doc(db, 'banners', id), { active: !b.active, updatedAt: serverTimestamp() }, { merge: true });
        notify('Banner atualizado.');
    }
    catch (err) {
        notify(errorText(err), true);
    }
}
async function saveContent(event) { event.preventDefault(); const form = event.target; const key = form.dataset.content, fields = contentViews[form.dataset.view]?.fields || []; const data = {}; for (const [id] of fields) {
    const text = fd(form, id);
    if (id === 'brandLogoUrl' && !urlOk(text)) {
        notify('O logotipo deve ser uma URL HTTPS ou um arquivo de imagem dentro de assets/img/.', true);
        return;
    }
    if (id === 'feedUrl' && text && !/^https:\/\/(?:www\.)?snapwidget\.com\/embed\/\d+\/?$/.test(text)) {
        notify('Cole somente a URL do iframe SnapWidget, não o código HTML.', true);
        return;
    }
    if (id === 'images') {
        const imgs = text.split('\n').map(x => x.trim()).filter(Boolean);
        if (imgs.length > 12) {
            notify('Use no máximo 12 imagens para o Instagram.', true);
            return;
        }
        for (const u of imgs) {
            if (!urlOk(u)) {
                notify('As imagens do Instagram precisam ser URLs HTTPS válidas.', true);
                return;
            }
        }
        data.images = imgs;
    }
    else
        data[id] = text;
} const button = $('button[type="submit"]', form); button.disabled = true; try {
    await setDoc(doc(db, 'siteContent', key), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    form.dataset.dirty = 'false';
    notify('Textos publicados.');
    render();
}
catch (err) {
    notify(errorText(err), true);
}
finally {
    button.disabled = false;
} }
async function saveSettings(event) {
    event.preventDefault();
    const form = event.target;
    const fields = ['name', 'whatsapp', 'instagram', 'address', 'city', 'state', 'reference', 'openingHours'];
    const data = Object.fromEntries(fields.map(name => [name, fd(form, name)]));
    data.whatsapp = whatsappNumber(data.whatsapp);
    if (!data.whatsapp) {
        notify('Informe o número do WhatsApp com DDD.', true);
        return;
    }
    const profile = instagramProfile(data.instagram);
    if (data.instagram && !profile) {
        notify('Informe o @ ou o link do perfil do Instagram, não de uma publicação.', true);
        return;
    }
    data.instagram = profile?.href || '';
    const button = $('button[type="submit"]', form);
    button.disabled = true;
    try {
        await setDoc(doc(db, 'settings', 'store'), { ...data, updatedAt: serverTimestamp() }, { merge: true });
        form.dataset.dirty = 'false';
        notify('Configurações publicadas.');
        render();
    } catch (err) {
        notify(errorText(err), true);
    } finally {
        button.disabled = false;
    }
}
async function savePromotion(event) {
    event.preventDefault();
    const form = event.target;
    const data = { promoText: fd(form, 'promoText'), promoDisclaimer: fd(form, 'promoDisclaimer'), updatedAt: serverTimestamp() };
    const btn = $('button[type="submit"]', form);
    btn.disabled = true;
    try {
        await setDoc(doc(db, 'siteContent', 'home'), data, { merge: true });
        form.dataset.dirty = 'false';
        notify('Faixa amarela atualizada no site.');
        render();
    }
    catch (err) {
        notify(errorText(err), true);
    }
    finally {
        btn.disabled = false;
    }
}
$('#main-content')?.addEventListener('submit', event => { if (event.target.id === 'content-form')
    saveContent(event);
else if (event.target.id === 'settings-form')
    saveSettings(event);
else if (event.target.id === 'promo-form')
    savePromotion(event); });
$('#main-content')?.addEventListener('input', event => {
    const editedForm = event.target.closest('#content-form,#settings-form,#promo-form');
    if (editedForm) {
        editedForm.dataset.dirty = 'true';
        schedulePreview($('[data-preview-box]', $('#main-content')));
        if (event.target.name === 'brandLogoUrl') {
            if ($('#logo-image-preview'))
                $('#logo-image-preview').innerHTML = '<span class="field-help">LOGOTIPO EM EDIÇÃO</span>' + img(event.target.value, 'image-preview small');
            if ($('#header-logo-preview'))
                $('#header-logo-preview').innerHTML = img(event.target.value, 'image-preview prominent');
        }
        if (event.target.name === 'images' && $('#instagram-photos-preview'))
            $('#instagram-photos-preview').innerHTML = event.target.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 12).map(x => img(x, 'image-preview small')).join('');
    }
    if (event.target.id === 'list-search') {
        state.search = event.target.value;
        const start = event.target.selectionStart;
        render();
        const fld = $('#list-search');
        if (fld) {
            fld.focus();
            fld.setSelectionRange(start, start);
        }
    }
});
$('#main-content')?.addEventListener('change', event => { if (event.target.closest('#content-form,#settings-form,#promo-form')) {
    event.target.closest('form').dataset.dirty = 'true';
    schedulePreview($('[data-preview-box]', $('#main-content')));
} if (event.target.id === 'list-filter') {
    state.filter = event.target.value;
    render();
} });
const main = $('#main-content');
main?.addEventListener('click', async (event) => {
    const navBtn = event.target.closest('[data-nav]');
    if (navBtn) {
        nav(navBtn.dataset.nav);
        return;
    }
    const tab = event.target.closest('[data-content-view],[data-content-page],[data-content-redirect]');
    if (tab) {
        const form = $('#content-form[data-dirty="true"]');
        if (form) {
            if (!await askConfirm('Descartar as alterações não publicadas desta seção?', { title: 'Alterações não salvas', confirmLabel: 'DESCARTAR' }))
                return;
            form.dataset.dirty = 'false';
        }
        if (tab.dataset.contentRedirect) {
            nav(tab.dataset.contentRedirect);
            return;
        }
        if (tab.dataset.contentPage) {
            const first = { home: 'home-header', catalog: 'catalog-list', footer: 'footer' };
            state.contentTab = first[tab.dataset.contentPage] || 'home-selection';
        }
        else
            state.contentTab = tab.dataset.contentView;
        render();
        return;
    }
    const btn = event.target.closest('[data-action]');
    if (!btn)
        return;
    const op = btn.dataset.action, kind = btn.dataset.kind || '', id = btn.dataset.id || '';
    if (op === 'new')
        openEditor(kind);
    else if (op === 'edit')
        openEditor(kind, id);
    else if (op === 'archive')
        await archiveItem(kind, id);
    else if (op === 'transfer')
        openEditor('transfer', id);
    else if (op === 'delete-category') {
        try {
            await deleteCategory(id);
        }
        catch (error) {
            notify(errorText(error), true);
        }
    }
    else if (op === 'toggle')
        await toggleBanner(id);
    else if (op === 'edit-promo') {
        nav('promotions');
    }
    else if (op === 'delete-product')
        await deleteProduct(id);
});
$('#panel-nav')?.addEventListener('click', event => { const btn = event.target.closest('[data-nav]'); if (btn)
    nav(btn.dataset.nav); });
$('.sidebar-top')?.addEventListener('click', event => { const btn = event.target.closest('[data-nav]'); if (btn)
    nav(btn.dataset.nav); });
$('.sidebar-bottom')?.addEventListener('click', event => { if (event.target.closest('[data-close-sidebar]'))
    closeSidebar(); });
$$('[data-close-sidebar]').forEach(btn => btn.addEventListener('click', closeSidebar));
window.addEventListener('hashchange', () => { const page = location.hash.slice(1); if (titleByPage[page])
    nav(page); });
