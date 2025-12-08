// Fichier : js/utils.js

// ==========================================
function getPlaceholderImage(title) {
  // Gère le cas où l'article n'a pas d'image spécifique en fonction de son titre
  const lower = title ? title.toLowerCase() : '';
  
  if (lower.includes('iphone') || lower.includes('phone') || lower.includes('smartphone')) {
    return 'https://images.unsplash.com/photo-1678533511793-3e4098b854e0?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D';
  }
  if (lower.includes('macbook') || lower.includes('laptop') || lower.includes('ordinateur')) {
    return 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop';
  }
  if (lower.includes('table') || lower.includes('meuble')) {
    return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop';
  }
  if (lower.includes('console') || lower.includes('ps5') || lower.includes('playstation')) {
    return 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400&h=400&fit=crop';
  }
  if (lower.includes('vélo') || lower.includes('bike')) {
    return 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=400&h=400&fit=crop';
  }
  if (lower.includes('manteau') || lower.includes('veste') || lower.includes('zara')) {
    return 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop';
  }
  if (lower.includes('basket') || lower.includes('nike') || lower.includes('chaussure')) {
    return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop';
  }
  
  // Placeholder générique de secours
  return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop';
}