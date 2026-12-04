/* Site público: leitura SOMENTE de documentos publicados no projeto Firebase configurado.
   Sem autenticação e sem permissões de escrita. */
import { firebaseConfig } from './firebase-config.js';
import { normalizeStore, renderStore } from './store-render.js?v=15';
import './site.js?v=15';
// O SDK Firebase é importado somente quando necessário (demo local funciona offline).
let initializeApp, getFirestore, collection, doc, getDocFromServer, getDocsFromServer, query, where, limit, startAfter, onSnapshot;
// A prévia é ativada somente no iframe do painel. Nenhuma alteração é persistida.
const previewSearch = new URLSearchParams(location.search);
const previewOn = previewSearch.get('galpao_preview') === '1' && parent !== window;
const previewToken = previewSearch.get('galpao_preview_token');
let previewOrigin = '';
let previewOverride = false;
let firstPreviewRender = true;
if (previewOn && previewToken) {
    try {
        const origin = new URL(previewSearch.get('galpao_preview_origin')).origin;
        if (origin === location.origin)
            previewOrigin = origin;
    }
    catch { }
    if (previewOrigin) {
        window.addEventListener('message', event => {
            if (event.source !== parent || event.origin !== previewOrigin || event.data?.token !== previewToken || event.data?.type !== 'galpao-preview-update')
                return;
            const raw = event.data.data;
            if (!raw || !Array.isArray(raw.products) || !Array.isArray(raw.categories) || !Array.isArray(raw.banners) || !Array.isArray(raw.contents) || typeof raw.settings !== 'object')
                return;
            try {
                const preview = normalizeStore(raw);
                previewOverride = true;
                window.STORE_DATA = preview;
                renderStore(preview);
                document.documentElement.classList.add('galpao-in-preview');
                document.querySelector('.catalog-sync-warning')?.remove();
                if (firstPreviewRender) {
                    firstPreviewRender = false;
                    if (location.hash)
                        requestAnimationFrame(() => { const section = document.getElementById(location.hash.slice(1)); if (section) {
                            const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
                            window.scrollTo({ top: Math.max(0, window.scrollY + section.getBoundingClientRect().top - padding), behavior: 'instant' });
                        } });
                }
            }
            catch (e) {
                console.error('[Prévia] Dados inválidos:', e);
            }
        });
        const base = new URL('./', location.href);
        const pages = new Set(['index.html', 'catalogo.html', 'ofertas.html', 'produto.html', 'politica-de-cookies.html', 'politica-de-privacidade.html']);
        function previewUrl(value) {
            const url = new URL(value, location.href);
            if (url.origin !== location.origin || !url.pathname.startsWith(base.pathname) || !pages.has(url.pathname.slice(base.pathname.length) || 'index.html'))
                return null;
            url.searchParams.set('galpao_preview', '1');
            url.searchParams.set('galpao_preview_origin', previewOrigin);
            url.searchParams.set('galpao_preview_token', previewToken);
            return url.href;
        }
        window.galpaoPreviewNavigate = value => { const url = previewUrl(value); if (url)
            location.assign(url); };
        window.addEventListener('pageshow', event => { if (event.persisted)
            previewReady(); });
        document.addEventListener('click', event => {
            const link = event.target.closest('a[href]');
            if (!link || event.defaultPrevented)
                return;
            const url = new URL(link.href, location.href), destination = previewUrl(url.href);
            if (destination) {
                event.preventDefault();
                location.assign(destination);
            }
            else if (url.protocol === 'https:' || url.protocol === 'http:') {
                event.preventDefault();
                window.open(url.href, '_blank', 'noopener,noreferrer');
            }
        }, true);
    }
}
function previewReady() {
    if (previewOn && previewOrigin) {
        parent.postMessage({ type: 'galpao-preview-ready', token: previewToken }, previewOrigin);
    }
}
async function publicCollection(db, name, field, value, max = 1000) {
    const result = [];
    let last = null;
    while (result.length < max) {
        const pageSize = Math.min(100, max - result.length);
        const parts = [where(field, '==', value), limit(pageSize)];
        if (last)
            parts.push(startAfter(last));
        const snapshot = await getDocsFromServer(query(collection(db, name), ...parts));
        result.push(...snapshot.docs.map(d => ({ ...d.data(), id: d.id })));
        if (snapshot.docs.length < pageSize)
            break;
        last = snapshot.docs.at(-1);
    }
    return result;
}
async function publicContent(db, id) { const snap = await getDocFromServer(doc(db, 'siteContent', id)); return snap.exists() ? { ...snap.data(), id } : { id }; }
async function start() {
    if (previewOn && previewOrigin) {
        document.documentElement.classList.add('galpao-in-preview');
        previewReady();
        return;
    }
    // Testes locais: visualização explícita dos 23 tecidos de referência, sem usar dados
    // em cache quando o Firebase estiver indisponível. Nunca é possível em produção.
    const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    const params = new URLSearchParams(location.search);
    if (isLocal) {
        if (params.get('demo') === '1')
            sessionStorage.setItem('galpaoDemo', '1');
        if (params.get('demo') === '0')
            sessionStorage.removeItem('galpaoDemo');
        if (sessionStorage.getItem('galpaoDemo') === '1') {
            try {
                const response = await fetch('assets/data/catalogo-inicial.json', { cache: 'no-store' });
                if (!response.ok)
                    throw new Error('Dados iniciais não encontrados.');
                const seed = await response.json();
                const store = normalizeStore({ ...seed, banners: [], contents: [], settings: { whatsapp: '5579999340043', address: 'Rua Felipe Santiago, 90', city: 'Lagarto', state: 'SE', reference: 'Descendo o supermercado Fasouto' } });
                window.STORE_DATA = store;
                renderStore(store);
                const demo = document.createElement('div');
                demo.className = 'demo-ribbon';
                demo.textContent = 'VISUALIZAÇÃO DE TESTE · Dados ilustrativos, sem conexão ao catálogo publicado';
                document.body.prepend(demo);
                previewReady();
                return;
            }
            catch (err) {
                console.error('[Galpão] Falha na demonstração local', err);
            }
        }
    }
    // Cada fonte pública tem seu próprio estado. Uma leitura negada (por exemplo,
    // siteContent/header) não impede a exibição dos produtos ou da faixa amarela.
    const next = { products: [], categories: [], banners: [], contents: [], settings: {} };
    const errors = new Map();
    const confirmed = new Set();
    let catalogWasInitialized = false;
    // A vitrine inicial usa exclusivamente as fotografias locais incluídas no projeto.
    // Nunca serve como fallback de uma consulta negada ou de um catálogo já publicado.
    let starter = null;
    try {
        const response = await fetch('assets/data/catalogo-inicial.json');
        if (response.ok) {
            const data = await response.json();
            if (data.catalogVersion === 3 && data.products.length === 23 && data.categories.length === 4)
                starter = data;
        }
    }
    catch (error) {
        console.warn('[Galpão] Catálogo inicial indisponível.', error);
    }
    let lastSignature = '', syncTimer;
    const contentIds = ['home', 'header', 'location', 'instagram', 'footer', 'catalog'];
    function warning() {
        const area = document.querySelector('#catalog-grid') || document.querySelector('#arrivals-track') || document.querySelector('main');
        if (!area)
            return;
        const failed = errors.has('firebase') || errors.has('products') || errors.has('categories') || (errors.has('settings') && !next.products.length);
        let note = area.querySelector('.catalog-sync-warning');
        if (!failed) {
            note?.remove();
            return;
        }
        if (!note) {
            note = document.createElement('p');
            note.className = 'catalog-empty-note catalog-sync-warning';
            note.setAttribute('role', 'status');
            area.prepend(note);
        }
        note.textContent = 'Não conseguimos carregar todo o catálogo agora. Atualize a página ou consulte nossa equipe pelo WhatsApp.';
    }
    function refresh() {
        if (previewOverride)
            return;
        clearTimeout(syncTimer);
        syncTimer = setTimeout(() => {
            try {
                // Não inventa ofertas nem reexibe produtos arquivados quando uma consulta falha.
                const contents = next.contents.slice();
                if (!contents.some(c => c.id === 'home'))
                    contents.push({ id: 'home', promoText: '' });
                const useStarter = starter && !catalogWasInitialized &&
                    ['products', 'categories', 'settings'].every(key => confirmed.has(key) && !errors.has(key)) &&
                    !next.settings.catalogInitialized && !next.products.length && !next.categories.length;
                const raw = { ...next, contents, ...(useStarter ? { products: starter.products, categories: starter.categories, settings: { whatsapp: '5579999340043', ...next.settings } } : {}) };
                const signature = JSON.stringify(raw);
                if (signature !== lastSignature) {
                    const store = normalizeStore(raw);
                    window.STORE_DATA = store;
                    renderStore(store);
                    lastSignature = signature;
                }
            }
            catch (error) {
                console.error('[Galpão] Falha ao renderizar:', error);
            }
            warning();
        }, 100);
    }
    function fail(key, error) { errors.set(key, error); console.warn('[Galpão] Falha na leitura pública ' + key, error?.code || error?.message || error); refresh(); }
    function apply(key, value) {
        errors.delete(key);
        confirmed.add(key);
        if ((key === 'products' || key === 'categories') && value.length > 0)
            catalogWasInitialized = true;
        if (key === 'settings' && value.catalogInitialized === true)
            catalogWasInitialized = true;
        if (key.startsWith('siteContent/')) {
            const id = key.split('/')[1];
            next.contents = [...next.contents.filter(c => c.id !== id), value].sort((a, b) => a.id.localeCompare(b.id));
        }
        else
            next[key] = value;
        refresh();
    }
    // As consultas têm um limite de espera individual; um atraso não trava a interface.
    function deadline(promise, label, ms = 10000) { let timer; return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Tempo limite: ' + label)), ms); })]).finally(() => clearTimeout(timer)); }
    try {
        const [appSdk, firestoreSdk] = await deadline(Promise.all([
            import('https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js'),
            import('https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js')
        ]), 'SDK Firebase');
        ({ initializeApp } = appSdk);
        ({ getFirestore, collection, doc, getDocFromServer, getDocsFromServer, query, where, limit, startAfter, onSnapshot } = firestoreSdk);
        const app = initializeApp(firebaseConfig), db = getFirestore(app);
        // Produtos e categorias são consultados separadamente, sem depender dos textos.
        const loads = [
            ['products', () => publicCollection(db, 'products', 'status', 'published')],
            ['categories', () => publicCollection(db, 'categories', 'active', true)],
            ['banners', () => publicCollection(db, 'banners', 'active', true, 40)],
            ['settings', async () => { const snap = await getDocFromServer(doc(db, 'settings', 'store')); return snap.exists() ? snap.data() : {}; }],
            ...contentIds.map(id => ['siteContent/' + id, () => publicContent(db, id)])
        ];
        await Promise.allSettled(loads.map(async ([key, read]) => { try {
            apply(key, await deadline(read(), key));
        }
        catch (error) {
            fail(key, error);
        } }));
        // O catálogo inicial só é usado enquanto o banco confirmado estiver vazio e não inicializado.
        refresh();
        const listen = (key, ref, handler) => { try {
            onSnapshot(ref, handler, err => fail(key, err));
        }
        catch (err) {
            fail(key, err);
        } };
        function liveCollection(key, field, value, max = 1000) {
            let revision = 0;
            listen(key, query(collection(db, key), where(field, '==', value), limit(Math.min(100, max))), async () => {
                const current = ++revision;
                try {
                    const fresh = await deadline(publicCollection(db, key, field, value, max), key);
                    if (current === revision)
                        apply(key, fresh);
                }
                catch (err) {
                    if (current === revision)
                        fail(key, err);
                }
            });
        }
        liveCollection('products', 'status', 'published');
        liveCollection('categories', 'active', true);
        liveCollection('banners', 'active', true, 40);
        listen('settings', doc(db, 'settings', 'store'), snap => { if (!snap.metadata.fromCache)
            apply('settings', snap.exists() ? snap.data() : {}); });
        for (const id of contentIds)
            listen('siteContent/' + id, doc(db, 'siteContent', id), snap => apply('siteContent/' + id, snap.exists() ? { ...snap.data(), id } : { id }));
    }
    catch (error) {
        // Mesmo se o SDK estiver indisponível, menu, navegação e layout estático continuam.
        errors.set('firebase', error);
        console.error('[Galpão] Não foi possível iniciar o Firebase público:', error);
        warning();
    }
}
start();
