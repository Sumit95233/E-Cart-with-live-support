"""Static validation checks for E-Cart with Live Support."""
from pathlib import Path
import json, re, subprocess, sys

ROOT = Path(__file__).resolve().parent.parent
errors = []

# 1. Check required files exist
required = ["E-cart.html", "index.html", "spiderverse-3d.css", "spiderverse-3d.js", "fluid-motion.css", "fluid-motion.js", "live-support.js", "ecart-extras.css", "ecart-extras.js", "ecart-pro-suite.css", "ecart-command.js", "ecart-compare.js", "ecart-sound.js", "ecart-beast.css", "ecart-beast.js", "ecart-scroll-ux.css", "ecart-scroll-ux.js", "ecart-flagship.css", "ecart-flagship.js", "sw.js", "package.json", "vercel.json", "manifest.webmanifest", "README.md", "404.html", "robots.txt", "sitemap.xml"]
for f in required:
    if not (ROOT / f).is_file():
        errors.append(f"Missing required file: {f}")

# 2. Validate JSON configs
for jf in ["package.json", "vercel.json", "manifest.webmanifest"]:
    try:
        json.loads((ROOT / jf).read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"Invalid JSON in {jf}: {exc}")

# 3. Check E-cart.html for leaked Google API keys & exact-case image paths
html = (ROOT / "E-cart.html").read_text(encoding="utf-8")
if re.search(r"AIza[0-9A-Za-z_\-]{20,}", html):
    errors.append("Hardcoded Google API key detected in E-cart.html!")

disk_files = {p.name for p in ROOT.iterdir() if p.is_file()}
img_refs = set(re.findall(r'"([^"]+\.(?:jpg|jpeg|png|webp|jfg))"', html, re.I))
for ref in sorted(img_refs):
    if ref not in disk_files:
        errors.append(f"Broken or case-mismatched image reference: {ref}")

# 4. Syntax check JS files with Node (if available)
for jf in ["spiderverse-3d.js", "fluid-motion.js", "live-support.js", "ecart-extras.js", "ecart-command.js", "ecart-compare.js", "ecart-sound.js", "ecart-beast.js", "ecart-scroll-ux.js", "ecart-flagship.js", "sw.js"]:
    p = ROOT / jf
    try:
        r = subprocess.run(["node", "--check", str(p)], capture_output=True, text=True)
        if r.returncode != 0:
            errors.append(f"JS syntax error in {jf}: {r.stderr.strip()}")
    except FileNotFoundError:
        pass


# 5. Syntax check inline <script> blocks inside E-cart.html (non-JSON-LD)
import tempfile
for idx, m in enumerate(re.finditer(r"<script(?![^>]*\bsrc=)(?![^>]*application/ld\+json)[^>]*>([\s\S]*?)</script>", html, re.I)):
    body = m.group(1).strip()
    if not body:
        continue
    with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
        tf.write(body)
        tmp_path = Path(tf.name)
    try:
        r = subprocess.run(["node", "--check", str(tmp_path)], capture_output=True, text=True)
        if r.returncode != 0:
            errors.append(f"Inline <script> #{idx} syntax error: {r.stderr.strip()}")
    except FileNotFoundError:
        pass
    finally:
        tmp_path.unlink(missing_ok=True)

if errors:
    print("VALIDATION FAILED:")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print(f"VALIDATION PASSED: {len(required)} core files, {len(img_refs)} exact-case image assets, 0 leaked keys.")
