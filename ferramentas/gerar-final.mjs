// Builds the FINAL version (no preview watermark). Only after payment.
// Usage:  node ferramentas/gerar-final.mjs https://www.dominio-da-barbearia.com.br
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const raiz = resolve(import.meta.dirname, "..");
const de = join(raiz, "site"), para = join(raiz, "site-final");
const dominio = (process.argv[2] || "").replace(/\/+$/, "");

// Always regenerate content.js from content.json first.
execFileSync(process.execPath, [join(raiz, "ferramentas", "atualizar-conteudo.mjs")], { stdio: "inherit" });

if (existsSync(para)) rmSync(para, { recursive: true });
cpSync(de, para, { recursive: true });
rmSync(join(para, "assets", "js", "previa.js"));

for (const pg of ["index.html", "privacidade.html"]) {
  const f = join(para, pg);
  let h = readFileSync(f, "utf8").replace(/\s*<script src="assets\/js\/previa\.js"[^>]*><\/script>/, "");
  if (dominio) {
    const url = dominio + "/" + (pg === "index.html" ? "" : pg);
    h = h.replace(/(<meta name="theme-color"[^>]*>)/, `$1\n<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">`)
         .replace('content="assets/img/og-minha-barbearia.jpg"', `content="${dominio}/assets/img/og-minha-barbearia.jpg"`)
         .replace('"image": "assets/img/hudson.jpg"', `"image": "${dominio}/assets/img/hudson.jpg"`)
         .replace('"logo": "assets/img/marca/logo-minha-barbearia.png"', `"logo": "${dominio}/assets/img/marca/logo-minha-barbearia.png"`)
         .replace('"sameAs":', `"url": "${dominio}/",\n  "sameAs":`);
  }
  writeFileSync(f, h);
}

// Confirmed address → add it to the structured data (only then).
const c = JSON.parse(readFileSync(join(para, "content.json"), "utf8"));
if (c.localizacao?.confirmado) {
  const f = join(para, "index.html"), L = c.localizacao;
  const addr = `"address": { "@type": "PostalAddress", "streetAddress": "${L.endereco}", "addressLocality": "${L.cidade}", "addressRegion": "${L.uf}", "postalCode": "${L.cep}", "addressCountry": "BR" },\n  "geo": { "@type": "GeoCoordinates", "latitude": ${L.lat}, "longitude": ${L.lng} },`;
  writeFileSync(f, readFileSync(f, "utf8").replace(/"address": \{[^}]*\},/, addr));
}

if (dominio) {
  writeFileSync(join(para, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${dominio}/sitemap.xml\n`);
  const hoje = new Date().toISOString().slice(0, 10);
  writeFileSync(join(para, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${dominio}/</loc><lastmod>${hoje}</lastmod></url>\n</urlset>\n`);
}
console.log("Final gerado em", para);
if (!dominio) console.log("Aviso: sem domínio. Rode de novo com a URL para gerar canonical, og:url, robots.txt e sitemap.xml.");
if (!c.localizacao?.confirmado) console.log("Endereço ainda provisório: o site mostra só a cidade e o botão 'Pedir localização'.");
