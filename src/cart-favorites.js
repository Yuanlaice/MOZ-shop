const FAVORITES_KEY = 'mozshop_favorites';
const CART_KEY = 'mozshop_cart';

function safeStorage() {
  return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
}

export function readFavorites() {
  const storage = safeStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn('Erro ao ler favoritos:', error);
    return [];
  }
}

export function saveFavorites(favorites) {
  const storage = safeStorage();
  if (!storage) return;
  storage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export function readCart() {
  const storage = safeStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn('Erro ao ler carrinho:', error);
    return [];
  }
}

export function saveCart(cart) {
  const storage = safeStorage();
  if (!storage) return;
  storage.setItem(CART_KEY, JSON.stringify(cart));
}

export function toggleFavorite(productId, favorites = readFavorites()) {
  const normalizedId = String(productId);
  const exists = favorites.includes(normalizedId);
  const next = exists ? favorites.filter(id => id !== normalizedId) : [...favorites, normalizedId];
  saveFavorites(next);
  return next;
}

export function addToCart(product, cart = readCart()) {
  const normalizedId = String(product.id);
  const existing = cart.find(item => String(item.id) === normalizedId);
  const next = existing
    ? cart.map(item => String(item.id) === normalizedId ? { ...item, quantity: item.quantity + 1, product: item.product || product } : item)
    : [...cart, { id: normalizedId, quantity: 1, product }];
  saveCart(next);
  return next;
}

export function updateCartQuantity(cart, productId, delta) {
  const normalizedId = String(productId);
  const next = cart.flatMap(item => {
    if (String(item.id) !== normalizedId) return [item];
    const nextQuantity = item.quantity + delta;
    return nextQuantity > 0 ? [{ ...item, quantity: nextQuantity }] : [];
  });
  saveCart(next);
  return next;
}

export function removeCartItem(cart, productId) {
  const normalizedId = String(productId);
  const next = cart.filter(item => String(item.id) !== normalizedId);
  saveCart(next);
  return next;
}

export function getCartCount(cart = readCart()) {
  return cart.reduce((total, item) => total + Number(item.quantity || 0), 0);
}

export function getFavoritesCount(favorites = readFavorites()) {
  return favorites.length;
}
