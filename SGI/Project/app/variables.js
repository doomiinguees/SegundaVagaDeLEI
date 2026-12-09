// Set modelUrl to the URL of a .glb or .gltf file, relative to detailView.html.
const products = [
  { id: 'urbana', name: 'DaGo Urbana', folder: 'urbana-azul-ciano', price: 399, color: 'cyan', modelUrl: null },
  { id: 'compacta', name: 'DaGo Compacta', folder: 'compacta-verde-lima', price: 349, color: 'lime', modelUrl: null },
  { id: 'suspensao', name: 'DaGo Suspensão', folder: 'suspensao-laranja', price: 499, color: 'orange', modelUrl: null },
];

const colors = {
  cyan: { swatch: '#00bdd7', hue: 188 },
  lime: { swatch: '#77d918', hue: 90 },
  orange: { swatch: '#f37c25', hue: 24 },
  pink: { swatch: '#d83fa4', hue: 321 },
};

const bases = { standard: 0, medium: 40, premium: 80 };
const views = [
  { id: 'side', file: '02-lateral' },
  { id: 'front', file: '01-frente' },
  { id: 'rear', file: '03-traseira' },
  { id: 'closeup', file: '04-pormenor' },
  { id: 'folded', file: '05-dobrada' },
];

const cartKey = 'dago-cart';
const languageKey = 'dago-language';
const requestedProduct = new URLSearchParams(location.search).get('produto');
const product = products.find(({ id }) => id === requestedProduct) ?? products[0];
const selection = { color: product.color, base: 'standard', view: 0 };
const state = {
  language: localStorage.getItem(languageKey) === 'en' ? 'en' : 'pt',
  featuredIndex: 0,
};

export { products, colors, bases, views, cartKey, languageKey, product, selection, state };
