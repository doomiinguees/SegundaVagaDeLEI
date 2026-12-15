// modelUrl: ficheiro .glb exportado do Blender (ficheiros *-dobragem.blend), relativo às páginas em /app.
// featured: true = aparece no carrossel da página inicial (as 3 principais).
// accent: cor de destaque da trotinete, usada pela interface quando ela está em destaque no carrossel.
const products = [
  { id: 'urbana', name: 'DaGo Urbana', folder: 'urbana-azul-ciano', price: 399, color: 'cyan', modelUrl: 'models/urbana.glb', featured: true },
  { id: 'compacta', name: 'DaGo Compacta', folder: 'compacta-verde-lima', price: 349, color: 'lime', modelUrl: 'models/compacta.glb', featured: true },
  { id: 'suspensao', name: 'DaGo Suspensão', folder: 'suspensao-laranja', price: 499, color: 'orange', modelUrl: 'models/suspensao.glb', featured: true },
];

const colors = {
  cyan: { swatch: '#00bdd7', hue: 188 },
  lime: { swatch: '#77d918', hue: 90 },
  orange: { swatch: '#f37c25', hue: 24 },
  pink: { swatch: '#d83fa4', hue: 321 },
};

// Nomes (sem o sufixo .001) dos materiais do Blender que levam a cor de destaque de cada trotinete.
const accentMaterials = ['ciano', 'lima', 'laranja'];

const bases = { standard: 0, medium: 40, premium: 80 };
const views = [
  { id: 'side', file: '02-lateral' },
  { id: 'front', file: '01-frente' },
  { id: 'rear', file: '03-traseira' },
  { id: 'closeup', file: '04-pormenor' },
  { id: 'folded', file: '05-dobrada' },
];

// Carrossel da página inicial (coverflow em movimento contínuo desde o carregamento)
const carouselSettings = {
  interval: 8000, // ms que demora a passagem de um cartão para o seguinte (sem pausas)
};

// Lugares no catálogo. Os que não têm trotinete em "products" aparecem como
// "Brevemente". Para lançar um modelo novo basta acrescentá-lo a "products" (e às traduções):
// ocupa automaticamente um destes lugares.
const productSlots = 6;

// Visualizador 3D da página de detalhe
const viewerSettings = {
  autoRotateSpeed: 1.6, // rotação lenta na horizontal (2 = uma volta a cada 30 s)
  foldSpeed: 1,         // 1 = velocidade original da animação do Blender (72 frames a 24 fps = 3 s)
};

const cartKey = 'dago-cart';
const languageKey = 'dago-language';
const requestedProduct = new URLSearchParams(location.search).get('produto');
const product = products.find(({ id }) => id === requestedProduct) ?? products[0];
const selection = { color: product.color, base: 'standard', view: 0 };
const state = {
  language: localStorage.getItem(languageKey) === 'en' ? 'en' : 'pt',
};

export {
  products, colors, accentMaterials, bases, views, carouselSettings, productSlots, viewerSettings,
  cartKey, languageKey, product, selection, state,
};
