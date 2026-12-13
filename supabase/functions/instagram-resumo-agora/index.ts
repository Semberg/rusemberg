// Resumo dos posts do Instagram do escritório (13/12/2026). Usado pelo resumo de
// domingo (instagram-agenda chama esta função) e por envios avulsos.
// Mostra TODAS as imagens do carrossel e, no Reel, a capa com o botão do vídeo.
// Só é chamado pelo banco ou pela instagram-agenda, com a chave dos avisos.
import { createClient } from 'npm:@supabase/supabase-js@2';
const SITE = 'https://www.rusemberg.adv.br';
const DE = 'Instagram do escritório <avisos@rusemberg.adv.br>';
const PARA = Deno.env.get('INSTAGRAM_AVISOS_PARA') || 'rusemberg@rusemberg.adv.br';
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const brt = (d: string) => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', weekday: 'long', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
async function hmac(chave: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(chave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const b = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
function grade(imgs: string[]) {
  const linhas: string[] = [];
  for (let i = 0; i < imgs.length; i += 3) {
    const cel = imgs.slice(i, i + 3).map((u, j) => `<td width="190" style="padding:0 8px 8px 0;vertical-align:top"><a href="${esc(u)}"><img src="${esc(u)}" width="180" style="display:block;width:180px;border-radius:6px;border:1px solid #e5e0d6" alt="Imagem ${i + j + 1}"></a></td>`).join('');
    linhas.push(`<tr>${cel}</tr>`);
  }
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:8px 0">${linhas.join('')}</table>`;
}
function video(capa: string | undefined, url: string) {
  const img = capa ? `<a href="${esc(url)}"><img src="${esc(capa)}" width="220" style="display:block;width:220px;border-radius:8px;border:1px solid #e5e0d6" alt="Capa do vídeo"></a>` : '';
  return `<div style="margin:8px 0">${img}<a href="${esc(url)}" style="display:inline-block;margin-top:8px;padding:9px 16px;background:#1E2227;color:#ffffff;border-radius:6px;text-decoration:none;font-size:14px">&#9654; Assistir ao vídeo</a></div>`;
}
async function montar(de: string, ate: string, titulo: string, assunto?: string) {
  const { data: posts } = await db.from('instagram_posts').select('*').eq('status', 'agendado').gte('publicar_em', de).lt('publicar_em', ate).order('publicar_em');
  const { data: chave } = await db.rpc('instagram_credencial', { p_nome: 'instagram_veto_chave' });
  const itens = await Promise.all((posts ?? []).map(async (p: any) => {
    const link = `${SITE}/instagram-cancelar?id=${encodeURIComponent(p.id)}&s=${await hmac(String(chave), p.id)}`;
    const imgs = p.imagens as string[];
    const tipo = p.video ? 'Vídeo (Reel com voz)' : imgs.length > 1 ? `Carrossel (${imgs.length} imagens)` : 'Imagem';
    const midia = p.video ? video(imgs[0], p.video) : grade(imgs);
    return `<tr><td style="padding:18px 0;border-top:1px solid #e5e0d6;vertical-align:top"><p style="margin:0;font-size:13px;color:#8a6d2f;text-transform:uppercase;letter-spacing:.06em"><strong>${esc(brt(p.publicar_em))}</strong> · ${tipo}</p>${midia}<p style="margin:6px 0 12px;white-space:pre-line;font-size:14px;line-height:1.5">${esc(p.legenda)}</p><a href="${esc(link)}" style="display:inline-block;padding:8px 14px;border:1px solid #b3261e;color:#b3261e;border-radius:6px;text-decoration:none;font-size:14px">Reprovar ou cancelar este post</a></td></tr>`;
  }));
  const html = `<div style="font-family:Arial,sans-serif;color:#16181b;max-width:600px"><p style="font-size:18px;margin:0 0 4px"><strong>${esc(titulo)}</strong></p><p style="margin:0 0 8px;color:#555">Eles serão publicados sozinhos no horário. Para vetar um post, clique em "Reprovar ou cancelar" até 2 horas antes: você pode escrever o que quer no lugar, e um novo post chega para aprovação. Toque numa imagem para vê-la em tamanho real.</p><table style="width:100%;border-collapse:collapse">${itens.join('') || '<tr><td style="padding:16px 0">Nenhum post agendado no período.</td></tr>'}</table><p style="color:#999;font-size:12px;margin-top:16px">Aviso automático do Instagram do escritório.</p></div>`;
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: DE, to: [PARA], subject: assunto || `[Rusemberg Advocacia] Instagram: posts da semana (${itens.length})`, html }) });
  return { enviado: r.ok, status: r.status, posts: itens.length };
}
Deno.serve(async (req) => {
  const { data: ok } = await db.rpc('aviso_chave_confere', { p_chave: req.headers.get('x-aviso-chave') || '' });
  if (!ok) return new Response('não autorizado', { status: 401 });
  const b = await req.json().catch(() => ({}));
  return Response.json(await montar(b.de, b.ate, b.titulo || 'Posts do @rusembergadv nos próximos dias', b.assunto));
});
