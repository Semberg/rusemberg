// Veto de post do Instagram do escritório (13/12/2026). Chamado pela página
// rusemberg.adv.br/instagram-cancelar, que vem do link do e-mail de domingo.
// GET ?id&s mostra o post; POST {id, s} cancela; POST {id, s, acao:'refazer', motivo}
// reprova e pede outro no lugar (13/12/2026): a tarefa agendada de reprovações lê o
// motivo, faz o substituto e o manda para aprovação. Abrir o link nunca muda nada.
// O link é assinado (HMAC com privado.credenciais.instagram_veto_chave) e só
// vale para um post agendado, até 2 horas antes do horário.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGENS = ['https://www.rusemberg.adv.br', 'https://rusemberg.adv.br'];
const ANTECEDENCIA_MS = 2 * 3600_000;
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

  let id = '', s = '', acao = 'cancelar', motivo = '';
  if (req.method === 'GET') {
    const u = new URL(req.url);
    id = u.searchParams.get('id') || ''; s = u.searchParams.get('s') || '';
  } else if (req.method === 'POST') {
    try {
      const b = await req.json();
      id = String(b.id || ''); s = String(b.s || '');
      acao = b.acao === 'refazer' ? 'refazer' : 'cancelar';
      motivo = String(b.motivo || '').trim().slice(0, 2000);
    } catch { /* vazio */ }
  } else return json({ erro: 'metodo' }, 405);

  const { data: chave } = await db.rpc('instagram_credencial', { p_nome: 'instagram_veto_chave' });
  if (!id || !s || !chave || !iguais(await hmac(String(chave), id), s)) return json({ erro: 'link_invalido' }, 400);

  const { data: p } = await db.from('instagram_posts').select('id, publicar_em, legenda, imagens, video, status').eq('id', id).maybeSingle();
  if (!p) return json({ erro: 'link_invalido' }, 400);
  const prazo = Date.parse(p.publicar_em) - ANTECEDENCIA_MS;

  if (req.method === 'GET') {
    return json({ id: p.id, publicar_em: p.publicar_em, legenda: p.legenda, capa: (p.imagens as string[])[0] ?? null, video: p.video, status: p.status, pode_cancelar: p.status === 'agendado' && Date.now() < prazo });
  }
  if (p.status === 'cancelado' || p.status === 'reprovado') return json({ resultado: 'ja_cancelado' });
  if (p.status !== 'agendado' || Date.now() >= prazo) return json({ resultado: 'fora_do_prazo', status: p.status }, 409);
  if (acao === 'refazer' && motivo.length < 3) return json({ resultado: 'motivo_vazio' }, 400);
  const agora = new Date().toISOString();
  const mudanca = acao === 'refazer'
    ? { status: 'reprovado', reprovado_em: agora, cancelado_em: agora, motivo, refazer: true }
    : { status: 'cancelado', cancelado_em: agora };
  const { data } = await db.from('instagram_posts').update(mudanca)
    .eq('id', id).eq('status', 'agendado').gt('publicar_em', new Date(Date.now() + ANTECEDENCIA_MS).toISOString()).select('id');
  return data?.length ? json({ resultado: acao === 'refazer' ? 'reprovado' : 'cancelado' }) : json({ resultado: 'fora_do_prazo' }, 409);
});
