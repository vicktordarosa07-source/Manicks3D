const $ = (id) => document.getElementById(id),
  modal = $("modal"),
  panel = $("panel"),
  reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
function menu(open) {
  document.querySelector("nav").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
  $("menu").textContent = open ? "×" : "☰";
}
$("menu").onclick = () =>
  menu($("menu").getAttribute("aria-expanded") != "true");
document.querySelector("nav").onclick = () => menu(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
const items = [
  [
    "hero",
    "Vaso espiral",
    "Decoração",
    "Escolha a altura e a cor para combinar com o ambiente.",
  ],
  [
    10,
    "Nome em relevo",
    "Personalizados",
    "Informe o nome, as cores e a largura desejada.",
  ],
  [
    3,
    "Engrenagens",
    "Funcionais",
    "Envie medidas e explique o esforço que a peça precisa suportar.",
  ],
  [
    9,
    "Vaso canelado",
    "Decoração",
    "Conte onde pretende usar o vaso e qual diâmetro prefere.",
  ],
  [
    7,
    "Suporte articulado",
    "Protótipos",
    "Indique os pontos de fixação e o movimento esperado.",
  ],
  [
    4,
    "Miniaturas",
    "Personalizados",
    "Envie uma referência e a escala desejada.",
  ],
  [
    2,
    "Testes de encaixe",
    "Protótipos",
    "Informe as medidas críticas e os encaixes necessários.",
  ],
];
let slide = 0;
function show(d) {
  slide = (slide + d + 3) % 3;
  let [id, n] = items[slide];
  $("cover").src = id + ".webp";
  $("cover").alt = n + " — imagem ilustrativa";
  $("count").innerHTML = "<b>0" + (slide + 1) + "</b> / 03　 " + n;
  if (!reduced)
    $("cover").animate(
      [
        { opacity: 0.3, transform: "scale(.97)" },
        { opacity: 1, transform: "none" },
      ],
      350,
    );
}
$("prev").onclick = () => show(-1);
$("next").onclick = () => show(1);
let start;
$("cover").ontouchstart = (e) => (start = e.touches[0].clientX);
$("cover").ontouchend = (e) => {
  let d = start - e.changedTouches[0].clientX;
  if (Math.abs(d) > 45) show(Math.sign(d));
};
function openPanel(html) {
  menu(false);
  panel.innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("closeBtn").focus();
}
$("closeBtn").onclick = () => modal.close();
$("privacy").onclick = () =>
  openPanel(
    "<h3>Privacidade</h3><p>O formulário monta sua mensagem neste navegador. Ao abrir o WhatsApp, os dados preenchidos seguem no link para esse serviço. Revise a mensagem antes de enviar. Evite dados sensíveis. O site não salva pedidos nem usa cookies de publicidade. Links externos seguem as políticas dos respectivos serviços.</p>",
  );
for (let type of ["Todos", ...new Set(items.map((i) => i[2]))]) {
  let btn = document.createElement("button");
  btn.textContent = type;
  $("filters").append(btn);
  btn.onclick = () => {
    for (let b of $("filters").children)
      b.setAttribute("aria-pressed", b === btn);
    $("grid").replaceChildren();
    for (let [id, n, t, info] of items) {
      if (type != "Todos" && type != t) continue;
      let card = document.createElement("button");
      card.className = "card";
      card.innerHTML =
        '<img loading=lazy alt="" src="' +
        id +
        '.webp">' +
        n +
        "<span>↗</span>";
      card.onclick = () => {
        openPanel(
          "<label class=tag>" +
            t +
            "</label><h3>" +
            n +
            '</h3><img alt="' +
            n +
            '" src="' +
            id +
            '.webp"><p>' +
            info +
            "</p><button id=like>Quero uma peça assim ↗</button>",
        );
        $("like").onclick = () => quote(n);
      };
      $("grid").append(card);
    }
  };
}
$("filters").firstChild.click();
for (let [q, a] of [
  [
    "Quanto custa imprimir uma peça?",
    "O valor depende das dimensões, do material, do tempo de máquina e do acabamento. Envie uma referência para receber um orçamento.",
  ],
  [
    "Preciso ter o arquivo 3D?",
    "Pode começar com uma ideia, foto ou desenho. A equipe avalia se será preciso criar ou adaptar um modelo.",
  ],
  [
    "Quanto tempo leva?",
    "O prazo varia com o volume e os detalhes do pedido. Informe se precisa da peça para uma data específica.",
  ],
  [
    "Posso escolher a cor?",
    "Sim. Confirme com a equipe quais filamentos estão disponíveis. A cor na tela é uma simulação.",
  ],
  [
    "Dá para reproduzir uma peça quebrada?",
    "Envie fotos, medidas e a finalidade da peça para avaliarmos o encaixe e a viabilidade.",
  ],
  [
    "Como funciona a entrega?",
    "Informe sua cidade no atendimento para consultar opções, custos e prazos.",
  ],
]) {
  $("questions").insertAdjacentHTML(
    "beforeend",
    "<details><summary>" + q + "</summary><p>" + a + "</p></details>",
  );
}
function quote(name = "", color = "") {
  let d = {
    tipo: name ? "Referência do site" : "Tenho uma ideia",
    cor: color,
    qtd: 1,
    detalhes: "",
    medida: "",
    link: "",
  };
  function step(i) {
    openPanel(
      "<div class=tag>Orçamento · 0" +
        i +
        " / 03</div><h3>" +
        (name || "Seu projeto") +
        "</h3><form id=f>" +
        [
          "<label>Qual é o ponto de partida?<select name=tipo>" +
            [
              ...(name ? ["Referência do site"] : []),
              "Tenho uma ideia",
              "Tenho uma imagem",
              "Tenho um arquivo 3D",
              "Tenho um link",
            ]
              .map((v) => "<option>" + v + "</option>")
              .join("") +
            '</select></label><label>Link de referência (opcional)<input type=url name=link placeholder="https://"></label><p>Fotos e arquivos podem ser anexados na conversa do WhatsApp.</p>',
          '<label>Quantidade<input required type=number min=1 name=qtd></label><label>Medidas aproximadas<input name=medida placeholder="Ex. 15 cm de altura"></label><label>Cor<input name=cor placeholder="A definir"></label><label>O que você precisa?<textarea name=detalhes maxlength=600 placeholder="Descreva a ideia, o uso e os detalhes da peça."></textarea></label>',
          '<p id=review style="white-space:pre-wrap;overflow-wrap:anywhere"></p><p>Confira os dados. Você envia a mensagem no WhatsApp.</p>',
        ][i - 1] +
        "<div class=actions>" +
        (i > 1
          ? "<button type=button class=plain id=back>Voltar</button>"
          : "") +
        (i < 3
          ? "<button>Continuar →</button>"
          : "<a id=send class=btn target=_blank rel=noopener>Abrir WhatsApp ↗</a>") +
        "</div></form>",
    );
    let f = $("f");
    for (let el of f.elements) if (el.name) el.value = d[el.name];
    function save() {
      Object.assign(d, Object.fromEntries(new FormData(f)));
    }
    if (i > 1)
      $("back").onclick = () => {
        save();
        step(i - 1);
      };
    f.onsubmit = (e) => {
      e.preventDefault();
      save();
      if (i < 3) step(i + 1);
    };
    if (i === 3) {
      let msg = [
        "Olá, Manick! Gostaria de um orçamento.",
        name || d.tipo,
        d.link,
        "Quantidade: " + d.qtd,
        d.medida && "Medidas: " + d.medida,
        d.cor && "Cor: " + d.cor,
        d.detalhes,
      ]
        .filter(Boolean)
        .join("\n");
      $("review").textContent = msg;
      $("send").href =
        "https://wa.me/5548988445516?text=" + encodeURIComponent(msg);
    }
  }
  step(1);
}
document
  .querySelectorAll("[data-q]")
  .forEach((b) => (b.onclick = () => quote()));
$("custom").onclick = () => quote("Vaso espiral", $("tone").value);
const view = $("view");
let change = () => {},
  active = false;
function reveal() {
  if (!active) return;
  let r = view.getBoundingClientRect();
  if (r.top > innerHeight || r.bottom < 0) return;
  let progress = reduced
    ? 1
    : Math.min(1, Math.max(0, (innerHeight - r.top) / (0.83 * r.height)));
  change.print(progress);
}
window.addEventListener("scroll", reveal, { passive: true });
function finish() {
  active = false;
  change.print?.(1);
  view.style.clipPath = "none";
  $("bar").style.display = "none";
}
view.addEventListener("pointerdown", finish);
function boot() {
  try {
    change = Model.studio(view);
    active = true;
    change(
      0,
      0,
      0,
      document.querySelector("#colors [aria-pressed=true]").style.background,
    );
    reveal();
  } catch {
    view.innerHTML = '<img src="hero.webp" alt="Vaso espiral">';
    $("hint").textContent =
      "Prévia estática. Escolha a cor para incluir no orçamento.";
    document.querySelector(".tools").style.display = "none";
  }
}
new IntersectionObserver(
  ([e], o) => {
    if (e.isIntersecting) {
      o.disconnect();
      let s = document.createElement("script");
      s.src = "render.js";
      s.onload = s.onerror = boot;
      document.body.append(s);
    }
  },
  { rootMargin: "300px" },
).observe(view);
let moves = [[-0.36], [0.36], [0, 0, -0.14], [0, 0, 0.14], [0, -0.2], [0, 0.2]];
function move(i) {
  finish();
  change(...moves[i]);
}
document
  .querySelectorAll(".tools button")
  .forEach((b, i) => (b.onclick = () => move(i)));
view.onkeydown = (e) => {
  let i = ["ArrowLeft", "ArrowRight", "-", "+", "ArrowUp", "ArrowDown"].indexOf(
    e.key,
  );
  if (i >= 0) {
    e.preventDefault();
    move(i);
  }
};
for (let [n, c] of Object.entries({
  Laranja: "#ff590f",
  Marfim: "#fff4df",
  Grafite: "#474748",
  Azul: "#3276ed",
  Verde: "#82a980",
})) {
  let b = document.createElement("button");
  b.style.background = c;
  b.title = n;
  b.setAttribute("aria-label", n);
  b.setAttribute("aria-pressed", n === "Laranja");
  $("colors").append(b);
  b.onclick = () => {
    finish();
    change(0, 0, 0, c);
    $("tone").value = n;
    for (let x of $("colors").children) x.setAttribute("aria-pressed", x === b);
  };
}
