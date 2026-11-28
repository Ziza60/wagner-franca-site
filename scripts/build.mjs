// Monta a pasta dist/ que a Vercel publica.
// 1. Copia o site.
// 2. Lê as fotos de img/galeria, gera versões leves (WebP 800 e 1600 px) e
//    escreve a galeria dentro de galeria.html, entre os marcadores GALERIA:INICIO e GALERIA:FIM.
//
// Regras para as fotos (pasta img/galeria):
// - Formatos aceitos: .jpg, .jpeg, .png, .webp
// - A ordem segue o nome do arquivo. Use um número no começo: "07-Treino de ombro.jpg"
// - A legenda vem do nome, sem o número: "07-Treino de ombro.jpg" vira "Treino de ombro"
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SRC_DIR = path.join(ROOT, "img", "galeria");
const OUT_DIR = path.join(DIST, "img", "galeria");
const SKIP = new Set(["dist", "node_modules", "scripts", ".git", ".vercel", "package.json", "package-lock.json", "LEIA-ME.md", ".vercelignore", ".gitignore", "vercel.json"]);
const EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const SIZES = [800, 1600];

let sharp = null;
try { sharp = (await import("sharp")).default; } catch { console.warn("! sharp indisponível: as fotos serão publicadas sem otimização."); }

async function copyDir(from, to) {
  await fs.mkdir(to, { recursive: true });
  for (const entry of await fs.readdir(from, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    if (from === path.join(ROOT, "img") && entry.name === "galeria") continue; // originais não vão para o site
    const a = path.join(from, entry.name), b = path.join(to, entry.name);
    if (entry.isDirectory()) await copyDir(a, b);
    else await fs.copyFile(a, b);
  }
}

const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const caption = (file) => {
  const base = path.parse(file).name.replace(/^\d+[\s._-]*/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : "Foto do treino";
};
const slugify = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "foto";

await fs.rm(DIST, { recursive: true, force: true });
await copyDir(ROOT, DIST);
await fs.mkdir(OUT_DIR, { recursive: true });

let files = [];
try { files = (await fs.readdir(SRC_DIR)).filter((f) => EXT.has(path.extname(f).toLowerCase())); } catch {}
files.sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));

const items = [];
const used = new Set();
for (const file of files) {
  const cap = caption(file);
  let slug = slugify(path.parse(file).name);
  while (used.has(slug)) slug += "-2";
  used.add(slug);
  const input = path.join(SRC_DIR, file);
  let w = 0, h = 0, srcset = "", small = "", large = "";
  if (sharp) {
    const meta = await sharp(input).rotate().metadata();
    const portrait = (meta.orientation || 1) >= 5;
    const W = portrait ? meta.height : meta.width, H = portrait ? meta.width : meta.height;
    const outs = [];
    for (const size of SIZES) {
      const width = Math.min(size, W);
      const name = `${slug}-${size}.webp`;
      await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(OUT_DIR, name));
      outs.push([`/img/galeria/${name}`, width]);
    }
    w = outs[0][1]; h = Math.round((H / W) * w);
    srcset = outs.map(([u, wd]) => `${u} ${wd}w`).join(", ");
    small = outs[0][0]; large = outs[outs.length - 1][0];
  } else {
    const name = slug + path.extname(file).toLowerCase();
    await fs.copyFile(input, path.join(OUT_DIR, name));
    small = large = `/img/galeria/${name}`;
  }
  const c = escapeHtml(cap);
  const dims = w ? ` width="${w}" height="${h}"` : "";
  const ss = srcset ? ` srcset="${srcset}" sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"` : "";
  items.push(`          <button type="button" data-full="${large}" data-caption="${c}" aria-label="Ampliar foto: ${c}"><img src="${small}"${ss}${dims} alt="${c}" loading="lazy" decoding="async"><span class="g-cap">${c}</span></button>`);
  console.log("✓", file, "→", cap);
}

const htmlPath = path.join(DIST, "galeria.html");
const html = await fs.readFile(htmlPath, "utf8");
const block = items.length ? items.join("\n") : '          <p class="note">Nenhuma foto na galeria ainda.</p>';
const out = html.replace(/<!-- GALERIA:INICIO -->[\s\S]*?<!-- GALERIA:FIM -->/, `<!-- GALERIA:INICIO -->\n${block}\n<!-- GALERIA:FIM -->`);
await fs.writeFile(htmlPath, out);
// Sitemap para o Google (gerado a cada publicação, com a data do dia)
const SITE_URL = "https://wagnerfrancatrainer.com.br";
const today = new Date().toISOString().slice(0, 10);
const pages = (await fs.readdir(DIST)).filter((f) => f.endsWith(".html") && f !== "404.html").sort();
const urls = pages.map((f) => {
  const loc = f === "index.html" ? `${SITE_URL}/` : `${SITE_URL}/${f.replace(/\.html$/, "")}`;
  return `  <url><loc>${loc}</loc><lastmod>${today}</lastmod></url>`;
});
await fs.writeFile(path.join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);

console.log(`Galeria: ${items.length} foto(s). Sitemap: ${pages.length} páginas. Site pronto em dist/`);
