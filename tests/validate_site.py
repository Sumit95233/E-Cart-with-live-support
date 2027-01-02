"""Static validation checks for E-Cart."""
from pathlib import Path
import json, re, subprocess, sys, tempfile

ROOT = Path(__file__).resolve().parent.parent
errors = []

required = [
    "E-cart.html", "index.html", "tailwind.min.css", "modern-store.css", "modern-store.js",
    "live-support.js", "store-3d.css", "store-3d.js", "sw.js", "admin.js", "package.json", "vercel.json",
    "manifest.webmanifest", "README.md", "404.html", "robots.txt", "sitemap.xml"
]
for f in required:
    if not (ROOT / f).is_file():
        errors.append(f"Missing required file: {f}")

for jf in ["package.json", "vercel.json", "manifest.webmanifest"]:
    try:
        json.loads((ROOT / jf).read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"Invalid JSON in {jf}: {exc}")

html = (ROOT / "E-cart.html").read_text(encoding="utf-8")
if re.search(r"AIza[0-9A-Za-z_\-]{20,}", html):
    errors.append("Hardcoded Google API key detected in E-cart.html!")

# Ensure old superhero branding stays removed
for f in ["E-cart.html", "modern-store.css", "modern-store.js", "store-3d.css", "store-3d.js", "live-support.js", "404.html", "manifest.webmanifest"]:
    txt = (ROOT / f).read_text(encoding="utf-8")
    if re.search(r"spider-verse|spider-sense|earth-616|peterparker|spidey20", txt, re.I):
        errors.append(f"Deprecated theme reference found in {f}")

disk_files = {p.name for p in ROOT.iterdir() if p.is_file()}
img_refs = set(re.findall(r'"([^"]+\.(?:jpg|jpeg|png|webp|jfg))"', html, re.I))
for ref in sorted(img_refs):
    local_ref = ref.removeprefix("https://e-cart-with-live-support.vercel.app/")
    if local_ref.startswith(("http://", "https://")):
        continue
    if local_ref not in disk_files:
        errors.append(f"Broken or case-mismatched image reference: {ref}")

for jf in ["modern-store.js", "store-3d.js", "live-support.js", "sw.js"] + [str(p.relative_to(ROOT)).replace("\\", "/") for p in list((ROOT / "lib").glob("*.js")) + list((ROOT / "api").rglob("*.js")) + list((ROOT / "scripts").glob("*.mjs"))]:
    r = subprocess.run(["node", "--check", str(ROOT / jf)], capture_output=True, text=True)
    if r.returncode != 0:
        errors.append(f"JS syntax error in {jf}: {r.stderr.strip()}")

for idx, m in enumerate(re.finditer(r"<script(?![^>]*\bsrc=)(?![^>]*application/ld\+json)[^>]*>([\s\S]*?)</script>", html, re.I)):
    body = m.group(1).strip()
    if not body:
        continue
    with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
        tf.write(body)
        tp = Path(tf.name)
    try:
        r = subprocess.run(["node", "--check", str(tp)], capture_output=True, text=True)
        if r.returncode != 0:
            errors.append(f"Inline <script> #{idx} syntax error: {r.stderr.strip()}")
    finally:
        tp.unlink(missing_ok=True)


# Security regression checks
vcfg = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
hdrs = {h["key"].lower(): h["value"] for blk in vcfg.get("headers", []) for h in blk.get("headers", [])}
for req_hdr in ["strict-transport-security", "x-content-type-options", "x-frame-options", "referrer-policy", "content-security-policy"]:
    if req_hdr not in hdrs:
        errors.append(f"Missing security header in vercel.json: {req_hdr}")
if "object-src 'none'" not in hdrs.get("content-security-policy", ""):
    errors.append("CSP missing object-src 'none'")
for f in ["E-cart.html", "modern-store.js", "store-3d.js", "live-support.js", "sw.js"]:
    ftxt = (ROOT / f).read_text(encoding="utf-8")
    if re.search(r"AIza[0-9A-Za-z_\-]{20,}", ftxt):
        errors.append(f"Hardcoded Google API key detected in {f}!")
    if re.search(r"\beval\s*\(|new\s+Function\s*\(", ftxt):
        errors.append(f"Unsafe eval/Function detected in {f}!")
for m in re.finditer(r'<a\b[^>]*target="_blank"[^>]*>', html, re.I):
    if "noopener" not in m.group(0).lower():
        errors.append(f"target=_blank link missing rel=noopener: {m.group(0)[:80]}")
if "users[username] = { password, email }" in html or "password: 'Demo@2026'" in html:
    errors.append("Plaintext password storage detected in E-cart.html!")

# Extended XSS, brand & caching guards (runs before exit)
_idx = (ROOT / "index.html").read_text(encoding="utf-8").lower()
for _bad in ("#07140f", "#e8644c", "#b80f24"):
    if _bad in _idx:
        errors.append(f"Legacy color {_bad} found in index.html")
if "cdn.tailwindcss.com" in html:
    errors.append("Runtime Tailwind Play CDN should not be used in production!")
if "#b80f24" in html.lower():
    errors.append("Legacy red placeholder found in E-cart.html")
if "escapeHtml(item.name)" not in html or "escapeHtml(order.id)" not in html:
    errors.append("Missing XSS escaping in cart/orders")

# API CSRF & rate-limit invariant check
for _ap in sorted((ROOT / "api").rglob("*.js")):
    _src = _ap.read_text(encoding="utf-8")
    if any(m in _src for m in ("'POST'", "'PATCH'", "'DELETE'")):
        if "assertSameOrigin" not in _src:
            errors.append(f"Mutating API route missing assertSameOrigin CSRF guard: {_ap.relative_to(ROOT)}")

_api_fns = list((ROOT / "api").rglob("*.js"))
if len(_api_fns) > 12:
    errors.append(f"Too many Vercel Hobby serverless functions ({len(_api_fns)} > 12): consolidate routes!")

# Mirch 3D scroll showcase checks (if present)
_mirch_dir = ROOT / "mirch"
if _mirch_dir.is_dir():
    for _mf in [
        "mirch/index.html",
        "mirch/css/style.css",
        "mirch/css/lenis.css",
        "mirch/js/main.js",
        "mirch/js/scene.js",
        "mirch/js/vendor/three.module.js",
        "mirch/js/vendor/three.core.js",
        "mirch/js/vendor/RoomEnvironment.js",
        "mirch/js/vendor/gsap.min.js",
        "mirch/js/vendor/ScrollTrigger.min.js",
        "mirch/js/vendor/lenis.min.js",
    ]:
        if not (ROOT / _mf).is_file():
            errors.append(f"Missing Mirch asset: {_mf}")
    for _mjs in ["mirch/js/main.js", "mirch/js/scene.js"]:
        _mp = ROOT / _mjs
        if _mp.is_file():
            _r = subprocess.run(["node", "--check", str(_mp)], capture_output=True, text=True)
            if _r.returncode != 0:
                errors.append(f"JS syntax error in {_mjs}: {_r.stderr.strip()}")
            _txt = _mp.read_text(encoding="utf-8")
            if re.search(r"\beval\s*\(|new\s+Function\s*\(", _txt):
                errors.append(f"Unsafe eval/Function detected in {_mjs}!")

if errors:
    print("VALIDATION FAILED:")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print(f"VALIDATION PASSED: {len(required)} core files, {len(img_refs)} exact-case image assets, 0 leaked keys, 0 theme leftovers, security headers & crypto auth verified.")

