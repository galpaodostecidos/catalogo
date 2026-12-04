/* Preferências de armazenamento e mapa externo. Sem scripts de marketing/analytics. */
(() => {
    'use strict';
    const params = new URLSearchParams(location.search);
    const inPreview = params.get('galpao_preview') === '1' && parent !== window && !!params.get('galpao_preview_token');
    const KEY = inPreview ? 'galpao_preview_cookies_' + params.get('galpao_preview_token') : 'galpao_cookie_preferences_v1';
    const storage = () => inPreview ? sessionStorage : localStorage;
    const $ = (s, r = document) => r.querySelector(s);
    function get() { try {
        const v = JSON.parse(storage().getItem(KEY));
        return v && typeof v.optionalMaps === 'boolean' ? v : null;
    }
    catch {
        return null;
    } }
    function set(optionalMaps) { const value = { essential: true, optionalMaps: !!optionalMaps, updatedAt: new Date().toISOString() }; try {
        storage().setItem(KEY, JSON.stringify(value));
    }
    catch { } ; return value; }
    function mapFrame() { return $('.home-map'); }
    function enableMap() {
        const root = mapFrame();
        if (!root || $('iframe', root))
            return;
        const query = [window.STORE_DATA?.config?.address || 'Rua Felipe Santiago, 90', window.STORE_DATA?.config?.city || 'Lagarto', window.STORE_DATA?.config?.state || 'SE', 'Brasil'].join(', ');
        const frame = document.createElement('iframe');
        frame.src = 'https://www.google.com/maps?q=' + encodeURIComponent(query) + '&output=embed';
        frame.title = 'Mapa externo da loja — Google Maps';
        frame.loading = 'lazy';
        frame.referrerPolicy = 'no-referrer-when-downgrade';
        root.replaceChildren(frame);
    }
    function disableMap() { const root = mapFrame(); if (!root)
        return; root.replaceChildren(); root.insertAdjacentHTML('beforeend', '<div class="map-consent"><strong>Visite nossa loja</strong><p>O mapa é fornecido pelo Google. Ele só será carregado se você permitir esse recurso ou solicitar sua abertura.</p><button id="load-map" type="button">CARREGAR MAPA</button></div>'); }
    const banner = document.createElement('section');
    banner.className = 'cookie-banner';
    banner.id = 'cookie-banner';
    banner.setAttribute('aria-label', 'Preferências de cookies');
    banner.hidden = true;
    banner.innerHTML = '<div><span class="cookie-eyebrow">SUA PRIVACIDADE</span><h2>Você escolhe como navegar.</h2><p>Usamos armazenamento essencial para lembrar sua lista de interesse. O mapa externo é opcional. <a class="cookie-policy-link" href="' + (document.body.dataset.depth === '1' ? '../' : '') + 'politica-de-cookies.html">Leia nossa Política de Cookies.</a></p></div><div class="cookie-actions"><button type="button" class="cookie-btn primary" data-cookie-accept>ACEITAR OPCIONAIS</button><button type="button" class="cookie-btn" data-cookie-reject>RECUSAR OPCIONAIS</button><button type="button" class="cookie-btn link" data-cookie-settings>PERSONALIZAR</button></div>';
    const backdrop = document.createElement('div');
    backdrop.className = 'cookie-settings';
    backdrop.hidden = true;
    backdrop.id = 'cookie-settings';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'cookie-settings-title');
    backdrop.innerHTML = '<div class="cookie-settings-card"><span class="cookie-eyebrow">PREFERÊNCIAS</span><h2 id="cookie-settings-title">Sua privacidade.</h2><p>Você pode mudar suas escolhas a qualquer momento. O funcionamento da lista de interesse depende de armazenamento local essencial.</p><div class="cookie-option"><div><strong>Armazenamento essencial</strong><p>Preferências de navegação, lista de interesse. Não usamos esse armazenamento para publicidade.</p></div><span class="cookie-required">SEMPRE ATIVO</span></div><label class="cookie-option"><div><strong>Google Maps (opcional)</strong><p>Ao permitir, o mapa da loja poderá carregar conteúdos e dados de conexão de um serviço externo.</p></div><input type="checkbox" id="cookie-maps-option" aria-label="Permitir Google Maps"></label><div class="cookie-settings-actions"><button class="cookie-btn" data-cookie-dismiss type="button">VOLTAR</button><button class="cookie-btn primary" data-cookie-save type="button">SALVAR ESCOLHAS</button></div></div>';
    document.body.append(banner, backdrop);
    const option = $('#cookie-maps-option');
    let returnFocus = null;
    function openSettings() { returnFocus = document.activeElement; option.checked = Boolean(get()?.optionalMaps); backdrop.hidden = false; $('#cookie-settings-title').focus?.(); option.focus(); }
    function closeSettings() { backdrop.hidden = true; returnFocus?.focus?.(); }
    function apply(prefs) { if (prefs?.optionalMaps)
        enableMap();
    else
        disableMap(); }
    function choose(enabled) { const pref = set(enabled); apply(pref); banner.hidden = true; closeSettings(); }
    banner.querySelector('[data-cookie-accept]').addEventListener('click', () => choose(true));
    banner.querySelector('[data-cookie-reject]').addEventListener('click', () => choose(false));
    banner.querySelector('[data-cookie-settings]').addEventListener('click', openSettings);
    backdrop.querySelector('[data-cookie-dismiss]').addEventListener('click', closeSettings);
    backdrop.querySelector('[data-cookie-save]').addEventListener('click', () => choose(option.checked));
    backdrop.addEventListener('click', ev => { if (ev.target === backdrop)
        closeSettings(); });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !backdrop.hidden) {
        ev.preventDefault();
        closeSettings();
    } });
    document.addEventListener('click', ev => { if (ev.target.closest('[data-open-cookie-settings]')) {
        ev.preventDefault();
        openSettings();
    }
    else if (ev.target.closest('#load-map')) {
        if (!get()?.optionalMaps) {
            choose(true);
        }
        else
            enableMap();
    } });
    // O mapa não é solicitado durante a primeira visita, sem uma escolha explícita.
    const prefs = get();
    banner.hidden = !!prefs;
    apply(prefs);
    // Página de política e previews não devem ter avisos empilhados sobre o editor.
    if (inPreview)
        banner.hidden = true;
})();
