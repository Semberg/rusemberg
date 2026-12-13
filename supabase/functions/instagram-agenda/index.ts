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
// O e-mail é montado pela função instagram-resumo-agora (todas as imagens do
// carrossel e a capa do vídeo com o botão), para os dois envios terem o mesmo formato.
async function rodadaResumo(chaveAviso: string) {
  const agora = new Date();
  const local = new Date(agora.toLocaleString('en-US', { timeZone: 'America/Fortaleza' }));
  if (local.getDay() !== 0 || local.getHours() < 12) return;
  const semana = `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, '0')}-${String(local.getDate()).padStart(2, '0')}`;
  const { data: res } = await db.from('instagram_resumos').upsert({ semana }, { onConflict: 'semana', ignoreDuplicates: true }).select('semana');
  if (!res?.length) return; // já enviado nesta semana
  const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/instagram-resumo-agora`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-aviso-chave': chaveAviso },
    body: JSON.stringify({ de: agora.toISOString(), ate: new Date(agora.getTime() + 8 * 86400_000).toISOString(), titulo: 'Posts do @rusembergadv nos próximos 8 dias' }),
  }).catch(() => null);
  const j = r ? await r.json().catch(() => ({})) : {};
  if (!j.enviado) await db.from('instagram_resumos').delete().eq('semana', semana); // tenta de novo na próxima rodada
}

// ---------- véspera das datas comemorativas ----------
// Pedido do Rusemberg (13/12/2026): posts de datas importantes saem à 00h e, na
// véspera, chega um e-mail só com esse post para aprovar ou cancelar (até 22h).
// Janela: entre 16 h e 2 h antes da publicação (para 00h, das 8h às 22h da véspera).
async function rodadaVespera(chaveAviso: string) {
  const agora = Date.now();
  const { data: posts } = await db.from('instagram_posts').select('id, publicar_em').eq('status', 'agendado').eq('comemorativa', true)
    .is('vespera_enviada_em', null).gt('publicar_em', new Date(agora + 2 * 3600_000).toISOString()).lte('publicar_em', new Date(agora + 16 * 3600_000).toISOString());
  for (const p of posts ?? []) {
    const { data: res } = await db.from('instagram_posts').update({ vespera_enviada_em: new Date().toISOString() }).eq('id', p.id).is('vespera_enviada_em', null).select('id');
    if (!res?.length) continue;
    const quando = new Date(p.publicar_em).toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/instagram-resumo-agora`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-aviso-chave': chaveAviso },
      body: JSON.stringify({ de: p.publicar_em, ate: new Date(Date.parse(p.publicar_em) + 1000).toISOString(), titulo: `Data comemorativa: este post sai em ${quando}. Confira e, se quiser, cancele até 2 horas antes.`, assunto: `[Rusemberg Advocacia] Instagram: post de data comemorativa sai em ${quando}` }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!j.enviado) await db.from('instagram_posts').update({ vespera_enviada_em: null }).eq('id', p.id);
  }
}

// Substitutos de posts reprovados (13/12/2026): quando o Rusemberg reprova um post
// pelo e-mail e diz o que quer, a tarefa agendada de reprovações cria o novo post com
// substituto_de preenchido. Aqui só se manda o e-mail de aprovação dele, uma vez.
async function rodadaSubstitutos(chaveAviso: string) {
  const { data: posts } = await db.from('instagram_posts').select('id, publicar_em').eq('status', 'agendado')
    .not('substituto_de', 'is', null).is('aviso_substituto_em', null).gt('publicar_em', new Date(Date.now() + 2 * 3600_000).toISOString());
  for (const p of posts ?? []) {
    const { data: res } = await db.from('instagram_posts').update({ aviso_substituto_em: new Date().toISOString() }).eq('id', p.id).is('aviso_substituto_em', null).select('id');
    if (!res?.length) continue;
    const quando = new Date(p.publicar_em).toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/instagram-resumo-agora`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-aviso-chave': chaveAviso },
      body: JSON.stringify({ de: p.publicar_em, ate: new Date(Date.parse(p.publicar_em) + 1000).toISOString(), titulo: `Post refeito a seu pedido. Sai em ${quando}. Se ainda não estiver bom, reprove de novo e diga o que quer.`, assunto: `[Rusemberg Advocacia] Instagram: post refeito para aprovação (sai em ${quando})` }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!j.enviado) await db.from('instagram_posts').update({ aviso_substituto_em: null }).eq('id', p.id);
  }
}

// Artigos do site (13/12/2026): aprovação EXPRESSA do Rusemberg; silêncio não publica.
// A tarefa semanal grava o artigo em site_artigos (status 'aguardando') com a prévia;
// aqui só se manda, uma vez, o e-mail com a prévia e os botões Aprovar / Reprovar.
async function rodadaArtigos() {
  const { data: artigos } = await db.from('site_artigos').select('id, titulo, resumo, url_previa').eq('status', 'aguardando').is('aviso_em', null);
  if (!artigos?.length) return;
  const { data: chave } = await db.rpc('instagram_credencial', { p_nome: 'instagram_veto_chave' });
  for (const a of artigos) {
    const { data: res } = await db.from('site_artigos').update({ aviso_em: new Date().toISOString() }).eq('id', a.id).is('aviso_em', null).select('id');
    if (!res?.length) continue;
    const link = `${SITE}/artigo-aprovar?id=${encodeURIComponent(a.id)}&s=${await hmac(String(chave), 'artigo:' + a.id)}`;
    const ok = await email(`[Rusemberg Advocacia] Artigo para aprovar: ${a.titulo}`,
      `<div style="font-family:Arial,sans-serif;color:#16181b;max-width:600px">
<p style="font-size:13px;color:#8a6d2f;text-transform:uppercase;letter-spacing:.06em;margin:0">Artigo novo para o site</p>
<p style="font-size:22px;margin:6px 0 10px"><strong>${esc(a.titulo)}</strong></p>
<p style="font-size:15px;line-height:1.5;margin:0 0 16px">${esc(a.resumo || '')}</p>
<p style="margin:0 0 18px"><a href="${esc(a.url_previa)}" style="display:inline-block;padding:10px 16px;background:#1E2227;color:#fff;border-radius:6px;text-decoration:none">Ler o artigo completo (prévia)</a></p>
<p style="font-size:15px;line-height:1.5;margin:0 0 12px">O artigo <strong>só será publicado se você aprovar</strong>. Se não gostar, reprove e diga o que quer mudar: ele é refeito e volta para a sua aprovação.</p>
<p><a href="${esc(link)}" style="display:inline-block;padding:10px 16px;background:#2e7d4f;color:#fff;border-radius:6px;text-decoration:none;margin-right:8px">Aprovar ou reprovar</a></p>
<p style="color:#999;font-size:12px;margin-top:18px">Aviso automático do site do escritório.</p></div>`);
    if (!ok) await db.from('site_artigos').update({ aviso_em: null }).eq('id', a.id);
  }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('método', { status: 405 });
  const chaveAviso = req.headers.get('x-aviso-chave') || '';
  const { data: ok } = await db.rpc('aviso_chave_confere', { p_chave: chaveAviso });
  if (!ok) return new Response('não autorizado', { status: 401 });
  if (Deno.env.get('INSTAGRAM_AUTOPOST') === 'false') return new Response('desligado');
  const tok = await token();
  if (tok) await rodadaPublicacao(tok);
  await rodadaArtigos();
  await rodadaSubstitutos(chaveAviso);
  await rodadaVespera(chaveAviso);
  await rodadaResumo(chaveAviso);
  return new Response(tok ? 'ok' : 'sem token');
});
