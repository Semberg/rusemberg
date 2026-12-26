# Gerador dos Reels do @rusembergadv (escritório), com a voz escolhida pelo
# Rusemberg (13/12/2026) e a identidade do site rusemberg.adv.br: grafite, dourado,
# Cormorant Garamond e Barlow. Mesmo motor do gerador do @aerolerta (scripts/reels).
# Uso: python scripts/reels/build.py [--force] [id ...]
# Lê scripts/reels/specs/<id>.json e grava ig/<pasta>/reel.mp4 e capa.jpg.
# Só gera o que ainda não existe (a não ser com --force). Precisa de
# GEMINI_API_KEY no ambiente, ffmpeg e Playwright (Chromium).
# Regras: nunca citar o AeroLerta; todo número, prazo ou lei com a fonte na cena
# (classe src); nada de promessa de resultado (Provimento 205/2021 do CFOAB).
import argparse, asyncio, base64, io, json, os, re, shutil, subprocess, sys, tempfile, unicodedata, urllib.request, urllib.error, wave

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SPECS = os.path.join(ROOT, "scripts", "reels", "specs")
VOZ = os.path.join(ROOT, "scripts", "reels", "voz")  # voz já gerada (refazer o visual não gasta cota)
MODEL = "gemini-3.8-flash-tts"
VOICE = "Sadaltager"  # escolhida pelo Rusemberg em 13/12/2026 (voz "conhecedora", com presença)
ASSETS = os.path.join(ROOT, "scripts", "instagram", "assets")
FPS = 30
W, H = 1080, 1920
LEAD = 0.4   # silêncio antes da primeira fala
TAIL = 2.8   # cartão final (logotipo), sem voz
API = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"


def norm(s):
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()


def check_spec(spec):
    errs = []
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}-[a-z0-9-]+", spec.get("id", "")):
        errs.append("id inválido")
    blocks = spec.get("blocks") or []
    if not blocks:
        errs.append("sem blocos")
    for i, b in enumerate(blocks):
        if not b.get("say") or not b.get("scene"):
            errs.append(f"bloco {i + 1} sem fala ou sem cena")
        txt = norm(b.get("say", "") + b.get("scene", "")).replace(" ", "").replace("-", "")
        if "aerolerta" in txt or "aeroalerta" in txt:
            errs.append(f"bloco {i + 1}: nunca citar o AeroLerta no @rusembergadv")
        if "especialista" in txt or "garantimos" in txt or "resultadogarantido" in txt:
            errs.append(f"bloco {i + 1}: sem 'especialista' nem promessa de resultado")
    if VOICE == "PENDENTE":
        errs.append("voz ainda não escolhida (VOICE em build.py)")
    if errs:
        raise SystemExit(f"{spec.get('id')}: " + "; ".join(errs))


# ---------------- voz ----------------

def _post(key, body):
    req = urllib.request.Request(API.format(model=MODEL), data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "x-goog-api-key": key})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")[:400]
        raise RuntimeError(f"Gemini HTTP {e.code}: {detail}") from None


def _part(b):
    p = {"text": "## Transcript:\n" + b["say"]}
    if b.get("style"):
        p["speechMetadata"] = {"style": "Style: " + b["style"]}
    return p


def _body(parts):
    return {
        "contents": [{"role": "user", "parts": parts}],
        "generationConfig": {
            "responseModalities": ["audio"],
            "temperature": 1,
            "speech_config": {"voice_config": {"prebuilt_voice_config": {"voice_name": VOICE}}},
        },
    }


def _pcm(resp):
    """Junta o áudio da resposta e devolve (pcm16 mono, taxa)."""
    out, rate = b"", 24000
    for c in resp.get("candidates") or []:
        for p in (c.get("content") or {}).get("parts") or []:
            d = p.get("inlineData") or p.get("inline_data")
            if not d:
                continue
            raw = base64.b64decode(d["data"])
            mime = (d.get("mimeType") or d.get("mime_type") or "").lower()
            if raw[:4] == b"RIFF" or "wav" in mime:
                with wave.open(io.BytesIO(raw)) as w:
                    rate = w.getframerate()
                    out += w.readframes(w.getnframes())
            else:
                m = re.search(r"rate=(\d+)", mime)
                if m:
                    rate = int(m.group(1))
                out += raw
    if not out:
        raise RuntimeError("Gemini não devolveu áudio")
    return out, rate


def synthesize(key, blocks):
    """Uma chamada só, com todas as falas (1 pedido da cota por vídeo)."""
    return _pcm(_post(key, _body([_part(b) for b in blocks])))


def silences(wav_path):
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", wav_path, "-af", "silencedetect=n=-35dB:d=0.3", "-f", "null", "-"],
                       capture_output=True, text=True)
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    return list(zip(st, en))


def block_times(blocks, wav_path, total):
    """Início e fim da fala de cada bloco: pausas reais do áudio, perto da estimativa pelo texto."""
    sil = silences(wav_path)
    speech_start = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    speech_end = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
    inner = [(a, b) for a, b in sil if a > speech_start + 0.2 and b < speech_end - 0.2]
    w = [max(1, len(re.sub(r"<[^>]+>", "", b["say"]).strip())) for b in blocks]
    span = speech_end - speech_start
    est, acc = [], 0
    for x in w[:-1]:
        acc += x
        est.append(speech_start + span * acc / sum(w))
    cuts, used = [], -1
    for e in est:
        cands = [(abs((a + b) / 2 - e), i) for i, (a, b) in enumerate(inner) if i > used]
        if cands and min(cands)[0] < span * 0.25:
            i = min(cands)[1]; used = i
            cuts.append(inner[i])
        else:
            cuts.append((e, e))
    starts = [speech_start] + [b for _, b in cuts]
    ends = [a for a, _ in cuts] + [speech_end]
    return starts, ends


# ---------------- vídeo ----------------

def _b64(name, mime):
    return f"data:{mime};base64," + base64.b64encode(open(os.path.join(ASSETS, name), "rb").read()).decode()


def tema_css(t):
    """Tema opcional do roteiro: {"fundo": css, "claro": bool, "deco": svg}. Sem tema = grafite."""
    if not t:
        return ""
    css = f"#bg{{background:{t['fundo']}}}"
    if t.get("claro"):
        css += ("body{color:#26292e}h1 em,.c,.g,.tag,.big{color:#8a6a1f}p,.sub{color:#4a4d52}.src{color:#6d6a62}"
                ".line,.tag::before{background:#9a7a2c}")
    else:
        css += "p,.sub{color:#E3E1DA}.src{color:#BDB9AE}"
    return css


def page_html(spec, starts, ends, total, logo):
    face = lambda fam, f, wt, st="normal": f"@font-face{{font-family:{fam};src:url({_b64(f, 'font/woff2')}) format('woff2');font-weight:{wt};font-style:{st}}}"
    scenes = "".join(f"<div class='scene' id='s{i}'>{b['scene']}</div>" for i, b in enumerate(spec["blocks"]))
    tail = (f"<div class='scene' id='tail' style='align-items:center;text-align:center'>"
            f"<img src='{logo}' style='width:420px;height:420px'>"
            f"<div style='font-family:Cormorant;font-size:84px;margin-top:30px'>Rusemberg Fernandes</div>"
            f"<div class='sub' style='font-size:40px;margin-top:10px'>Advogado · OAB/PB nº 30.070</div>"
            f"<div class='g' style='font-size:48px;font-weight:600;margin-top:50px'>rusemberg.adv.br</div>"
            f"<p style='margin-top:26px'>Atendimento presencial e online · link na bio</p></div>")
    timing = json.dumps({"starts": starts, "ends": ends, "tail": ends[-1], "total": total})
    tema = tema_css(spec.get("tema"))
    deco = f"<div id='deco'>{spec['tema']['deco']}</div>" if (spec.get("tema") or {}).get("deco") else ""
    return f"""<html><head><style>
{face('Cormorant','cormorant-garamond-latin-600-normal.woff2',600)}{face('Cormorant','cormorant-garamond-latin-500-italic.woff2',500,'italic')}
{face('Barlow','barlow-latin-400-normal.woff2',400)}{face('Barlow','barlow-latin-600-normal.woff2',600)}
*{{margin:0;box-sizing:border-box}}
body{{width:{W}px;height:{H}px;overflow:hidden;background:#1E2227;font-family:Barlow,sans-serif;color:#fff}}
#bg{{position:absolute;inset:0;background:radial-gradient(60% 45% at 80% 30%,rgba(220,182,81,.14),transparent 70%),#1E2227}}
.line{{position:absolute;left:90px;height:4px;background:#DCB651}}
.scene{{position:absolute;left:90px;right:90px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;opacity:0}}
h1{{font-family:Cormorant;font-weight:600;line-height:1.02;font-size:120px}}
h1 em,.c{{font-style:italic;font-weight:500;color:#E8C46A}}.g{{color:#DCB651}}.sub{{color:#C9CCD1}}
p{{font-size:52px;line-height:1.4;color:#C9CCD1}}
.tag{{align-self:flex-start;color:#DCB651;font-size:36px;font-weight:600;letter-spacing:4px;text-transform:uppercase;margin-bottom:56px;display:flex;align-items:center;gap:24px}}
.tag::before{{content:'';width:80px;height:3px;background:#DCB651}}
.big{{font-family:Cormorant;font-weight:600;font-size:260px;color:#E8C46A;line-height:1}}
.src{{font-size:32px;color:#8d9299;margin-top:44px}}
#deco{{position:absolute;right:80px;bottom:190px;width:380px;height:380px;opacity:.5}}#deco svg{{width:100%;height:100%}}
{tema}
</style></head><body><div id="bg"></div>{deco}<div class="line" id="ln" style="top:300px;width:0"></div>{scenes}{tail}
<script>
const T={timing};
const ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,3);
function fade(t,a,b,f){{if(t<a||t>b)return 0;return Math.min(1,(t-a)/f,(b-t)/f)}}
window.render=function(t){{
 document.getElementById('ln').style.width=(160+60*Math.sin(t*1.3))+'px';
 T.starts.forEach((a,i)=>{{const el=document.getElementById('s'+i);const o=fade(t,a-0.25,T.ends[i]+0.2,0.35);el.style.opacity=o;el.style.transform='translateY('+((1-o)*40)+'px)';
   el.querySelectorAll('[data-count]').forEach(n=>{{const v=parseFloat(n.dataset.count);const d=parseInt(n.dataset.decimals||'0');const k=ease((t-a)/1.4);n.textContent=(v*k).toFixed(d).replace('.',',')}})}});
 const ot=fade(t,T.tail,T.total+1,0.4);const dc=document.getElementById('deco');if(dc)dc.style.opacity=.5*(1-ot);const tl=document.getElementById('tail');tl.style.opacity=ot;tl.style.transform='scale('+(0.94+0.06*ease((t-T.tail)/0.8))+')';
}};render(0);
</script></body></html>"""


async def render_frames(htmlstr, total, frames_dir, cover_path, cover_t):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        exe = os.environ.get("CHROME")
        b = await p.chromium.launch(**({"executable_path": exe} if exe else {}))
        pg = await b.new_page(viewport={"width": W, "height": H})
        path = os.path.join(frames_dir, "page.html")
        open(path, "w").write(htmlstr)
        await pg.goto("file://" + path)
        await pg.evaluate("document.fonts.ready")
        await pg.wait_for_timeout(300)
        n = int(round(total * FPS))
        for i in range(n):
            await pg.evaluate(f"render({i / FPS})")
            await pg.screenshot(path=os.path.join(frames_dir, f"{i:05d}.jpg"), type="jpeg", quality=88)
        await pg.evaluate(f"render({cover_t})")
        await pg.screenshot(path=cover_path, type="jpeg", quality=90)
        await b.close()


def build(spec, key, force=False, new_voice=False):
    check_spec(spec)
    folder = spec.get("folder") or spec["id"][:10]
    out_dir = os.path.join(ROOT, "ig", folder)
    mp4, cover = os.path.join(out_dir, "reel.mp4"), os.path.join(out_dir, "capa.jpg")
    if os.path.exists(mp4) and not force:
        print(f"{spec['id']}: já existe, pulando")
        return False
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(VOZ, exist_ok=True)
    cached = os.path.join(VOZ, f"{spec['id']}.wav")
    fake = os.environ.get("REELS_FAKE_AUDIO")  # só para testar o visual sem gastar cota
    if fake:
        cached = fake
    elif new_voice or not os.path.exists(cached):
        pcm, rate = synthesize(key, spec["blocks"])
        with wave.open(cached, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
    with wave.open(cached) as w:
        rate, pcm = w.getframerate(), w.readframes(w.getnframes())
    audio_len = len(pcm) / 2 / rate
    s0, e0 = block_times(spec["blocks"], cached, audio_len)
    starts = [round(LEAD + x, 3) for x in s0]
    ends = [round(LEAD + x, 3) for x in e0]
    total = round(ends[-1] + TAIL, 3)
    claro = (spec.get("tema") or {}).get("claro")
    logo = _b64("badge-on-light-transparent.png" if claro else "badge-on-dark-transparent.png", "image/png")
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, "voz.wav")
        with wave.open(wav, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
        asyncio.run(render_frames(page_html(spec, starts, ends, total, logo), total, tmp, cover, min(starts[0] + 1.2, ends[0])))
        subprocess.run([
            "ffmpeg", "-y", "-v", "error", "-framerate", str(FPS), "-i", os.path.join(tmp, "%05d.jpg"), "-i", wav,
            "-filter_complex", f"[1:a]adelay={int(LEAD * 1000)}:all=1,loudnorm=I=-14:TP=-1.5,aresample=48000,apad[a]",
            "-map", "0:v", "-map", "[a]", "-t", str(total),
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS),
            "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", mp4,
        ], check=True)
    print(f"{spec['id']}: gerado ({total:.1f}s) -> ig/{folder}/reel.mp4")
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="*")
    ap.add_argument("--force", action="store_true", help="refaz o vídeo (reaproveita a voz já gerada)")
    ap.add_argument("--new-voice", action="store_true", help="gera a voz de novo (gasta 1 pedido da cota)")
    a = ap.parse_args()
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key and not os.environ.get("REELS_FAKE_AUDIO"):
        print("aviso: GEMINI_API_KEY ausente; só dá para refazer vídeos com voz já gerada")
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg ausente")
    files = sorted(f for f in os.listdir(SPECS) if f.endswith(".json"))
    if a.ids:
        files = [f for f in files if f[:-5] in a.ids]
    made = 0
    for f in files:
        spec = json.load(open(os.path.join(SPECS, f)))
        try:
            made += build(spec, key, a.force or a.new_voice, a.new_voice)
        except Exception as e:  # cota do Gemini esgotada etc.: guarda o que já saiu e segue
            print(f"{spec.get('id')}: ERRO {str(e)[:200]}")
            if "429" in str(e):
                print("cota grátis do Gemini esgotada hoje; os que faltam ficam para a próxima rodada")
                break
    print(f"{made} vídeo(s) gerado(s)")


if __name__ == "__main__":
    main()
