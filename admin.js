/* =====================================================================
   MODO DE EDIÇÃO ESCONDIDO
   Como abrir (não existe botão visível):
     • clique 5 vezes seguidas no seu nome, ao lado da foto, ou
     • acrescente #admin ao endereço do site (ex.: seusite.github.io/loja/#admin)
   Quem abrir o painel NÃO consegue publicar nada sem o seu token do GitHub.
   ===================================================================== */
(function () {
  const CHAVE = "loja_admin_github";   // guarda usuário/repositório/token só neste navegador
  let dlg, idx = null, fotoTmp = null, extras = [];
  const $a = (id) => document.getElementById(id);

  /* fotos novas ficam em memória (data:...) até serem publicadas; cada uma ganha um nome de arquivo */
  const nomes = new Map();
  const ehNova = (u) => typeof u === "string" && u.startsWith("data:");
  const nomeDe = (u) => {
    if (!nomes.has(u)) nomes.set(u, `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.jpg`);
    return nomes.get(u);
  };
  const caminho = (u) => ehNova(u) ? "assets/produtos/" + nomeDe(u) : u;

  /* ---------- abrir o painel ---------- */
  const marca = $a("vNome");   // o nome ao lado da sua foto
  let cliques = 0, timer;
  marca.addEventListener("click", () => {
    cliques++; clearTimeout(timer); timer = setTimeout(() => cliques = 0, 2500);
    if (cliques >= 5) { cliques = 0; abrir(); }
  });
  const checarHash = () => { if (location.hash === "#admin") { abrir(); try { history.replaceState(null, "", location.pathname); } catch {} } };
  window.addEventListener("hashchange", checarHash); checarHash();

  /* ---------- construção do painel ---------- */
  function construir() {
    dlg = document.createElement("dialog");
    dlg.className = "painel";
    dlg.innerHTML = `
      <button class="fechar" aria-label="Fechar">×</button>
      <div class="ad">
        <h3>Modo de edição</h3>
        <p class="nota">As mudanças aparecem aqui na hora, mas só ficam no site para todo mundo depois de clicar em <b>Publicar no site</b>.</p>

        <details open><summary>Dados da loja</summary>
          <label>Nome da loja (rodapé e aba do navegador)<input id="cNome"></label>
          <label>Seu nome (aparece junto da foto)<input id="cVend"></label>
          <label>Frase ao lado da foto<textarea id="cFrase" rows="2"></textarea></label>
          <label>WhatsApp (com DDD)<input id="cZap" inputmode="tel" placeholder="92 99999-9999"></label>
          <label>Link do Instagram (vazio = ocultar)<input id="cInsta" placeholder="https://www.instagram.com/seuperfil"></label>
          <label>Texto do Instagram<input id="cInstaTxt" placeholder="@seuperfil"></label>
        </details>

        <details open><summary>Produtos</summary>
          <ul id="adLista" class="ad-lista"></ul>
          <button type="button" class="sec" id="adNovo">+ Adicionar produto</button>
          <div id="adForm" hidden>
            <h4 id="adTitulo"></h4>
            <label>Nome<input id="pNome"></label>
            <label>Categoria<input id="pCat" list="adCats" placeholder="Ex.: Controles"></label>
            <datalist id="adCats"></datalist>
            <label>Preço (vazio = "Consulte o preço")<input id="pPreco" inputmode="decimal" placeholder="399,90"></label>
            <label>Estoque reservado<input id="pEstoque" type="number" min="0" value="0"></label>
            <label>Descrição<textarea id="pDesc" rows="3"></textarea></label>
            <label>Especificações (uma por linha)<textarea id="pEsp" rows="4"></textarea></label>
            <label>Foto principal<input id="pFoto" type="file" accept="image/*"></label>
            <img id="pPrev" alt="" hidden>
            <label>Fotos extras do mesmo produto (pode escolher várias)<input id="pExtras" type="file" accept="image/*" multiple></label>
            <div id="pExtrasLista" class="ad-extras"></div>
            <div class="acoes"><button type="button" class="btn" id="pSalvar">Salvar produto</button><button type="button" class="sec" id="pCancelar">Cancelar</button></div>
          </div>
        </details>

        <details><summary>Conexão com o GitHub</summary>
          <label>Usuário do GitHub<input id="gUser" autocomplete="off"></label>
          <label>Nome do repositório<input id="gRepo" autocomplete="off"></label>
          <label>Branch<input id="gBranch" value="main"></label>
          <label>Token de acesso<input id="gToken" type="password" autocomplete="off"></label>
          <button type="button" class="sec" id="gEsquecer">Esquecer dados deste navegador</button>
        </details>

        <div class="acoes">
          <button type="button" class="btn" id="adPub">Publicar no site</button>
          <button type="button" class="sec" id="adBaixar">Baixar arquivos</button>
        </div>
        <p id="adStatus" role="status"></p>
      </div>`;
    document.body.appendChild(dlg);

    dlg.querySelector(".fechar").onclick = () => dlg.close();
    ["cNome:nomeLoja", "cVend:vendedorNome", "cFrase:vendedorFrase", "cInsta:instagram", "cInstaTxt:instagramTexto"].forEach(par => {
      const [id, campo] = par.split(":");
      $a(id).oninput = () => { CONFIG[campo] = $a(id).value; montarLoja(); };
    });
    $a("cZap").oninput = () => {
      let n = $a("cZap").value.replace(/\D/g, "");
      if (n && !n.startsWith("55") && n.length <= 11) n = "55" + n;
      CONFIG.whatsapp = n; montarLoja();
    };
    $a("adNovo").onclick = () => abrirForm(null);
    $a("pCancelar").onclick = () => $a("adForm").hidden = true;
    $a("pSalvar").onclick = salvarProduto;
    $a("pFoto").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { fotoTmp = await reduzir(f); $a("pPrev").src = fotoTmp; $a("pPrev").hidden = false; }
      catch { status("Não consegui ler essa imagem. Tente outra."); }
    };
    $a("pExtras").onchange = async (e) => {
      try { for (const f of e.target.files) extras.push(await reduzir(f)); renderExtras(); }
      catch { status("Uma das imagens não pôde ser lida. Tente outra."); }
      e.target.value = "";
    };
    $a("gEsquecer").onclick = () => { localStorage.removeItem(CHAVE); ["gUser", "gRepo", "gToken"].forEach(i => $a(i).value = ""); status("Dados do GitHub apagados deste navegador."); };
    $a("adPub").onclick = publicar;
    $a("adBaixar").onclick = baixar;
  }

  function abrir() {
    if (!dlg) construir();
    $a("cNome").value = CONFIG.nomeLoja; $a("cVend").value = CONFIG.vendedorNome; $a("cFrase").value = CONFIG.vendedorFrase;
    $a("cZap").value = CONFIG.whatsapp; $a("cInsta").value = CONFIG.instagram; $a("cInstaTxt").value = CONFIG.instagramTexto;
    try { const g = JSON.parse(localStorage.getItem(CHAVE) || "{}"); $a("gUser").value = g.user || ""; $a("gRepo").value = g.repo || ""; $a("gBranch").value = g.branch || "main"; $a("gToken").value = g.token || ""; } catch {}
    $a("adForm").hidden = true; status("");
    renderLista();
    if (!dlg.open) dlg.showModal();
  }

  /* ---------- lista e formulário de produtos ---------- */
  function atualizarSite() { montarFiltros(); montarCatalogo(); renderLista(); }

  function renderLista() {
    const ul = $a("adLista"); ul.innerHTML = "";
    produtos.forEach((p, i) => {
      const li = document.createElement("li");
      const nome = document.createElement("span"); nome.textContent = p.nome;
      li.appendChild(nome);
      [["↑", "sobe", "Mover para cima"], ["↓", "desce", "Mover para baixo"], ["Editar", "edita", "Editar"], ["Excluir", "exclui", "Excluir"]].forEach(([t, a, rot]) => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-label", rot + " " + p.nome);
        b.onclick = () => acaoLista(a, i); li.appendChild(b);
      });
      ul.appendChild(li);
    });
  }

  function acaoLista(a, i) {
    if (a === "edita") return abrirForm(i);
    if (a === "exclui") { if (!confirm(`Excluir "${produtos[i].nome}"?`)) return; produtos.splice(i, 1); $a("adForm").hidden = true; }
    if (a === "sobe" && i > 0) [produtos[i - 1], produtos[i]] = [produtos[i], produtos[i - 1]];
    if (a === "desce" && i < produtos.length - 1) [produtos[i + 1], produtos[i]] = [produtos[i], produtos[i + 1]];
    atualizarSite();
  }

  function renderExtras() {
    const box = $a("pExtrasLista"); box.innerHTML = "";
    extras.forEach((src, i) => {
      const w = document.createElement("div");
      const im = document.createElement("img"); im.src = src; im.alt = "";
      const b = document.createElement("button"); b.type = "button"; b.textContent = "Remover";
      b.setAttribute("aria-label", "Remover foto extra " + (i + 1));
      b.onclick = () => { extras.splice(i, 1); renderExtras(); };
      w.append(im, b); box.appendChild(w);
    });
  }

  function abrirForm(i) {
    idx = i; fotoTmp = null; $a("pFoto").value = "";
    const p = i === null ? { nome: "", categoria: "", preco: null, estoqueReservado: 0, descricao: "", especificacoes: [], imagem: "", imagens: [] } : produtos[i];
    extras = [...(p.imagens || [])]; renderExtras();
    const cats = [...new Set([...(CONFIG.categoriasPrincipais || []), ...produtos.map(x => x.categoria)])];
    $a("adCats").innerHTML = ""; cats.forEach(c => { const o = document.createElement("option"); o.value = c; $a("adCats").appendChild(o); });
    $a("adTitulo").textContent = i === null ? "Novo produto" : "Editando: " + p.nome;
    $a("pNome").value = p.nome; $a("pCat").value = p.categoria;
    $a("pPreco").value = p.preco == null ? "" : String(p.preco).replace(".", ",");
    $a("pEstoque").value = p.estoqueReservado; $a("pDesc").value = p.descricao;
    $a("pEsp").value = (p.especificacoes || []).join("\n");
    $a("pPrev").hidden = !p.imagem; if (p.imagem) $a("pPrev").src = p.imagem;
    $a("adForm").hidden = false; $a("pNome").focus();
  }

  function salvarProduto() {
    const nome = $a("pNome").value.trim();
    if (!nome) return status("Informe o nome do produto.");
    const txtPreco = $a("pPreco").value.trim().replace(/[R$\s]/g, "").replace(/\./g, "").replace(",", ".");
    const preco = txtPreco === "" ? null : parseFloat(txtPreco);
    if (preco !== null && isNaN(preco)) return status("Preço inválido. Exemplo: 399,90");
    const antigo = idx === null ? {} : produtos[idx];
    const id = idx === null ? Math.max(0, ...produtos.map(p => p.id)) + 1 : antigo.id;
    const p = {
      id, nome, categoria: $a("pCat").value.trim() || "Geral", preco,
      descricao: $a("pDesc").value.trim(),
      imagem: fotoTmp || antigo.imagem || "assets/produtos/sem-foto.svg",
      imagens: [...extras],
      estoqueReservado: Math.max(0, parseInt($a("pEstoque").value) || 0),
      especificacoes: $a("pEsp").value.split("\n").map(s => s.trim()).filter(Boolean)
    };
    if (idx === null) produtos.push(p); else produtos[idx] = p;
    $a("adForm").hidden = true; status("Produto salvo (ainda não publicado)."); atualizarSite();
  }

  /* reduz a foto (celular gera arquivos enormes) para no máx. 1000 px */
  function reduzir(file, max = 1000) {
    return new Promise((ok, erro) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = erro; img.src = url;
    });
  }

  /* ---------- gerar o produtos.js ---------- */
  function gerarArquivo() {
    const limpo = produtos.map(p => ({ ...p, imagem: caminho(p.imagem), imagens: (p.imagens || []).map(caminho) }));
    return "/* Arquivo gerado pelo modo de edição. Você também pode editá-lo à mão. */\n" +
      "const CONFIG = " + JSON.stringify(CONFIG, null, 2) + ";\n\n" +
      "const produtos = " + JSON.stringify(limpo, null, 2) + ";\n";
  }
  const fotosNovas = () => produtos.flatMap(p => [p.imagem, ...(p.imagens || [])]).filter(ehNova);

  /* ---------- publicar via API do GitHub ---------- */
  function lerGh() {
    const g = { user: $a("gUser").value.trim(), repo: $a("gRepo").value.trim(), branch: $a("gBranch").value.trim() || "main", token: $a("gToken").value.trim() };
    if (!g.user || !g.repo || !g.token) throw new Error("Preencha usuário, repositório e token em “Conexão com o GitHub”.");
    localStorage.setItem(CHAVE, JSON.stringify(g));
    return g;
  }
  const b64texto = (s) => btoa(unescape(encodeURIComponent(s)));

  async function enviar(g, arquivo, conteudoB64, msg) {
    const base = `https://api.github.com/repos/${g.user}/${g.repo}/contents/${arquivo}`;
    const h = { Authorization: "Bearer " + g.token, Accept: "application/vnd.github+json" };
    let sha;
    const r = await fetch(`${base}?ref=${encodeURIComponent(g.branch)}`, { headers: h });
    if (r.ok) sha = (await r.json()).sha;
    else if (r.status !== 404) throw new Error(`GitHub respondeu ${r.status}. Confira usuário, repositório, branch e token.`);
    const p = await fetch(base, { method: "PUT", headers: h, body: JSON.stringify({ message: msg, content: conteudoB64, branch: g.branch, ...(sha ? { sha } : {}) }) });
    if (!p.ok) throw new Error(`Não consegui salvar ${arquivo} (erro ${p.status}). O token precisa da permissão “Contents: Read and write”.`);
  }

  async function publicar() {
    const btn = $a("adPub"); btn.disabled = true;
    try {
      const g = lerGh();
      const novas = [...new Set(fotosNovas())];
      let n = 0;
      for (const u of novas) {
        status(`Enviando foto ${++n} de ${novas.length}…`);
        await enviar(g, "assets/produtos/" + nomeDe(u), u.split(",")[1], "Nova foto de produto");
      }
      produtos.forEach(p => { p.imagem = caminho(p.imagem); p.imagens = (p.imagens || []).map(caminho); });
      status("Enviando catálogo…");
      await enviar(g, "produtos.js", b64texto(gerarArquivo()), "Atualiza catálogo");
      status("Publicado! O site leva de 1 a 3 minutos para mostrar a mudança.");
    } catch (e) { status("Erro: " + e.message); }
    btn.disabled = false;
  }

  /* ---------- alternativa: baixar e subir à mão ---------- */
  function baixarArquivo(nome, href) { const a = document.createElement("a"); a.href = href; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); }
  function baixar() {
    baixarArquivo("produtos.js", URL.createObjectURL(new Blob([gerarArquivo()], { type: "text/javascript" })));
    [...new Set(fotosNovas())].forEach(u => baixarArquivo(nomeDe(u), u));
    status("Substitua o produtos.js no repositório e coloque as fotos baixadas em assets/produtos/.");
  }

  function status(t) { $a("adStatus").textContent = t; }
})();
