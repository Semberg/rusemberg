// Aprovação expressa dos artigos do site (13/12/2026). Decisão do Rusemberg:
// artigo só é publicado com o "aprovado" dele; silêncio NÃO publica.
// Chamada pela página rusemberg.adv.br/artigo-aprovar, que vem do link do e-mail.
// GET ?id&s mostra o artigo; POST {id, s, acao:'aprovar'|'reprovar', motivo}.
// Abrir o link nunca muda nada. Link assinado (HMAC com instagram_veto_chave,
// prefixo "artigo:" para não servir como link de post do Instagram).
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGENS = ['https://www.rusemberg.adv.br', 'https://rusemberg.adv.br'];
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

async function hmac(chave: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(chave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const b = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
function iguais(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  const origem = req.headers.get('origin') || '';
  const cors: Record<string, string> = {
    'Access-Control-Allow-Origin': ORIGENS.includes(origem) ? origem : ORIGENS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    Vary: 'Origin',
  };
  const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

  let id = '', s = '', acao = '', motivo = '';
  if (req.method === 'GET') {
    const u = new URL(req.url);
    id = u.searchParams.get('id') || ''; s = u.searchParams.get('s') || '';
  } else if (req.method === 'POST') {
    try {
      const b = await req.json();
      id = String(b.id || ''); s = String(b.s || '');
      acao = b.acao === 'aprovar' ? 'aprovar' : b.acao === 'reprovar' ? 'reprovar' : '';
      motivo = String(b.motivo || '').trim().slice(0, 2000);
    } catch { /* vazio */ }
  } else return json({ erro: 'metodo' }, 405);

  const { data: chave } = await db.rpc('instagram_credencial', { p_nome: 'instagram_veto_chave' });
  if (!id || !s || !chave || !iguais(await hmac(String(chave), 'artigo:' + id), s)) return json({ erro: 'link_invalido' }, 400);
  const { data: a } = await db.from('site_artigos').select('id, titulo, resumo, url_previa, status').eq('id', id).maybeSingle();
  if (!a) return json({ erro: 'link_invalido' }, 400);

  if (req.method === 'GET') return json(a);
  if (!acao) return json({ erro: 'acao' }, 400);
  if (a.status !== 'aguardando') return json({ resultado: 'ja_decidido', status: a.status }, 409);
  if (acao === 'reprovar' && motivo.length < 3) return json({ resultado: 'motivo_vazio' }, 400);
  const mudanca = acao === 'aprovar'
    ? { status: 'aprovado', decidido_em: new Date().toISOString() }
    : { status: 'reprovado', decidido_em: new Date().toISOString(), motivo };
  const { data } = await db.from('site_artigos').update(mudanca).eq('id', id).eq('status', 'aguardando').select('id');
  return data?.length ? json({ resultado: acao === 'aprovar' ? 'aprovado' : 'reprovado' }) : json({ resultado: 'ja_decidido' }, 409);
});
