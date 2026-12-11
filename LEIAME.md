  # Página de vendas do Luiz – Guia rápido

Site estático (HTML + CSS + JavaScript puro). Sem servidor, sem banco, sem custo.

## Estrutura
```
loja/
├── index.html      (estrutura da página)
├── style.css       (visual e cores – variáveis no topo)
├── script.js       (catálogo, carrinho e WhatsApp; normalmente não precisa mexer)
├── admin.js        (modo de edição escondido)
├── produtos.js     (DADOS DA LOJA, CATEGORIAS e PRODUTOS)
└── assets/
    ├── luiz.jpg    (sua foto)
    └── produtos/   (fotos dos produtos)
```

## Como o cliente compra
1. Escolhe a categoria e clica em **Adicionar ao carrinho** (no card ou na página do produto). Aparece um aviso "adicionado ao carrinho".
2. Abre o carrinho pelo botão redondo no canto da tela, ajusta quantidades e (opcional) informa o nome.
3. Clica em **Finalizar pelo WhatsApp**: abre uma conversa com você com a lista do pedido pronta.
O carrinho fica salvo no navegador do cliente. Não há pagamento no site: o combinado é feito no atendimento.

## Dados da loja e WhatsApp
Abra `produtos.js`, bloco `CONFIG`. O número do WhatsApp existe **somente ali** (`whatsapp: "5592996319250"`). Também edite nome, Instagram, foto e a frase ao lado da foto.

## Categorias
Em `CONFIG`, `categoriasPrincipais` define as 3 sempre visíveis: **Controles, Teclados e Caixas de som**. Qualquer outra categoria usada em um produto aparece sozinha no menu **Mais categorias**. Basta escrever o nome novo no campo `categoria` do produto.

## Adicionar um produto
1. Coloque as fotos em `assets/produtos/` (ex.: `teclado.jpg`, `teclado2.jpg`).
2. Em `produtos.js`, copie um bloco `{ ... }`, cole ao final da lista (com vírgula entre blocos) e edite:
```js
{
  id: 4,                       // número novo, nunca repetido
  nome: "Teclado Gamer",
  categoria: "Teclados",
  preco: 149.90,               // ou null para "Consulte o preço"
  descricao: "Texto do produto.",
  imagem: "assets/produtos/teclado.jpg",
  imagens: ["assets/produtos/teclado2.jpg", "assets/produtos/teclado3.jpg"],  // mais fotos do mesmo produto
  estoqueReservado: 3,
  especificacoes: ["Item 1", "Item 2"]
}
```
**Várias fotos:** a `imagem` é a principal; as de `imagens` entram na galeria (setas, miniaturas e deslizar o dedo no celular).

## Remover / trocar fotos / alterar preços
- Remover: apague o bloco `{ ... }` do produto (e a vírgula sobrando).
- Trocar foto: salve a nova em `assets/produtos/` e ajuste `imagem`. Dica: fotos quadradas (1:1), até ~300 KB. Maiúsculas/minúsculas importam no GitHub Pages (`Foto.JPG` ≠ `foto.jpg`).
- Preço: `preco: 399.90` (ponto, sem R$). `null` mostra "Consulte o preço".

## Disponibilidade
Todo produto mostra "Consulte disponibilidade" e continua visível, mesmo com `estoqueReservado: 0`. O número é um controle seu (o indicador fica verde quando for maior que 0).

## Sua foto
Fica em `assets/luiz.jpg`. Para trocar, substitua o arquivo (mesmo nome) ou mude `foto:` no `CONFIG`. Para ocultar, `foto: ""`.

## Modo de edição escondido (admin.js)
Não existe botão. Para abrir: **clique 5 vezes seguidas no seu nome, ao lado da sua foto**, ou acrescente `#admin` ao endereço do site.
Nele você edita os dados da loja, adiciona/edita/exclui/reordena produtos e envia fotos (a principal e quantas extras quiser; são reduzidas automaticamente).

**Segurança:** o código do site é público, então qualquer pessoa que souber o truque consegue *abrir* o painel, mas ninguém consegue *publicar* sem o seu token do GitHub.

### Criar o token (uma vez)
1. GitHub → foto do perfil → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Em **Repository access**, escolha **Only select repositories** e marque o repositório da loja.
3. Em **Permissions → Repository permissions**, deixe **Contents: Read and write**.
4. Gere e copie o token (só aparece uma vez).
5. No painel, abra **Conexão com o GitHub**, preencha usuário, repositório, branch (`main`) e token. Clique em **Publicar no site**.

O token fica salvo só no navegador do aparelho usado. Em computador de outra pessoa, use "Esquecer dados deste navegador" ao terminar.
Sem token, use **Baixar arquivos**: baixa o `produtos.js` novo e as fotos novas para você subir manualmente no repositório.

## Publicar no GitHub Pages (grátis)
1. Crie conta em github.com (se não tiver).
2. Clique em **New repository**, dê um nome (ex.: `minha-loja`), deixe **Public** e crie.
3. Clique em **uploading an existing file**, arraste **o conteúdo** da pasta `loja` (index.html, style.css, script.js, admin.js, produtos.js e a pasta assets) e clique em **Commit changes**. O `index.html` precisa ficar na raiz do repositório.
4. Vá em **Settings → Pages**. Em **Build and deployment**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)** e salve.
5. Aguarde 1 a 3 minutos. O endereço será `https://SEU-USUARIO.github.io/minha-loja/`.

Para atualizar depois: abra `produtos.js` no GitHub, clique no lápis, altere e faça **Commit changes**.

## Testar no computador
Dê dois cliques em `index.html`. Funciona direto no navegador.
