// Turns site/content.json into site/assets/js/content.js (window.CONTENT), so the site
// also works opened straight from disk (file://), where fetch() of JSON is blocked.
// Usage: node ferramentas/atualizar-conteudo.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const site = resolve(import.meta.dirname, "..", process.argv[2] || "site");
const raw = readFileSync(join(site, "content.json"), "utf8");
let data;
try { data = JSON.parse(raw); } catch (e) { console.error("content.json inválido:", e.message); process.exit(1); }

// Warn about referenced files that do not exist (they would show as broken images).
const faltando = [];
const conferir = (p) => { if (p && !existsSync(join(site, p))) faltando.push(p); };
conferir(data.marca?.logo); conferir(data.hero?.foto); conferir(data.retrato?.foto);
conferir(data.video?.arquivo); conferir(data.video?.poster);
(data.galeria || []).forEach((g) => conferir(g.arquivo));
(data.servicos || []).forEach((s) => conferir(s.imagem));

writeFileSync(join(site, "assets", "js", "content.js"),
  "/* GERADO por ferramentas/atualizar-conteudo.mjs a partir de content.json. Não edite aqui. */\n" +
  "window.CONTENT = " + JSON.stringify(data, null, 2) + ";\n");

console.log("content.js atualizado.");
if (faltando.length) console.log("Atenção, arquivos não encontrados:\n  " + faltando.join("\n  "));
if (!data.localizacao?.confirmado) console.log("Endereço ainda PROVISÓRIO (localizacao.confirmado = false): o site mostra só a cidade.");
