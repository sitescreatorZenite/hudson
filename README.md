# Minha Barbearia · Hudson Melo — site

Site cinematográfico de uma página, preto e dourado, em pt-BR. HTML/CSS/JS estático, sem build obrigatório.

- `site/` — prévia COM marca d'água ("PRÉVIA · MLM Sites", em `assets/js/previa.js`).
- `site-final/` — gerado por `ferramentas/gerar-final.mjs`, SEM marca d'água. Só depois do pagamento.
- `_fontes/` — material bruto (posts públicos do Instagram @minhabarbeariahd e o flyer pessoal, que **não** é usado no site).

## Seções

1. **Hero** — cena arquitetônica ilustrada (porta iluminada, barber poles, poeira dourada). No scroll, a câmera "entra" pela porta (GSAP ScrollTrigger com pin). Não é foto da barbearia e não finge ser.
2. **As ferramentas do ofício** — Three.js com 6 objetos feitos por código (barber pole, máquina, tesoura, navalha, pente, pomada com o logo real na tampa). O scroll gira o carrossel; o mouse inclina o objeto da frente. Sem WebGL, aparece uma composição estática.
3. **32 anos** — número 32 que se preenche de dourado, retrato que abre por clip-path, citação do Hudson.
4. **Serviços** — 4 cartões assimétricos, sem preço, cada botão abre o WhatsApp com mensagem do serviço.
5. **Galeria** — grade assimétrica com parallax em camadas (0.3x / 0.6x / 1.0–1.3x), cursor "Ver" e lightbox.
6. **Estilo é atitude** — faixa de vídeo. Sem vídeo real, usa uma foto real com movimento lento e grade dourada.
7. **Horários e como chegar** — status "Aberto agora" calculado no fuso America/Bahia, comodidades e pagamentos.
8. **Depoimentos** — desligado enquanto não houver avaliações reais.
9. **CTA final** e rodapé com o botão "Reduzir animações".

## Editar conteúdo

Tudo que muda fica em `site/content.json`. Depois de editar:

```
node ferramentas/atualizar-conteudo.mjs
```

O script gera `site/assets/js/content.js`, que permite abrir o site direto do disco, e avisa se algum arquivo citado não existe.

| O que | Onde em content.json |
|---|---|
| WhatsApp, Instagram, Facebook | `contato` (Facebook vazio = oculto) |
| Serviços e mensagem de cada botão | `servicos[]` |
| Horários | `horarios.dias` (índice 0 = domingo) |
| Fotos da galeria | `galeria[]` (coloque os arquivos em `site/assets/img/galeria/`) |
| Foto real da fachada no hero | `hero.foto` (ex.: `assets/img/fachada.jpg`); `focoX`/`focoY` = ponto para onde a câmera avança |
| Vídeo real | `video.arquivo` (MP4 H.264, até ~8 MB, mudo); `video.poster` = imagem de capa |
| Endereço e mapa | `localizacao` (ver abaixo) |
| Depoimentos reais | `depoimentos: [{ "texto": "...", "autor": "Nome", "fonte": "Google" }]` |

### Endereço (PROVISÓRIO)

O endereço de Salvador (Tv. São João do Aeroporto, 02, Jardim das Margaridas) **não está confirmado**. O Instagram e o WhatsApp também citam a Rua Tereza Paternostro, em Lauro de Freitas.

Enquanto `localizacao.confirmado` for `false`, o site mostra só "Salvador – BA" e um botão "Pedir localização" no WhatsApp. O endereço também fica fora do schema.org.

Depois que o Hudson confirmar:
1. Corrija os campos de `localizacao` com o endereço certo. Nunca misture os dois endereços.
2. Mude `"confirmado": true`. Se quiser o mapa, mude também `"mostrarMapa": true`. O mapa só carrega do Google se o visitante clicar em "Mostrar mapa", por causa da LGPD.
3. Rode `node ferramentas/atualizar-conteudo.mjs`.

## Testar localmente

Qualquer servidor estático serve. Por exemplo, a configuração "minha-barbearia" (porta 5230) em `costa-dos-coqueiros-site/.claude/launch.json`.

Aberto direto do disco (`file://`), o site também funciona. Só os módulos do Three.js podem ser bloqueados pelo navegador. Nesse caso, a seção 2 mostra a composição estática.

## Publicar (versão final)

```
node ferramentas/gerar-final.mjs https://www.dominio-da-barbearia.com.br
```

O script gera `site-final/` sem a marca d'água. Ele também cria canonical, og:url, `robots.txt` e `sitemap.xml`, e coloca o endereço no schema.org se ele estiver confirmado. Depois, suba a pasta `site-final/` em qualquer hospedagem estática:

- **Netlify / Cloudflare Pages:** arrastar a pasta ou conectar o repositório. Não precisa de comando de build. A pasta publicada é `site-final`.
- **Vercel:** `vercel deploy site-final --prod`.
- **Hostinger / cPanel:** enviar o conteúdo de `site-final/` para `public_html/`.
- **GitHub Pages:** publicar o conteúdo de `site-final/` na branch `gh-pages`.

Bibliotecas: GSAP 3.13, Lenis 1.3.4 e Three.js 0.170, pelo jsDelivr, com versões fixas. As fontes Cormorant Garamond e Manrope ficam hospedadas no próprio site.

## Pendências com o cliente

- [ ] **Confirmar o endereço atual** (Salvador × Lauro de Freitas).
- [ ] **Autorização de imagem.** As fotos da galeria e o retrato vêm de posts públicos do @minhabarbeariahd. Antes do site final, confirme com o Hudson o uso dessas fotos e dos clientes que aparecem nelas.
- [ ] **Retrato profissional do Hudson** (opcional). O atual é uma selfie de 640 px ampliada. O flyer "Pastor Hudson Melo" **não** é usado.
- [ ] **Foto da fachada ou do interior** para o hero (`hero.foto`).
- [ ] **Vídeo real da barbearia** para a faixa "Estilo é atitude" (`video.arquivo`).
- [ ] **Logo em alta resolução.** O atual foi recortado de um post de 640 px. Ele funciona até uns 200 px; acima disso perde nitidez.
- [ ] **Link do Facebook** ("Hudson MELLO"), se ele quiser no rodapé.
- [ ] **Avaliações reais** (Google), para ativar a seção de depoimentos.
- [ ] **Domínio.**
