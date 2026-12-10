/* Marca d'água da PRÉVIA — MLM Sites. Removida só na versão final (após o pagamento). */
(() => {
  'use strict';
  const TXT = 'PRÉVIA · MLM Sites';
  const tag = 'mlm-' + Math.random().toString(36).slice(2, 8);
  const HOST_CSS = 'position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important;overflow:hidden!important;contain:paint!important;display:block!important;visibility:visible!important;opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important;mix-blend-mode:normal!important;';
  let host;

  const build = () => {
    host = document.createElement(tag);
    host.setAttribute('style', HOST_CSS);
    host.setAttribute('aria-hidden', 'true');
    const root = host.attachShadow({ mode: 'closed' });
    const rows = Array.from({ length: 14 }, (_, r) =>
      `<div class="r" style="margin-left:${(r % 2) * -180}px">${Array.from({ length: 8 }, () => `<span>${TXT}</span>`).join('')}</div>`).join('');
    root.innerHTML = `<style>
      :host{all:initial}
      .w{position:fixed;inset:-50%;display:flex;flex-direction:column;justify-content:center;gap:120px;transform:rotate(-24deg);pointer-events:none;user-select:none}
      .r{display:flex;gap:140px;white-space:nowrap}
      span{font:500 15px/1 Inter,Arial,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:rgba(243,235,216,.085)}
      .b{position:fixed;right:16px;bottom:16px;font:500 11px/1 Inter,Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:rgba(243,235,216,.8);background:rgba(8,8,8,.8);border:1px solid rgba(198,161,91,.35);padding:9px 12px;border-radius:99px}
    </style><div class="w">${rows}</div><div class="b">${TXT}</div>`;
    document.documentElement.appendChild(host);
  };

  const check = () => {
    if (!host || !host.isConnected) { build(); return; }
    if (host.getAttribute('style') !== HOST_CSS) host.setAttribute('style', HOST_CSS);
    const cs = getComputedStyle(host);
    if (cs.display === 'none' || cs.visibility !== 'visible' || +cs.opacity < 1) { host.remove(); build(); }
  };

  build();
  new MutationObserver(check).observe(document.documentElement, { childList: true, subtree: false, attributes: true });
  setInterval(check, 1500);
})();
