# Carrossel, vista 3D e abrir/fechar: notas de implementação

**Página inicial:** carrossel *coverflow* (GSAP): cartão ativo ao centro, vizinhos inclinados em perspetiva,
mais atrás e desfocados; roda sozinho desde o carregamento em movimento contínuo (um cartão chega ao centro a cada 3 s,
sem pausas nem cortes). Setas, pontos, clique num cartão lateral e setas do teclado também mudam. A página inicial não carrega three.js nem modelos.
**Página de detalhe (`detailView.html?produto=…`):** vista 3D a rodar devagar na horizontal (o cliente pode rodar
a arrastar ou com as setas) e um único botão "Fechar trotinete / Abrir trotinete" que reproduz a animação
**completa** do Blender, à velocidade original: 0,25–0,75 s a patilha abre, 1–2,5 s a coluna dobra (3 s no total).

## Como correr
Os módulos ES e o `fetch` dos `.glb` **não funcionam em `file://`**. Abre a pasta `Project` com um servidor local
(ex.: *Live Server* do VS Code, ou `npx serve .` na pasta `Project`) e abre `app/index.html`.

## Ficheiros
| Ficheiro | O que faz |
|---|---|
| `app/models/*.glb` | Exportados dos `*-dobragem.blend` (Blender 5.2, Draco nível 7). Têm 2 animações: `Eixo de dobragem da coluna` e `Eixo da patilha` (72 frames a 24 fps = 3 s). |
| `app/models/compacta.glb` | Do `compacta-verde-lima-dobragem.blend` foram retirados 4 nós que estavam a mais: `Coluna do guiador.001`, `Patilha verde de dobragem.001` e `Abraçadeira articulada.001` (soltos na origem) e `Cabo do travão.001` (duplicado e não ligado ao eixo, ficava de pé ao fechar). Convém apagá-los também no `.blend`. |
| `app/productScene.js` | Visualizador three.js (só na página de detalhe): carrega o GLB, roda devagar na horizontal, o cliente arrasta ou usa as setas, abre/fecha percorrendo a linha do tempo do Blender com GSAP (ease `none`, porque as curvas já vêm dos keyframes), recolore os materiais de destaque. |
| `app/carousel.js` | Carrossel coverflow contínuo (GSAP): uma posição decimal `p` avança +1 a cada 3 s com `inOutSine` encadeado sem pausas; `styleFor(offset)` calcula `translateX`, `translateZ`, `rotateY`, `scale`, `opacity` e `blur` de cada cartão a partir da distância contínua ao centro (a opacidade chega a 0 quando o cartão passa por trás para o outro lado). |
| `app/motion.js` | GSAP 3.13 + ScrollTrigger (CDN jsDelivr, via importmap). Carregado com `import()` em `shared.js`: se o CDN falhar, o site funciona sem animação. Entrada do hero, revelação do catálogo, cabeçalho fixo, pop do carrinho, trocas de imagem. Com "reduzir movimento" nada se desloca e o carrossel não roda sozinho. |
| `trotinetes/*/webp/*-{400,800}.webp` | Versões WebP dos PNG (47 KB contra ~600 KB na imagem principal). |

## Variáveis JS (`variables.js`)
| Variável | Uso |
|---|---|
| `products[].modelUrl` | Caminho do `.glb` de cada trotinete. |
| `products[].color` | Chave em `colors`: define a cor de destaque da trotinete. |
| `colors` | `swatch` (hex) e `hue` de cada cor. |
| `accentMaterials` | `['ciano', 'lima', 'laranja']`: materiais do Blender que mudam de cor. |
| `carouselSettings.interval` | 3000 ms: tempo de passagem de um cartão para o seguinte (movimento contínuo). |
| `viewerSettings.autoRotateSpeed` | 1.6 (2 = uma volta a cada 30 s). |
| `viewerSettings.foldSpeed` | 1 = velocidade original da animação do Blender (3 s). |

Variáveis internas importantes: `CAMERA_POLAR` (77°, fixa a câmara na horizontal), `RESUME_DELAY` (4 s até voltar a rodar
sozinha), `DRACO_DECODER` (em `productScene.js`); `preview` (em `detailView.js`: canvas, botão, dica e visualizador).

## Variáveis CSS
| Variável | Uso |
|---|---|
| `--accent` | Cor de destaque (registada com `@property`). Na página de detalhe muda com a cor escolhida. |
| `--slide-accent` | Cor fixa de cada cartão do catálogo (definida inline no JS). |
| `--card-w`, `--card-h` | Largura e altura dos cartões do carrossel (no `.hero`). |
| `--stage-h` | (legado) altura de imagens. |
| `--stage-controls-h` | Faixa por baixo do 3D (detalhe) para o botão abrir/fechar. |
| `--ink`, `--muted`, `--panel`, `--line`, `--focus` | Cores base (já existiam; `--focus` é nova). |

## Elementos que mudam de cor
**Interface (CSS):**
- `.button-fold` (detalhe): faixa inferior do botão abrir/fechar → `--accent` (cor escolhida)
- `.gallery img` (detalhe): imagens tingidas com `filter: hue-rotate()` (função `tint`)
- `.card` (início): brilho de fundo do cartão → `--slide-accent` (ciano/lima/laranja)
- `.card-sub` (início): preço "Desde …" → `--slide-accent` clareado
- `.card-cta` (início): botão "Ver mais" (gradiente e brilho) → `--slide-accent`
- `.dot[aria-current]` (início): ponto ativo do carrossel → `#8fd3ff`
- `.product-card:hover` (início): sublinhado inferior do cartão → `--slide-accent`

**Modelo 3D (materiais do GLB):**
- Urbana, material `ciano`: `Faixa lateral ciano`, `Faixa lateral ciano.001`, `Refletor ciano`, `Refletor ciano.001`
- Compacta, materiais `lima` / `lima.001`: `Aro verde lima` (.001–.003), `Patilha de dobragem`, `Patilha verde de dobragem.001`
- Suspensão, material `laranja`: `Proteção laranja` (×4), `Mola dianteira/traseira direita/esquerda` (×4), `Lente do farolim`

No detalhe, `viewer.setAccent(hex)` recolore estes materiais com a cor escolhida (`null` repõe a cor original).

## SEO
- `<title>` e `meta description` próprios, traduzidos PT/EN (`data-content`).
- Hierarquia: um `h1` ("Trotinetes elétricas DaGo") → `h2` por trotinete → `h2` "Todas as trotinetes".
- Os três diapositivos estão no HTML estático (indexáveis sem JS), com `alt` descritivo.
- JSON-LD `ItemList` de `Product` + `Offer` (EUR), com URLs absolutas geradas em runtime.
- Open Graph, `theme-color`; carrinho com `noindex`.
- Core Web Vitals: a página inicial não carrega three.js; `preload` + `fetchpriority="high"` na imagem LCP, `width`/`height` em todas as imagens (CLS),
  `loading="lazy"` fora do ecrã, WebP com `srcset`, no detalhe a imagem lateral aparece logo e o 3D carrega em paralelo,
  render do 3D pausado fora do ecrã.
- **Por fazer quando houver domínio:** `<link rel="canonical">`, `og:image` absoluta, `robots.txt` e `sitemap.xml`.

## Heurísticas de Nielsen
1. **Visibilidade do estado:** "A carregar 3D…", ponto ativo do carrossel, vista ativa no detalhe, texto do botão muda (Fechar ↔ Abrir).
2. **Correspondência com o mundo real:** "Fechar/Abrir trotinete", animação real da dobragem.
3. **Controlo e liberdade:** pausa e pontos no carrossel, o autoplay para com o rato por cima, a dobragem pode ser invertida a meio.
4. **Consistência:** mesmos botões, cores e navegação em todas as páginas.
5. **Prevenção de erros:** o botão fica desativado enquanto o modelo carrega; sem WebGL ficam as imagens.
6. **Reconhecer em vez de lembrar:** miniaturas das vistas no detalhe; cada imagem do carrossel leva à sua trotinete.
7. **Flexibilidade:** arrastar ou usar as setas do teclado no modelo 3D.
8. **Minimalismo:** um só botão de ação no palco 3D e uma dica discreta.
9. **Recuperação de erros:** se o 3D falhar, a página continua utilizável com as imagens.
10. **Ajuda:** dica "Arrasta para rodar".
Acessibilidade: `prefers-reduced-motion` desliga autoplay, rotação e animações; padrão ARIA de carrossel; `inert` nos diapositivos escondidos; *skip link*.

## DevOps / deploy
- Servir com compressão (gzip/brotli) e cache longa para `models/*.glb`, `*.webp` e `vendor/`.
- `pngs/`, `pngs.zip`, `trotinetes/*/png`, `*/svg` e os `.blend` não são usados pelo site: não os publiques (~40 MB).
- `_to_delete/` tem um ficheiro de teste meu, que podes apagar.


## Revisão de design e SEO (dezembro 2026)
- **Tipografia:** Archivo variável, auto-alojada em `assets/fonts/` (pré-carregada).
- **Cor da marca:** verde-lima do logótipo (`--brand: #bff24a`) nos botões principais, contador do carrinho e foco. Logótipo claro em `assets/logos/dago-trotinetes-claro.svg` para o cabeçalho e o rodapé escuros.
- **Cabeçalho único fixo** (fundo translúcido ao deslizar) e **rodapé** com ligações para os 3 produtos (ligações internas para SEO).
- **Carrossel:** botão pausar/retomar (WCAG 2.2.2), abranda ao passar o rato ou focar, para fora do ecrã ou com o separador escondido.
- **Detalhe:** migalhas de navegação, descrição, valor escolhido em cada campo, preço de cada base, galeria fixa ao deslizar.
- **Carrinho:** resumo da encomenda em coluna lateral.
- **SEO:** URL canónico e `og:url` (JS), Open Graph e Twitter por página, `og:locale` acompanha a língua, JSON-LD `Organization` + `WebSite` + `ItemList` (início), `Product` + `AggregateOffer` + `BreadcrumbList` (detalhe), `robots.txt`.
- **Por fazer quando houver domínio:** `og:image` absoluto no HTML estático e `sitemap.xml` (exigem URLs absolutos).
