/* Botões do funil Hubla (-h): mesmo visual dos botões de upsell anteriores,
   mas o SIM é um link direto para o 1-clique da Hubla e o NÃO vai para a próxima página.
   Repassa os parâmetros da URL atual (UTMs etc.) sem sobrescrever os do destino. */
(function () {
  "use strict";
  var clicked = false;
  function withParams(target) {
    try {
      var u = new URL(target, location.href);
      new URLSearchParams(location.search).forEach(function (v, k) {
        if (k !== "preview" && !u.searchParams.has(k)) u.searchParams.set(k, v);
      });
      return u.toString();
    } catch (e) { return target; }
  }
  function go(el, label) {
    if (clicked) return;
    var href = el.getAttribute("href");
    if (!href) return;
    clicked = true;
    var btn = el.shadowRoot && el.shadowRoot.querySelector("button");
    if (btn && label) { btn.disabled = true; btn.textContent = label; }
    var delay = parseInt(el.getAttribute("delay-ms") || "0", 10) || 0;
    setTimeout(function () { location.href = withParams(href); }, delay);
  }
  function def(name, css, loading) {
    if (customElements.get(name)) return;
    customElements.define(name, class extends HTMLElement {
      constructor() { super(); this.attachShadow({ mode: "open" }); }
      connectedCallback() {
        var bg = this.getAttribute("bg-color") || "#0f7865", fg = this.getAttribute("text-color") || "#ffffff";
        this.shadowRoot.innerHTML = "<style>" + css(bg, fg) + "</style><button part=\"button\" type=\"button\"><slot></slot></button>";
        var self = this;
        this.shadowRoot.querySelector("button").addEventListener("click", function () { go(self, loading); });
      }
    });
  }
  def("hubla-upsell-accept", function (bg, fg) {
    return "button{background-color:" + bg + ";color:" + fg + ";padding:12px 16px;cursor:pointer;font-weight:600;border-radius:4px;font-size:20px}button:disabled{cursor:default;opacity:.4}";
  }, "Processando...");
  def("hubla-upsell-reject", function () {
    return "button{display:inline-block;margin-top:1rem;cursor:pointer;font-size:16px;text-decoration:underline;font-family:sans-serif;background-color:transparent;border:none}button:disabled{cursor:default;opacity:.8}";
  }, "");
  if (!customElements.get("hubla-upsell-buttons")) {
    customElements.define("hubla-upsell-buttons", class extends HTMLElement {
      constructor() { super(); this.attachShadow({ mode: "open" }).innerHTML = "<style>.container{text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}</style><div class=\"container\"><slot></slot></div>"; }
    });
  }
  window.addEventListener("pageshow", function (e) { if (e.persisted) clicked = false; });
})();
