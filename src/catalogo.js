import { db } from './firebase.js';
import { collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let allProducts = [];

/**
 * Fetches all active and approved products from Firestore.
 * Caches the results in memory for fast local filtering.
 */
export async function loadProducts() {
  try {
    const q = query(
      collection(db, 'produtos'),
      where('ativo', '==', true),
      where('aprovado', '==', true)
    );
    
    const querySnapshot = await getDocs(q);
    allProducts = [];
    
    querySnapshot.forEach((doc) => {
      allProducts.push({ id: doc.id, ...doc.data() });
    });
    
    return allProducts;
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);
    throw error;
  }
}

/**
 * Filters the cached products by category and province.
 * @param {string} category - The category to filter by (or 'todos' to return all).
 * @param {string} province - The province to filter by (or 'todas' to return all).
 */
function normalizeCategoryValue(value) {
  if (!value) return 'todos';
  const normalized = String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const aliases = {
    '': 'todos',
    'todos': 'todos',
    'roupa': 'roupa',
    'vestuario': 'roupa',
    'clothes': 'roupa',
    'celulares': 'celulares',
    'celular': 'celulares',
    'telefone': 'celulares',
    'telefones': 'celulares',
    'smartphone': 'celulares',
    'smartphones': 'celulares',
    'acessorios': 'acessorios',
    'acessorio': 'acessorios',
    'accessories': 'acessorios',
    'tecnologia': 'tecnologia',
    'tech': 'tecnologia',
    'eletronicos': 'tecnologia',
    'eletronico': 'tecnologia',
    'casa': 'casa',
    'home': 'casa',
    'beleza': 'beleza',
    'beauty': 'beleza',
    'alimentacao': 'alimentacao',
    'alimentos': 'alimentacao',
    'food': 'alimentacao',
    'servicos': 'servicos',
    'servico': 'servicos',
    'services': 'servicos',
    'automoveis': 'automoveis',
    'automovel': 'automoveis',
    'carros': 'automoveis',
    'livros': 'livros',
    'livro': 'livros',
    'jogos': 'jogos',
    'game': 'jogos',
    'games': 'jogos'
  };

  return aliases[normalized] || normalized.replace(/\s+/g, '-');
}

export function filterProductsList(products, category = 'todos', province = 'todas') {
  const normalizedCategory = normalizeCategoryValue(category);

  return products.filter(product => {
    const normalizedProductCategory = normalizeCategoryValue(product.categoria);
    const matchCategory = normalizedCategory === 'todos' || normalizedProductCategory === normalizedCategory;
    const matchProvince = (!province || province === 'todas') || (product.provincia && product.provincia.toLowerCase() === province.toLowerCase());
    return matchCategory && matchProvince;
  });
}

export function filterProducts(category = 'todos', province = 'todas') {
  return filterProductsList(allProducts, category, province);
}

export function sortProductsByDistance(products, userLocation) {
  if (!userLocation || !Number.isFinite(userLocation.latitude) || !Number.isFinite(userLocation.longitude)) {
    return products;
  }

  return [...products].sort((a, b) => {
    const distanceA = getDistanceKm(a, userLocation);
    const distanceB = getDistanceKm(b, userLocation);

    if (distanceA === null && distanceB === null) return 0;
    if (distanceA === null) return 1;
    if (distanceB === null) return -1;
    return distanceA - distanceB;
  });
}

function getDistanceKm(product, userLocation) {
  if (!product || !Number.isFinite(product.latitude) || !Number.isFinite(product.longitude)) {
    return null;
  }

  const toRad = value => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(userLocation.latitude - product.latitude);
  const dLon = toRad(userLocation.longitude - product.longitude);
  const lat1 = toRad(product.latitude);
  const lat2 = toRad(userLocation.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}
