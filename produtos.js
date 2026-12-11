/* =====================================================================
   ARQUIVO DE EDIÇÃO DA LOJA
   Tudo que você precisa alterar no dia a dia está aqui.
   ===================================================================== */

/* ---------- 1) DADOS DA LOJA (o WhatsApp fica só aqui) ---------- */
const CONFIG = {
  nomeLoja: "Luiz - Vendedor",          // aparece na aba do navegador e no rodapé
  foto: "assets/luiz.jpg",             // sua foto (troque o arquivo ou o caminho); vazio = sem foto
  vendedorNome: "Luiz - Vendedor",   // título da faixa com a sua foto
  vendedorFrase: "Fale direto comigo: tiro suas dúvidas e confirmo a disponibilidade pelo WhatsApp.",
  categoriasPrincipais: ["Controles", "Teclados", "Caixas de som"], // sempre visíveis; as demais categorias vão para o menu "Mais categorias"
  whatsapp: "5592996319250",            // DDI 55 + DDD 92 + número (somente dígitos)
  instagram: "https://www.instagram.com/seuperfil", // troque pelo seu Instagram (ou deixe "" para ocultar)
  instagramTexto: "@seuperfil"
};

/* ---------- 2) PRODUTOS ----------
   Para adicionar: copie um bloco { ... }, cole abaixo (com vírgula) e edite.
   - id: número único, nunca repita
   - preco: número com ponto (399.90). Use null para mostrar "Consulte o preço"
   - imagem: foto principal (pasta assets/produtos/)
   - imagens: (opcional) mais fotos do mesmo produto, ex.: ["assets/produtos/a.jpg", "assets/produtos/b.jpg"]
   - estoqueReservado: número. Com 0 ou mais, o texto exibido é "Consulte disponibilidade"
   OBS: as imagens, textos e especificações abaixo são DEMONSTRATIVOS.  */
const produtos = [
  {
    id: 1,
    nome: "Controle Wireless para PS5",
    categoria: "Controles",
    preco: null,                         // exemplo: 399.90
    descricao: "Descrição demonstrativa. Substitua pelo texto real do produto.",
    imagem: "assets/produtos/controle.svg",
    imagens: [],
    estoqueReservado: 0,
    especificacoes: ["Conexão sem fio", "Compatível com PS5", "(especificações demonstrativas)"]
  }
];
