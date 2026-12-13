# Instagram do escritório (@rusembergadv)

Sistema próprio do escritório, separado do AeroLerta (13/12/2026).

- **App na Meta:** "Rusemberg Advocacia Posts" (id 1700957418109465), login do Instagram.
- **Agenda e estado:** tabela `public.instagram_posts` do Supabase do escritório.
- **Publicação:** edge function `instagram-agenda` (fonte em `supabase/functions/`),
  chamada de hora em hora pelo pg_cron (job `instagram-agenda`). Publica no horário
  (até 6 h depois), renova o token sozinha e, aos domingos a partir das 12h, manda
  o resumo dos próximos 8 dias para rusemberg@rusemberg.adv.br.
- **Veto:** botão "Cancelar este post" do e-mail leva a `/instagram-cancelar`
  (edge function `instagram-cancelar`); vale até 2 h antes. Regra: publica se o
  Rusemberg não vetar.
- **Mídias:** `ig/<data>/` neste site (JPEG para imagens; `reel.mp4` + `capa.jpg`).
  Só são publicadas depois que o PR com as mídias for mesclado: sem a mídia no ar,
  o post tenta de novo nas rodadas seguintes e, na terceira falha, avisa por e-mail.
- **Segredos (painel do Supabase › Edge Functions › Secrets):** `INSTAGRAM_TOKEN`
  (colado pelo Rusemberg). `INSTAGRAM_AUTOPOST=false` desliga tudo.
- **Carrosséis:** `scripts/instagram/` (arte.py + lote). **Reels:** `scripts/reels/`
  (voz Sadaltager), gerados pelo workflow "Reels do Instagram" com o segredo
  `GEMINI_API_KEY` deste repositório.

Regras de conteúdo: nunca citar o AeroLerta; nada de "especialista" nem promessa
de resultado (Provimento 205/2021 do CFOAB); toda lei ou prazo citado precisa de
fonte conferida; legendas terminam com "Conteúdo informativo, que não substitui a
análise do caso concreto."
