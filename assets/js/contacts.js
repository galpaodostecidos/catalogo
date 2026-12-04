/* Contatos públicos da loja: mesma validação no painel e na vitrine. */
export function instagramProfile(value) {
    const raw = String(value || '').trim();
    if (!raw) return null;
    try {
        const candidate = raw.startsWith('@')
            ? 'https://www.instagram.com/' + raw.slice(1) + '/'
            : /^(?:www\.)?instagram\.com\//i.test(raw) ? 'https://' + raw : raw;
        const url = new URL(candidate);
        const name = url.pathname.replace(/^\/+|\/+$/g, '');
        const reserved = ['p', 'reel', 'reels', 'explore', 'accounts', 'stories', 'direct', 'tv', 'about', 'developer', 'web'];
        if (url.protocol !== 'https:' || !['instagram.com', 'www.instagram.com'].includes(url.hostname)
            || url.username || url.password || url.port || !/^[a-zA-Z0-9._]{1,30}$/.test(name)
            || reserved.includes(name.toLowerCase())) return null;
        return { href: 'https://www.instagram.com/' + name + '/', name: '@' + name };
    } catch {
        return null;
    }
}

export function whatsappNumber(value) {
    const raw = String(value || '').trim();
    if (!/^[+\d\s().-]+$/.test(raw)) return '';
    let digits = raw.replace(/\D/g, '');
    if (/^\d{10,11}$/.test(digits)) digits = '55' + digits;
    return /^55\d{10,11}$/.test(digits) ? digits : '';
}

// Preserve o número já usado pelo projeto quando ainda não existe configuração.
export function storeWhatsapp(config = {}) {
    return whatsappNumber(config.whatsapp ?? '5579999340043');
}
