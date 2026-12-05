"""Portable 2-page Field Guide PDF renderer using headless Chrome/Edge.

Usage:
  python generate_pdf_guide.py --input guide.json --out out/guide.pdf --brand "@YourChannel"
"""

import argparse
import html
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

BROWSER_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]


def find_browser(explicit: str | None) -> str:
    if explicit and Path(explicit).exists():
        return explicit
    for c in BROWSER_CANDIDATES:
        if Path(c).exists():
            return c
    found = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chrome")
    if found:
        return found
    raise FileNotFoundError("Chrome/Chromium not found; pass --browser /path/to/chrome")


def build_html(g: dict, brand: str) -> str:
    comp_rows = "".join(
        f"<tr><td class='td-strong'>{html.escape(a)}</td><td>{html.escape(b)}</td>"
        f"<td><span class='badge'>{html.escape(c)}</span></td><td>{html.escape(d)}</td></tr>"
        for a, b, c, d in g["comparison"]
    )
    links_html = "".join(
        f"<div class='link-card'><div class='link-row'><span class='link-title'>{html.escape(n)}</span>"
        f"<span class='link-url'>{html.escape(u)}</span></div><div class='link-desc'>{html.escape(d)}</div></div>"
        for n, u, d in g["links"]
    )
    steps_html = "".join(
        f"<div class='step-card'><div class='step-num'>{i}</div><div>"
        f"<div class='step-title'>{html.escape(t)}</div><div class='step-desc'>{html.escape(d)}</div></div></div>"
        for i, (t, d) in enumerate(g["steps"], start=1)
    )
    pitfalls_html = "".join(
        f"<div class='pitfall-item'><span class='pitfall-tag'>PITFALL</span>"
        f"<div><strong>{html.escape(t)}:</strong> {html.escape(d)}</div></div>"
        for t, d in g["pitfalls"]
    )
    checklist_html = "".join(
        f"<li><span class='bullet'>✦</span><span>{html.escape(c)}</span></li>" for c in g["checklist"]
    )
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" /><title>{html.escape(g['title'])}</title>
<style>
  @page {{ size: A4; margin: 0; }}
  * {{ box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  body {{ margin: 0; font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; background: #F7F7F7; color: #111; }}
  .page {{ width: 210mm; min-height: 297mm; padding: 12mm 14mm; background-color: #F7F7F7;
    background-image: linear-gradient(to right, rgba(228,228,231,0.55) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(228,228,231,0.55) 1px, transparent 1px); background-size: 32px 32px;
    display: flex; flex-direction: column; justify-content: space-between; }}
  .page-break {{ page-break-before: always; break-before: page; }}
  .top-bar {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }}
  .brand-pill {{ background: #111; color: #FFF; font-weight: 800; font-size: 12px; padding: 6px 14px; border-radius: 999px; }}
  .kw-pill {{ background: rgba(217,119,87,0.14); color: #D97757; border: 1.5px solid #D97757; font-weight: 800; font-size: 11.5px; padding: 5px 12px; border-radius: 999px; }}
  h1 {{ font-size: 25px; line-height: 1.15; margin: 0 0 6px; font-weight: 800; }}
  .subtitle {{ font-size: 13.5px; color: #4B5563; margin: 0 0 16px; }}
  .section-label {{ font-size: 10.5px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #D97757; margin: 14px 0 7px; }}
  .why-box,.link-card,.step-card,.checklist {{ background: #FFF; border-radius: 12px; padding: 10px 14px; box-shadow: 0 8px 22px rgba(0,0,0,0.05), 0 0 0 1px rgba(0,0,0,0.04); break-inside: avoid; }}
  .why-box {{ border-left: 4px solid #D97757; font-size: 13px; line-height: 1.48; }}
  table {{ width: 100%; border-collapse: collapse; background: #FFF; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 22px rgba(0,0,0,0.05); font-size: 12px; }}
  th {{ background: #111115; color: #FFF; text-align: left; padding: 9px 11px; font-size: 11px; }}
  td {{ padding: 9px 11px; border-bottom: 1px solid #F1F1F4; color: #374151; }}
  .td-strong {{ font-weight: 800; color: #111; }}
  .badge {{ background: #F4F4F5; font-weight: 700; font-size: 10.5px; padding: 2px 8px; border-radius: 999px; }}
  .links-grid,.steps-grid {{ display: flex; flex-direction: column; gap: 8px; }}
  .link-row {{ display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }}
  .link-title {{ font-size: 13.5px; font-weight: 800; }}
  .link-url {{ font-size: 11.5px; font-family: monospace; color: #D97757; }}
  .link-desc,.step-desc {{ font-size: 12px; color: #4B5563; margin-top: 2px; }}
  .step-card {{ display: flex; gap: 12px; }}
  .step-num {{ flex: 0 0 24px; height: 24px; border-radius: 50%; background: #D97757; color: #FFF; font-weight: 800; font-size: 12px; display: flex; align-items: center; justify-content: center; }}
  .step-title {{ font-size: 13px; font-weight: 800; }}
  .terminal {{ background: #111115; color: #E5E7EB; border-radius: 12px; overflow: hidden; }}
  .terminal pre {{ margin: 0; padding: 12px 14px; font-family: Consolas, monospace; font-size: 11.2px; white-space: pre-wrap; }}
  .pitfalls-box {{ background: #FFFBF8; border: 1px solid rgba(217,119,87,0.35); border-radius: 12px; padding: 11px 14px; display: flex; flex-direction: column; gap: 8px; }}
  .pitfall-item {{ display: flex; gap: 9px; font-size: 12px; }}
  .pitfall-tag {{ background: #111; color: #FFF; font-size: 9.5px; font-weight: 800; padding: 2px 6px; border-radius: 5px; height: fit-content; }}
  .checklist {{ list-style: none; margin: 0; display: flex; flex-direction: column; gap: 6px; }}
  .checklist li {{ display: flex; gap: 9px; font-size: 12.2px; }}
  .bullet {{ color: #D97757; font-weight: 900; }}
  .footer {{ margin-top: 14px; display: flex; justify-content: space-between; font-size: 10.5px; color: #6B7280; border-top: 1px solid #E4E4E7; padding-top: 8px; }}
</style></head><body>
<div class="page"><div>
  <div class="top-bar"><span class="brand-pill">{html.escape(brand)} · Field Guide #{html.escape(g.get('num','01'))}</span><span class="kw-pill">KEYWORD: {html.escape(g['keyword'])}</span></div>
  <h1>{html.escape(g['title'])}</h1><p class="subtitle">{html.escape(g['subtitle'])}</p>
  <div class="section-label">Why This Matters</div><div class="why-box">{html.escape(g['why_it_matters'])}</div>
  <div class="section-label">Comparison at a Glance</div><table><thead><tr><th>Option</th><th>Best For</th><th>Tier</th><th>Key Advantage</th></tr></thead><tbody>{comp_rows}</tbody></table>
  <div class="section-label">Verified Links &amp; Repositories</div><div class="links-grid">{links_html}</div>
</div><div class="footer"><span>Curated by <strong>{html.escape(brand)}</strong></span><span>Page 1 / 2</span></div></div>
<div class="page page-break"><div>
  <div class="top-bar"><span class="brand-pill">{html.escape(brand)} · Field Guide #{html.escape(g.get('num','01'))}</span><span class="kw-pill">SETUP &amp; PLAYBOOK</span></div>
  <div class="section-label">Step-by-Step Quickstart</div><div class="steps-grid">{steps_html}</div>
  <div class="section-label">Commands &amp; Quick Config</div><div class="terminal"><pre>{html.escape(g['commands'].strip())}</pre></div>
  <div class="section-label">Common Pitfalls to Avoid</div><div class="pitfalls-box">{pitfalls_html}</div>
  <div class="section-label">30-Second Audit Checklist</div><ul class="checklist">{checklist_html}</ul>
</div><div class="footer"><span>Curated by <strong>{html.escape(brand)}</strong></span><span>Page 2 / 2</span></div></div>
</body></html>"""


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--input", required=True, help="JSON file describing one guide")
    p.add_argument("--out", required=True, help="Output PDF path")
    p.add_argument("--brand", default="@YourChannel")
    p.add_argument("--browser", default=None)
    args = p.parse_args()

    guide = json.loads(Path(args.input).read_text(encoding="utf-8"))
    out_pdf = Path(args.out).resolve()
    out_pdf.parent.mkdir(parents=True, exist_ok=True)
    browser = find_browser(args.browser)

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        html_path = tmp_dir / "guide.html"
        profile_dir = tmp_dir / "chrome-prof"
        html_path.write_text(build_html(guide, args.brand), encoding="utf-8")
        subprocess.run(
            [
                browser, "--headless=new", "--disable-gpu",
                f"--user-data-dir={profile_dir}", "--no-first-run",
                "--no-pdf-header-footer", f"--print-to-pdf={out_pdf}",
                html_path.as_uri(),
            ],
            check=True,
        )
    print(f"Wrote {out_pdf}")


if __name__ == "__main__":
    main()
