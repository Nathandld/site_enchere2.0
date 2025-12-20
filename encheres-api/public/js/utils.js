// Fichier : encheres-api/public/js/utils.js
// ==========================================
// UTILITAIRES PARTAGÉS (utils.js)
// ==========================================

// Variable globale pour le solde (accessible partout)
let walletAmount = 0.00;

// --- GESTION DU PORTE-MONNAIE ---

/**
 * Charge le solde spécifique à l'utilisateur connecté
 * CORRECTION : Charge TOUJOURS depuis le localStorage
 */
function loadWalletAmount() {
  const user = getCurrentUser();
  if (user) {
    const key = `wallet_${user.id}`;
    // On charge le montant sauvegardé, ou 0.00 par défaut
    walletAmount = parseFloat(localStorage.getItem(key)) || 0.00;
    console.log(`💰 Solde chargé pour ${user.username}: ${walletAmount.toFixed(2)}€`);
  } else {
    walletAmount = 0.00;
  }
  return walletAmount;
}

/**
 * Sauvegarde le solde actuel pour l'utilisateur connecté
 */
function saveWalletAmount() {
  const user = getCurrentUser();
  if (user) {
    const key = `wallet_${user.id}`;
    localStorage.setItem(key, walletAmount.toFixed(2));
    console.log(`💾 Solde sauvegardé pour ${user.username}: ${walletAmount.toFixed(2)}€`);
  }
}

/**
 * Met à jour l'affichage du solde dans le HTML
 * CORRECTION : On recharge TOUJOURS avant d'afficher
 */
function updateWalletDisplay() {
  // IMPORTANT : On recharge le solde depuis le localStorage pour être sûr
  loadWalletAmount();
  
  const walletAmountElem = document.getElementById('walletAmount');
  const walletBalanceElem = document.getElementById('walletBalance'); // Dans la modale
  
  if (walletAmountElem) walletAmountElem.textContent = formatPrice(walletAmount);
  if (walletBalanceElem) walletBalanceElem.textContent = formatPrice(walletAmount);
}

/**
 * Ajoute des fonds (utilisé par la modale)
 */
function addFunds() {
    const input = document.getElementById('addAmount');
    const amount = parseFloat(input.value);
    
    if (!amount || amount <= 0) {
      showNotification('Montant invalide', 'error');
      return;
    }
    
    // Mise à jour de la variable globale
    walletAmount += amount;
    
    // Sauvegarde et mise à jour affichage
    saveWalletAmount();
    updateWalletDisplay();
    
    showNotification(`${formatPrice(amount)} ajoutés avec succès !`, 'success');
    closeModal('modalWallet');
    input.value = '';
}

function setAmount(amount) {
    const input = document.getElementById('addAmount');
    if (input) input.value = amount;
}


// --- GESTION DES IMAGES PLACEHOLDERS ---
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