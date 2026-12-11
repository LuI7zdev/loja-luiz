/* Monta a loja a partir de CONFIG e produtos (arquivo produtos.js). Normalmente não precisa editar. */

const $ = (id) => document.getElementById(id);
const brl = (v) => v == null ? "Consulte o preço"
  : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* ---------- Ícones das categorias (chave = nome sem acento, minúsculo) ---------- */
const ICONES = {
  controles: '<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 10v4M5 12h4"/><circle cx="16" cy="11" r=".7"/><circle cx="18" cy="13" r=".7"/>',
  teclados: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  "caixas de som": '<rect x="6" y="2" width="12" height="20" rx="3"/><circle cx="12" cy="15" r="3.5"/><circle cx="12" cy="7" r="1"/>',
  padrao: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'
};
const svgIcone = (cat) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[norm(cat)] || ICONES.padrao}</svg>`;

/* ---------- WhatsApp ---------- */
const urlZap = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
function linkZap(nomeProduto) {
  return urlZap(nomeProduto
    ? `Olá! Tenho interesse no produto ${nomeProduto}. Poderia me informar mais detalhes?`
    : "Olá! Vim pelo catálogo e gostaria de mais informações.");
}

/* ---------- Topo (sua foto), título da aba e rodapé ---------- */
function montarLoja() {
  document.title = `${CONFIG.nomeLoja} – Catálogo`;
  $("vFoto").hidden = !CONFIG.foto;
  if (CONFIG.foto) { $("vFoto").src = CONFIG.foto; $("vFoto").alt = "Foto de " + CONFIG.vendedorNome; }
  $("vNome").textContent = CONFIG.vendedorNome;
  $("vFrase").textContent = CONFIG.vendedorFrase;
  $("vZap").href = linkZap();
  $("rodapeNome").textContent = CONFIG.nomeLoja;
  $("rodapeZap").href = linkZap();
  $("rodapeZap").textContent = "WhatsApp: " + CONFIG.whatsapp.replace(/^55(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
  if (CONFIG.instagram) { $("rodapeInsta").hidden = false; $("rodapeInsta").href = CONFIG.instagram; $("rodapeInsta").textContent = "Instagram: " + CONFIG.instagramTexto; }
  else $("rodapeInsta").hidden = true;
  $("direitos").textContent = `© ${new Date().getFullYear()} ${CONFIG.nomeLoja}. Todos os direitos reservados.`;
}

/* ---------- Categorias: 3 principais visíveis + menu "Mais categorias" ---------- */
let categoriaAtual = "Todos", ordemAtual = "padrao";
const principais = () => (CONFIG.categoriasPrincipais && CONFIG.categoriasPrincipais.length)
  ? CONFIG.categoriasPrincipais : ["Controles", "Teclados", "Caixas de som"];

function montarFiltros() {
  const base = principais();
  const extras = [];
  produtos.forEach(p => {
    const k = norm(p.categoria);
    if (!base.some(c => norm(c) === k) && !extras.some(c => norm(c) === k)) extras.push(p.categoria);
  });
  if (categoriaAtual !== "Todos" && ![...base, ...extras].some(c => norm(c) === norm(categoriaAtual))) categoriaAtual = "Todos";
  const ativa = (c) => c !== "Todos" && norm(c) === norm(categoriaAtual);

  const box = $("cats"); box.innerHTML = "";
  const chip = (rotulo, cat, icone) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip";
    b.setAttribute("aria-pressed", cat === "Todos" ? categoriaAtual === "Todos" : ativa(cat));
    if (icone) b.innerHTML = svgIcone(icone);
    const s = document.createElement("span"); s.textContent = rotulo; b.appendChild(s);
    b.onclick = () => { categoriaAtual = ativa(cat) ? "Todos" : cat; montarFiltros(); montarCatalogo(); };
    box.appendChild(b);
  };
  chip("Todos", "Todos");
  base.forEach(c => chip(c, c, c));

  if (extras.length) {
    const sel = document.createElement("select");
    sel.className = "chip mais"; sel.setAttribute("aria-label", "Mais categorias");
    sel.innerHTML = '<option value="">Mais categorias ▾</option>';
    extras.forEach(c => { const o = document.createElement("option"); o.value = c; o.textContent = c; sel.appendChild(o); });
    const atual = extras.find(ativa);
    sel.value = atual || ""; sel.classList.toggle("ativo", !!atual);
    sel.onchange = () => { categoriaAtual = sel.value || "Todos"; montarFiltros(); montarCatalogo(); };
    box.appendChild(sel);
  }
}

/* ---------- Catálogo ---------- */
function montarCatalogo() {
  let lista = produtos.filter(p => categoriaAtual === "Todos" || norm(p.categoria) === norm(categoriaAtual));
  if (ordemAtual === "az") lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  if (ordemAtual === "menor") lista.sort((a, b) => (a.preco ?? Infinity) - (b.preco ?? Infinity));
  if (ordemAtual === "maior") lista.sort((a, b) => (b.preco ?? -1) - (a.preco ?? -1));

  $("contagem").textContent = lista.length === 1 ? "1 produto" : `${lista.length} produtos`;
  $("grade").innerHTML = "";
  if (!lista.length) { $("grade").innerHTML = '<p class="vazio">Nenhum produto nesta categoria ainda.</p>'; return; }

  lista.forEach(p => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img loading="lazy" alt="">
      <div class="card-corpo">
        <span class="tag"></span>
        <h3></h3>
        <p class="preco"></p>
        <p class="disp-card">Consulte disponibilidade</p>
        <div class="card-acoes">
          <button class="btn contorno ver" type="button">Ver produto</button>
          <button class="btn add" type="button">Adicionar ao carrinho</button>
        </div>
      </div>`;
    const img = card.querySelector("img"); img.src = p.imagem; img.alt = p.nome;
    card.querySelector(".tag").textContent = p.categoria;
    card.querySelector("h3").textContent = p.nome;
    card.querySelector(".preco").textContent = brl(p.preco);
    img.onclick = () => abrirProduto(p);
    card.querySelector(".ver").onclick = () => abrirProduto(p);
    card.querySelector(".add").onclick = () => adicionar(p);
    $("grade").appendChild(card);
  });
}

/* ---------- Detalhes do produto (galeria com várias fotos) ---------- */
let fotos = [], fotoAtual = 0;
function mostrarFoto(i) {
  fotoAtual = (i + fotos.length) % fotos.length;
  $("mFoto").src = fotos[fotoAtual];
  [...$("mMiniaturas").children].forEach((b, k) => b.classList.toggle("ativa", k === fotoAtual));
  $("mContador").textContent = `${fotoAtual + 1}/${fotos.length}`;
}

function abrirProduto(p) {
  fotos = [p.imagem, ...(p.imagens || [])].filter(Boolean);
  const varias = fotos.length > 1;
  $("mFoto").alt = p.nome;
  $("mPrev").hidden = $("mNext").hidden = $("mContador").hidden = !varias;
  $("mMiniaturas").innerHTML = ""; $("mMiniaturas").hidden = !varias;
  if (varias) fotos.forEach((src, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", `Ver foto ${i + 1}`);
    const im = document.createElement("img"); im.src = src; im.alt = "";
    b.appendChild(im); b.onclick = () => mostrarFoto(i);
    $("mMiniaturas").appendChild(b);
  });
  mostrarFoto(0);
  $("mCategoria").textContent = "Catálogo / " + p.categoria;
  $("mNome").textContent = p.nome;
  $("mPreco").textContent = brl(p.preco);
  $("mDesc").textContent = p.descricao;
  // Regra de disponibilidade: sempre "Consulte disponibilidade" (estoque reservado ≠ estoque do fornecedor)
  $("mDisp").textContent = "Consulte disponibilidade";
  $("mDisp").classList.toggle("tem", p.estoqueReservado > 0);
  $("mEsp").innerHTML = "";
  (p.especificacoes || []).forEach(e => { const li = document.createElement("li"); li.textContent = e; $("mEsp").appendChild(li); });
  $("mZap").href = linkZap(p.nome);
  $("mAdd").onclick = () => adicionar(p);
  $("modal").showModal();
}
$("mPrev").onclick = () => mostrarFoto(fotoAtual - 1);
$("mNext").onclick = () => mostrarFoto(fotoAtual + 1);
$("modal").addEventListener("keydown", (e) => {
  if (fotos.length < 2) return;
  if (e.key === "ArrowLeft") mostrarFoto(fotoAtual - 1);
  if (e.key === "ArrowRight") mostrarFoto(fotoAtual + 1);
});
// deslizar o dedo sobre a foto troca de imagem no celular
let toqueX = null;
$("mFoto").addEventListener("touchstart", (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
$("mFoto").addEventListener("touchend", (e) => {
  if (toqueX === null || fotos.length < 2) return;
  const dx = e.changedTouches[0].clientX - toqueX; toqueX = null;
  if (Math.abs(dx) > 40) mostrarFoto(fotoAtual + (dx < 0 ? 1 : -1));
}, { passive: true });

/* ---------- Carrinho (guardado no navegador do cliente) ---------- */
const CH_CARRINHO = "loja_carrinho_v1", CH_NOME = "loja_nome_cliente";
let carrinho = {};
try { const o = JSON.parse(localStorage.getItem(CH_CARRINHO) || "{}"); if (o && typeof o === "object") carrinho = o; } catch {}

const porId = (id) => produtos.find(p => String(p.id) === String(id));
const itens = () => Object.entries(carrinho).map(([id, q]) => ({ p: porId(id), q })).filter(i => i.p && i.q > 0);
function salvarCarrinho() {
  try { localStorage.setItem(CH_CARRINHO, JSON.stringify(carrinho)); } catch {}
  const n = itens().reduce((s, i) => s + i.q, 0);
  $("contCarrinho").textContent = n; $("contCarrinho").hidden = n === 0;
  $("btnCarrinho").setAttribute("aria-label", n ? `Abrir carrinho, ${n} item(ns)` : "Abrir carrinho");
}

function adicionar(p) {
  carrinho[p.id] = (carrinho[p.id] || 0) + 1;
  salvarCarrinho();
  if ($("carrinho").open) renderCarrinho();
  avisar(`${p.nome} foi adicionado ao carrinho`);
}

function totais(lista) {
  let total = 0, semPreco = 0;
  lista.forEach(({ p, q }) => { if (p.preco == null) semPreco += q; else total += p.preco * q; });
  return { total, semPreco };
}

// Mensagem pronta enviada ao WhatsApp
function mensagemPedido(lista) {
  const linhas = lista.map(({ p, q }) => {
    const val = p.preco == null ? "preço a consultar" : (q > 1 ? `${brl(p.preco)} cada (${brl(p.preco * q)})` : brl(p.preco));
    return `${q}x ${p.nome} — ${val}`;
  });
  const { total, semPreco } = totais(lista);
  let m = "Olá! Gostaria de fazer um pedido:\n\n" + linhas.join("\n");
  if (lista.some(i => i.p.preco != null)) m += `\n\nTotal dos itens com preço: ${brl(total)}`;
  if (semPreco) m += `\n(${semPreco} ${semPreco > 1 ? "unidades" : "unidade"} com preço a consultar)`;
  const nome = $("cNomeCli").value.trim();
  if (nome) m += `\n\nMeu nome: ${nome}`;
  return m + "\n\nPoderia confirmar a disponibilidade e como finalizar?";
}

function renderCarrinho() {
  const lista = itens(), ul = $("cLista");
  ul.innerHTML = "";
  $("cVazio").hidden = lista.length > 0; $("cRodape").hidden = !lista.length;
  lista.forEach(({ p, q }) => {
    const li = document.createElement("li"); li.className = "c-item";
    li.innerHTML = `<img alt=""><div class="c-info"><strong></strong><span class="c-preco"></span>
      <div class="qtd"><button type="button" class="menos" aria-label="Diminuir">−</button><output></output><button type="button" class="mais" aria-label="Aumentar">+</button></div></div>
      <button type="button" class="rem">×</button>`;
    li.querySelector("img").src = p.imagem;
    li.querySelector("strong").textContent = p.nome;
    li.querySelector(".c-preco").textContent = p.preco == null ? "Preço a consultar" : brl(p.preco * q);
    li.querySelector("output").textContent = q;
    li.querySelector(".menos").setAttribute("aria-label", "Diminuir quantidade de " + p.nome);
    li.querySelector(".mais").setAttribute("aria-label", "Aumentar quantidade de " + p.nome);
    li.querySelector(".rem").setAttribute("aria-label", "Remover " + p.nome);
    li.querySelector(".menos").onclick = () => { if (q > 1) carrinho[p.id] = q - 1; else delete carrinho[p.id]; salvarCarrinho(); renderCarrinho(); };
    li.querySelector(".mais").onclick = () => { carrinho[p.id] = q + 1; salvarCarrinho(); renderCarrinho(); };
    li.querySelector(".rem").onclick = () => { delete carrinho[p.id]; salvarCarrinho(); renderCarrinho(); };
    ul.appendChild(li);
  });
  const { total, semPreco } = totais(lista);
  $("cTotal").textContent = lista.length && semPreco === lista.reduce((s, i) => s + i.q, 0) ? "A consultar" : brl(total);
  $("cAviso").textContent = semPreco ? `${semPreco} ${semPreco > 1 ? "itens estão" : "item está"} sem preço e será informado no atendimento.` : "O valor final é confirmado no atendimento pelo WhatsApp.";
  $("cFinalizar").href = lista.length ? urlZap(mensagemPedido(lista)) : "#";
}

function abrirCarrinho() {
  $("modal").close();
  renderCarrinho();
  if (!$("carrinho").open) $("carrinho").showModal();
}
$("btnCarrinho").onclick = abrirCarrinho;
$("cFechar").onclick = () => $("carrinho").close();
$("cLimpar").onclick = () => { if (confirm("Remover todos os itens do carrinho?")) { carrinho = {}; salvarCarrinho(); renderCarrinho(); } };
try { $("cNomeCli").value = localStorage.getItem(CH_NOME) || ""; } catch {}
$("cNomeCli").addEventListener("input", () => {
  try { localStorage.setItem(CH_NOME, $("cNomeCli").value); } catch {}
  renderCarrinho();
});

/* ---------- Aviso "adicionado ao carrinho" (popover = aparece acima das janelas abertas) ---------- */
let timerAviso;
function avisar(msg) {
  const t = $("toast");
  $("toastTxt").textContent = msg;
  t.classList.add("visivel");
  try { if (t.showPopover && !t.matches(":popover-open")) t.showPopover(); } catch {}
  clearTimeout(timerAviso);
  timerAviso = setTimeout(esconderAviso, 4000);
}
function esconderAviso() {
  const t = $("toast");
  t.classList.remove("visivel");
  try { if (t.hidePopover && t.matches(":popover-open")) t.hidePopover(); } catch {}
}
$("toastVer").onclick = () => { esconderAviso(); abrirCarrinho(); };

/* ---------- Eventos gerais ---------- */
$("fechar").onclick = () => $("modal").close();
[$("modal"), $("carrinho")].forEach(d => d.addEventListener("click", (e) => { if (e.target === d) d.close(); })); // clique fora fecha
$("ordem").addEventListener("change", (e) => { ordemAtual = e.target.value; montarCatalogo(); });

montarLoja();
montarFiltros();
montarCatalogo();
salvarCarrinho();
