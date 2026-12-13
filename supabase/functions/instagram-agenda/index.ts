// Instagram do escritório (@rusembergadv), 13/12/2026.
// Sistema próprio do escritório, separado do AeroLerta: app próprio na Meta
// ("Rusemberg Advocacia Posts"), banco próprio (este Supabase), mídias no site
// rusemberg.adv.br/ig/ e e-mails pelo domínio rusemberg.adv.br.
//
// Chamado de hora em hora pelo pg_cron (job "instagram-agenda"), com a chave dos
// avisos do site. Nunca é chamado pelo navegador. Em cada rodada:
//  1. renova o token do Instagram quando ele tem mais de 7 dias;
//  2. publica os posts cujo horário chegou (até 6 h depois; mais que isso vira
//     "perdido" e gera aviso, para nunca despejar post velho);
//  3. aos domingos, a partir das 12h (Brasília), manda o resumo dos próximos
//     8 dias com o botão "Cancelar este post" (veto até 2 h antes).
// Regra do Rusemberg: publica se ele não vetar.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITE = 'https://www.rusemberg.adv.br';
const DE = 'Instagram do escritório <avisos@rusemberg.adv.br>';
const PARA = Deno.env.get('INSTAGRAM_AVISOS_PARA') || 'rusemberg@rusemberg.adv.br';
const VERSAO = 'v26.0';
const JANELA_MS = 6 * 3600_000;      // publica até 6 h depois do horário
const MAX_TENTATIVAS = 3;
const RENOVAR_MS = 7 * 86400_000;

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const brt = (d: Date | string) => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

class ErroIg extends Error { constructor(public etapa: string, public codigo: string) { super(`instagram_${etapa}_${codigo}`); } }
class Processando extends Error { constructor(public container: string) { super('video_processando'); } }

async function sha(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
async function hmac(chave: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(chave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const b = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

async function email(assunto: string, html: string) {
  const chave = Deno.env.get('RESEND_API_KEY');
  if (!chave) return false;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: DE, to: [PARA], subject: assunto, html }),
  });
  return r.ok;
}

// ---------- token ----------
// O token entra pelo segredo INSTAGRAM_TOKEN (colado pelo Rusemberg no painel do
// Supabase). A cópia em uso fica no banco para poder ser renovada; se o segredo
// mudar, a cópia nova do segredo passa a valer.
type Tok = { token: string; semente: string; renovado_em: string };
async function token(): Promise<string | null> {
  const env = Deno.env.get('INSTAGRAM_TOKEN')?.trim();
  if (!env) return null;
  const semente = (await sha(env)).slice(0, 16);
  const { data } = await db.rpc('instagram_credencial', { p_nome: 'instagram_token' });
  let t: Tok | null = null;
  try { t = data ? JSON.parse(data) : null; } catch { t = null; }
  if (!t || t.semente !== semente) {
    t = { token: env, semente, renovado_em: new Date().toISOString() };
    await db.rpc('instagram_credencial_gravar', { p_nome: 'instagram_token', p_valor: JSON.stringify(t) });
  }
  if (t.token.startsWith('IG') && Date.now() - Date.parse(t.renovado_em) > RENOVAR_MS) {
    const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(t.token)}`);
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.access_token) {
      t = { token: j.access_token, semente, renovado_em: new Date().toISOString() };
      await db.rpc('instagram_credencial_gravar', { p_nome: 'instagram_token', p_valor: JSON.stringify(t) });
    } else {
      console.log('instagram_token_refresh_failed', r.status);
    }
  }
  return t.token;
}

// ---------- Graph API ----------
function base(tok: string) {
  const host = Deno.env.get('INSTAGRAM_GRAPH_HOST') || (tok.startsWith('IG') ? 'graph.instagram.com' : 'graph.facebook.com');
  const usuario = Deno.env.get('INSTAGRAM_USER_ID') || (tok.startsWith('IG') ? 'me' : '17841464541898003');
  return { host, usuario };
}
async function chamar(tok: string, etapa: string, caminho: string, metodo: 'GET' | 'POST', params: Record<string, string> = {}) {
  const { host } = base(tok);
  const q = metodo === 'GET' && Object.keys(params).length ? `?${new URLSearchParams(params)}` : '';
  const r = await fetch(`https://${host}/${VERSAO}/${caminho}${q}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${tok}`, ...(metodo === 'POST' ? { 'Content-Type': 'application/json' } : {}) },
    body: metodo === 'POST' ? JSON.stringify(params) : undefined,
  });
  const d = await r.json().catch(() => ({})) as { id?: string; status_code?: string; error?: { code?: number; error_subcode?: number } };
  if (!r.ok || d.error) {
    // só o código numérico da Meta, nunca a mensagem nem o token
    throw new ErroIg(etapa, d.error ? `${d.error.code ?? 'x'}${d.error.error_subcode ? '-' + d.error.error_subcode : ''}` : `http${r.status}`);
  }
  return d;
}
async function esperar(tok: string, container: string, video: boolean) {
  const vezes = video ? 12 : 10;
  for (let i = 0; i < vezes; i++) {
    const d = await chamar(tok, 'status', container, 'GET', { fields: 'status_code' });
    if (d.status_code === 'FINISHED') return;
    if (d.status_code === 'ERROR' || d.status_code === 'EXPIRED') throw new ErroIg('status', d.status_code);
    if (i < vezes - 1) await new Promise((r) => setTimeout(r, video ? 5000 : 3000));
  }
  if (video) throw new Processando(container);
  throw new ErroIg('status', 'timeout');
}

type Post = { id: string; publicar_em: string; legenda: string; imagens: string[]; video: string | null; status: string; tentativas: number; container: string | null };

async function midiaNoAr(urls: string[]) {
  for (const u of urls) {
    const r = await fetch(u, { method: 'HEAD' }).catch(() => null);
    if (!r || !r.ok) return false;
  }
  return true;
}

async function publicar(tok: string, p: Post): Promise<string> {
  const { usuario } = base(tok);
  let criacao = p.container;
  if (!criacao) {
    if (p.video) {
      const params: Record<string, string> = { media_type: 'REELS', video_url: p.video, caption: p.legenda, share_to_feed: 'true' };
      if (p.imagens[0]) params.cover_url = p.imagens[0];
      criacao = String((await chamar(tok, 'reel', `${usuario}/media`, 'POST', params)).id);
    } else if (p.imagens.length === 1) {
      criacao = String((await chamar(tok, 'container', `${usuario}/media`, 'POST', { image_url: p.imagens[0], caption: p.legenda })).id);
    } else {
      const filhos: string[] = [];
      for (const u of p.imagens) filhos.push(String((await chamar(tok, 'item', `${usuario}/media`, 'POST', { image_url: u, is_carousel_item: 'true' })).id));
      criacao = String((await chamar(tok, 'carrossel', `${usuario}/media`, 'POST', { media_type: 'CAROUSEL', children: filhos.join(','), caption: p.legenda })).id);
    }
  }
  await esperar(tok, criacao, !!p.video);
  try {
    return String((await chamar(tok, 'publish', `${usuario}/media_publish`, 'POST', { creation_id: criacao })).id);
  } catch (e) {
    (e as ErroIg & { final?: boolean }).final = true; // o post pode ter saído: nunca repetir sozinho
    throw e;
  }
}

async function avisarFalha(p: Post, motivo: string) {
  await email(`[Rusemberg Advocacia] Falha no post do Instagram · ${brt(p.publicar_em)}`,
    `<div style="font-family:Arial,sans-serif;font-size:15px;color:#16181b">
<p><strong>O post "${esc(p.id)}" não foi publicado automaticamente.</strong></p>
<p>Horário previsto: ${esc(brt(p.publicar_em))} (Brasília)<br>Motivo técnico: ${esc(motivo)}</p>
<p>Confira o perfil @rusembergadv. Se o post não estiver lá, ele pode ser publicado à mão pelo app do Instagram.</p>
<p style="color:#999;font-size:12px">Aviso automático do Instagram do escritório.</p></div>`);
}

async function rodadaPublicacao(tok: string) {
  const agora = Date.now();
  const { data: devidos } = await db.from('instagram_posts').select('*')
    .in('status', ['agendado', 'aguardando']).lte('publicar_em', new Date(agora).toISOString()).order('publicar_em');
  for (const p of (devidos ?? []) as Post[]) {
    if (p.status === 'agendado' && agora - Date.parse(p.publicar_em) > JANELA_MS) {
      const { data } = await db.from('instagram_posts').update({ status: 'perdido', erro: 'fora_da_janela' }).eq('id', p.id).eq('status', 'agendado').select('id');
      if (data?.length) await avisarFalha(p, 'o horário passou há mais de 6 horas sem publicação');
      continue;
    }
    // reserva atômica: duas rodadas simultâneas nunca publicam o mesmo post
    const { data: res } = await db.from('instagram_posts')
      .update({ status: 'publicando', tentativas: p.tentativas + (p.status === 'agendado' ? 1 : 0) })
      .eq('id', p.id).eq('status', p.status).select('*');
    if (!res?.length) continue;
    const post = res[0] as Post;
    try {
      if (!post.container && !(await midiaNoAr([...post.imagens, ...(post.video ? [post.video] : [])]))) throw new ErroIg('midia', 'ausente_no_site');
      const mid = await publicar(tok, post);
      await db.from('instagram_posts').update({ status: 'publicado', media_id: mid, publicado_em: new Date().toISOString(), erro: null }).eq('id', post.id);
      console.log('instagram_post_published', post.id);
    } catch (e) {
      if (e instanceof Processando) {
        await db.from('instagram_posts').update({ status: 'aguardando', container: e.container }).eq('id', post.id);
        continue;
      }
      const codigo = e instanceof ErroIg ? e.message : 'erro_inesperado';
      const final = (e as { final?: boolean }).final || post.tentativas >= MAX_TENTATIVAS;
      await db.from('instagram_posts').update({ status: final ? 'falhou' : 'agendado', erro: codigo, container: final ? post.container : null }).eq('id', post.id);
      console.log('instagram_post_failed', post.id, codigo);
      if (final) await avisarFalha(post, codigo);
    }
  }
}

// ---------- resumo de domingo ----------
async function rodadaResumo() {
  const agora = new Date();
  const local = new Date(agora.toLocaleString('en-US', { timeZone: 'America/Fortaleza' }));
  if (local.getDay() !== 0 || local.getHours() < 12) return;
  const semana = `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, '0')}-${String(local.getDate()).padStart(2, '0')}`;
  const { data: res } = await db.from('instagram_resumos').upsert({ semana }, { onConflict: 'semana', ignoreDuplicates: true }).select('semana');
  if (!res?.length) return; // já enviado nesta semana
  const ate = new Date(agora.getTime() + 8 * 86400_000).toISOString();
  const { data: posts } = await db.from('instagram_posts').select('*').eq('status', 'agendado')
    .gte('publicar_em', agora.toISOString()).lte('publicar_em', ate).order('publicar_em');
  const { data: chave } = await db.rpc('instagram_credencial', { p_nome: 'instagram_veto_chave' });
  const itens = await Promise.all(((posts ?? []) as Post[]).map(async (p) => {
    const link = `${SITE}/instagram-cancelar?id=${encodeURIComponent(p.id)}&s=${await hmac(String(chave), p.id)}`;
    const capa = p.imagens[0] ? `<img src="${esc(p.imagens[0])}" width="180" style="display:block;border-radius:6px;margin:0 0 8px" alt="">` : '';
    const tipo = p.video ? 'Reel com voz' : p.imagens.length > 1 ? `Carrossel (${p.imagens.length} imagens)` : 'Imagem';
    const assistir = p.video ? ` · <a href="${esc(p.video)}" style="color:#8a6d2f">Assistir ao vídeo</a>` : '';
    return `<tr><td style="padding:16px 0;border-top:1px solid #e5e0d6;vertical-align:top">
${capa}<p style="margin:0;font-size:13px;color:#8a6d2f;text-transform:uppercase;letter-spacing:.06em">${esc(brt(p.publicar_em))} · ${tipo}${assistir}</p>
<p style="margin:6px 0 10px;white-space:pre-line;font-size:14px">${esc(p.legenda.slice(0, 400))}${p.legenda.length > 400 ? '…' : ''}</p>
<a href="${esc(link)}" style="display:inline-block;padding:8px 14px;border:1px solid #b3261e;color:#b3261e;border-radius:6px;text-decoration:none;font-size:14px">Cancelar este post</a></td></tr>`;
  }));
  const corpo = itens.length ? itens.join('') : '<tr><td style="padding:16px 0">Nenhum post agendado para os próximos 8 dias.</td></tr>';
  const ok = await email(`[Rusemberg Advocacia] Instagram: posts da semana (${itens.length})`,
    `<div style="font-family:Arial,sans-serif;color:#16181b;max-width:600px">
<p style="font-size:18px;margin:0 0 4px"><strong>Posts do @rusembergadv nos próximos 8 dias</strong></p>
<p style="margin:0 0 8px;color:#555">Eles serão publicados sozinhos no horário. Para vetar um post, clique em "Cancelar este post" até 2 horas antes.</p>
<table style="width:100%;border-collapse:collapse">${corpo}</table>
<p style="color:#999;font-size:12px;margin-top:16px">Aviso automático do Instagram do escritório.</p></div>`);
  if (!ok) await db.from('instagram_resumos').delete().eq('semana', semana); // tenta de novo na próxima rodada
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('método', { status: 405 });
  const { data: ok } = await db.rpc('aviso_chave_confere', { p_chave: req.headers.get('x-aviso-chave') || '' });
  if (!ok) return new Response('não autorizado', { status: 401 });
  if (Deno.env.get('INSTAGRAM_AUTOPOST') === 'false') return new Response('desligado');
  const tok = await token();
  if (tok) await rodadaPublicacao(tok);
  await rodadaResumo();
  return new Response(tok ? 'ok' : 'sem token');
});
