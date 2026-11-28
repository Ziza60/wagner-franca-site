# Site Wagner França — publicação na Vercel

Site estático (HTML, CSS e JS puros). Não tem build, banco de dados nem dependências.

## Publicar
**Opção A — pelo GitHub (recomendado, atualiza sozinho a cada alteração)**
1. Crie um repositório no GitHub e envie todos estes arquivos para a raiz dele.
2. Em vercel.com > Add New > Project, importe o repositório.
3. Framework Preset: **Other**. Não precisa preencher Build Command nem Output Directory:
   o arquivo `vercel.json` já informa (`npm run build` e pasta `dist`).
4. Deploy. Depois, em Settings > Domains, conecte o domínio.

**Opção B — sem GitHub**
`npx vercel` dentro desta pasta (pede login na primeira vez) e depois `npx vercel --prod`.

## Ver no computador antes de publicar
`npm install`, depois `npm run build` e `npx serve dist`. Abra o endereço que aparecer.

## Galeria: como adicionar fotos
A galeria é montada sozinha a cada publicação, a partir da pasta `img/galeria`.
1. Dê ao arquivo um nome com número e legenda: `07-Treino de ombro.jpg`
   (o número define a ordem; o resto vira a legenda e o texto alternativo).
2. No GitHub, abra a pasta `img/galeria` > Add file > Upload files > arraste a foto > Commit changes.
3. A Vercel publica em 1 a 2 minutos, já com a foto otimizada (WebP 800 e 1600 px).
Para remover: abra a foto no GitHub > menu "..." > Delete file > Commit changes.
Para mudar a ordem ou a legenda: renomeie o arquivo (ícone de lápis > edite o nome no topo).
Formatos: JPG, PNG ou WebP. Não há limite de quantidade; prefira fotos com até 10 MB.

## Antes de publicar, confirme
- Período dos planos (o site mostra os valores por semana)
- Depoimentos em depoimentos.html (os três atuais são modelos marcados como tal)
Use "Localizar e substituir em todos os arquivos" do VS Code.

## Fotos
As imagens atuais são de banco (Unsplash). Para usar fotos reais: crie a pasta `img/`,
envie as fotos (JPG/WebP até ~300 KB) e troque os endereços `https://images.unsplash.com/...`
por `/img/nome-da-foto.jpg`.

## Design e efeitos
- Sistema visual gerado com a skill ui-ux-pro-max (perfil Fitness): modo escuro, blocos vibrantes,
  laranja de energia, Barlow Condensed + Barlow (fontes hospedadas no próprio site, em /fonts).
- Animações com GSAP 3.15 + ScrollTrigger + SplitText (gratuitos, inclusive para uso comercial),
  em /js/vendor. Sem dependência de CDN.
- Transição entre páginas com View Transitions (Chrome, Edge, Safari 18.2+).
- Quem ativa "reduzir movimento" no sistema vê o site sem animações; sem JavaScript, todo o conteúdo aparece.

## Google
O site já sai pronto para o Google com o domínio wagnerfrancatrainer.com.br:
`sitemap.xml` gerado a cada publicação, `robots.txt` apontando para ele, endereço canônico em
cada página, dados estruturados de negócio local na página inicial e imagem de prévia para
WhatsApp e redes sociais (`img/og-wagner-franca.jpg`).
1. Em search.google.com/search-console, adicione a propriedade do tipo **Domínio** com
   `wagnerfrancatrainer.com.br` e confirme pelo registro TXT no DNS.
2. Em Sitemaps, envie `sitemap.xml`.
3. Em Inspeção de URL, teste a página inicial e clique em "Solicitar indexação".
