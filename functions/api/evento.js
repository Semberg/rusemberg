// Recebe as estatísticas anônimas do site e as grava no banco de dados,
// acrescentando a cidade e o estado aproximados, estimados pela rede da Cloudflare.
// O endereço IP do visitante não é repassado nem guardado.
const RPC = 'https://nbhgumvxbjaosdupxzph.supabase.co/rest/v1/rpc/registrar_evento_site';
const CHAVE = 'sb_publishable_T2tLyvBffPszI9rSGF-FfA_kPJTzpGn'; // chave pública: só permite registrar eventos

// Acessos vindos de servidores em nuvem são robôs e verificadores, não pessoas:
// não contam como visita (mesma lista do painel do AeroLerta, 06/12/2026).
const ORG_ROBO = [/amazon/, /\baws\b/, /google (cloud|llc|fiber)|google-cloud|googleusercontent/, /microsoft|azure/, /digitalocean/, /\bovh/, /hetzner/,
  /linode/, /akamai/, /oracle/, /alibaba|aliyun/, /tencent/, /cloudflare/, /meta platforms|facebook|\bfb\b/, /vultr|choopa/, /contabo/, /scaleway/, /leaseweb/];
const ASN_ROBO = new Set([16509, 14618, 8987, 15169, 396982, 19527, 8075, 8068, 8069, 14061, 16276, 24940, 63949, 20940, 16625, 31898, 45102, 37963, 132203, 45090, 13335, 32934, 20473]);
const ehRobo = (cf) => ASN_ROBO.has(Number(cf.asn)) || ORG_ROBO.some((re) => re.test(String(cf.asOrganization || '').toLowerCase()));

export async function onRequestPost({ request, waitUntil }) {
  let d;
  try { d = JSON.parse(await request.text()); } catch { return new Response(null, { status: 400 }); }
  if (!d || typeof d.p_tipo !== 'string') return new Response(null, { status: 400 });
  const cf = request.cf || {};
  if (ehRobo(cf)) return new Response(null, { status: 204 });
  const pais = cf.country || null;
  const corpo = {
    p_tipo: d.p_tipo, p_pagina: d.p_pagina ?? null, p_detalhe: d.p_detalhe ?? null, p_origem: d.p_origem ?? null,
    p_dispositivo: d.p_dispositivo ?? null, p_visita: d.p_visita ?? null,
    p_cidade: cf.city || null,
    p_estado: pais === 'BR' ? (cf.regionCode || cf.region || null) : (cf.region || null),
    p_pais: pais,
    // coordenadas aproximadas da cidade (duas casas decimais, cerca de 1 km), nunca do aparelho
    p_lat: cf.latitude ? Math.round(parseFloat(cf.latitude) * 100) / 100 : null,
    p_lon: cf.longitude ? Math.round(parseFloat(cf.longitude) * 100) / 100 : null,
    p_operadora: cf.asOrganization || null,
    p_navegador: d.p_navegador ?? null, p_sistema: d.p_sistema ?? null, p_idioma: d.p_idioma ?? null,
    p_tela: d.p_tela ?? null, p_navegacao: typeof d.p_navegacao === 'string' ? d.p_navegacao.slice(0, 40) : null, p_duracao: Number.isFinite(d.p_duracao) ? Math.round(d.p_duracao) : null,
  };
  waitUntil(fetch(RPC, {
    method: 'POST',
    headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  }).catch(() => {}));
  return new Response(null, { status: 204 });
}

export const onRequest = () => new Response(null, { status: 405 });
