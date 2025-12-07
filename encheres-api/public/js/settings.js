// ==========================================
// PAGE SETTINGS - Logique paramètres
// ==========================================

let paymentCards = [];
let deliveryAddresses = [];

// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
  loadUserData();
  loadPaymentCards();
  loadDeliveryAddresses();
  setupEventListeners();
  initDarkMode();
});

// ==========================================
// CHARGER DONNÉES UTILISATEUR
// ==========================================

function loadUserData() {
  const user = getCurrentUser();
  
  if (!user) {
    window.location.href = '/index.html';
    return;
  }

  document.getElementById('profileUsername').value = user.username || '';
  document.getElementById('profileEmail').value = user.email || '';
}

// ==========================================
// ONGLETS
// ==========================================

function switchSettingsTab(tabName) {
  // Désactiver tous les tabs
  document.querySelectorAll('.settings-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  
  document.querySelectorAll('.settings-tab-content').forEach(content => {
    content.classList.remove('active');
  });

  // Activer le tab sélectionné
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
  document.getElementById(`tab-${tabName}`).classList.add('active');
}

// ==========================================
// TAB PROFIL
// ==========================================

function saveProfile() {
  const username = document.getElementById('profileUsername').value;
  const email = document.getElementById('profileEmail').value;
  const phone = document.getElementById('profilePhone').value;
  const bio = document.getElementById('profileBio').value;

  if (!username || !email) {
    showNotification('Nom et email requis', 'error');
    return;
  }

  // Mettre à jour l'utilisateur en localStorage
  const user = getCurrentUser();
  user.username = username;
  user.email = email;
  user.phone = phone;
  user.bio = bio;
  
  localStorage.setItem('currentUser', JSON.stringify(user));
  
  showNotification('Profil mis à jour avec succès', 'success');
}

function changePassword() {
  const current = document.getElementById('currentPassword').value;
  const newPass = document.getElementById('newPassword').value;
  const confirm = document.getElementById('confirmPassword').value;

  if (!current || !newPass || !confirm) {
    showNotification('Veuillez remplir tous les champs', 'error');
    return;
  }

  if (newPass !== confirm) {
    showNotification('Les mots de passe ne correspondent pas', 'error');
    return;
  }

  if (newPass.length < 6) {
    showNotification('Le mot de passe doit contenir au moins 6 caractères', 'error');
    return;
  }

  // TODO: Appel API pour changer le mot de passe
  showNotification('Changement de mot de passe non implémenté (démo)', 'info');
  
  document.getElementById('currentPassword').value = '';
  document.getElementById('newPassword').value = '';
  document.getElementById('confirmPassword').value = '';
}

// ==========================================
// TAB APPARENCE - DARK MODE
// ==========================================

function initDarkMode() {
  const toggle = document.getElementById('darkModeToggle');
  const label = document.getElementById('darkModeLabel');
  const currentTheme = document.documentElement.getAttribute('data-theme');
  
  toggle.checked = currentTheme === 'dark';
  label.textContent = currentTheme === 'dark' ? 'Mode sombre' : 'Mode clair';
  
  toggle.addEventListener('change', () => {
    toggleTheme();
    const newTheme = document.documentElement.getAttribute('data-theme');
    label.textContent = newTheme === 'dark' ? 'Mode sombre' : 'Mode clair';
    showNotification(`Thème ${newTheme === 'dark' ? 'sombre' : 'clair'} activé`, 'success');
  });
}

// ==========================================
// TAB PAIEMENT - CARTES
// ==========================================

function loadPaymentCards() {
  const user = getCurrentUser();
  if (!user) return;
  
  const key = `paymentCards_${user.id}`;
  const saved = localStorage.getItem(key);
  paymentCards = saved ? JSON.parse(saved) : [];
  
  renderPaymentCards();
}

function savePaymentCards() {
  const user = getCurrentUser();
  if (!user) return;
  
  const key = `paymentCards_${user.id}`;
  localStorage.setItem(key, JSON.stringify(paymentCards));
}

function renderPaymentCards() {
  const container = document.getElementById('paymentCards');
  
  if (paymentCards.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Aucune carte enregistrée</p>
        <p class="text-secondary">Ajoutez une carte pour faciliter vos paiements</p>
      </div>
    `;
    return;
  }

  container.innerHTML = paymentCards.map((card, index) => `
    <div class="payment-card">
      <div class="card-icon">💳</div>
      <div class="card-info">
        <h4>•••• •••• •••• ${card.last4}</h4>
        <p class="text-secondary">Expire ${card.expiry}</p>
        <p class="text-tertiary">${card.name}</p>
      </div>
      <button class="btn-icon-delete" onclick="deleteCard(${index})" title="Supprimer">
        🗑️
      </button>
    </div>
  `).join('');
}

function addCard() {
  const number = document.getElementById('cardNumber').value.replace(/\s/g, '');
  const expiry = document.getElementById('cardExpiry').value;
  const cvv = document.getElementById('cardCVV').value;
  const name = document.getElementById('cardName').value.toUpperCase();

  if (!number || !expiry || !cvv || !name) {
    showNotification('Veuillez remplir tous les champs', 'error');
    return;
  }

  if (number.length !== 16) {
    showNotification('Numéro de carte invalide', 'error');
    return;
  }

  const card = {
    last4: number.slice(-4),
    expiry: expiry,
    name: name
  };

  paymentCards.push(card);
  savePaymentCards();
  
  renderPaymentCards();
  closeModal('modalAddCard');
  
  // Reset form
  document.getElementById('cardNumber').value = '';
  document.getElementById('cardExpiry').value = '';
  document.getElementById('cardCVV').value = '';
  document.getElementById('cardName').value = '';
  
  showNotification('Carte ajoutée avec succès', 'success');
}

function deleteCard(index) {
  if (!confirm('Supprimer cette carte ?')) return;
  
  paymentCards.splice(index, 1);
  savePaymentCards();
  renderPaymentCards();
  showNotification('Carte supprimée', 'success');
}

// ==========================================
// TAB LIVRAISON - ADRESSES
// ==========================================

function loadDeliveryAddresses() {
  const user = getCurrentUser();
  if (!user) return;
  
  const key = `deliveryAddresses_${user.id}`;
  const saved = localStorage.getItem(key);
  deliveryAddresses = saved ? JSON.parse(saved) : [];
  
  renderDeliveryAddresses();
}

function saveDeliveryAddresses() {
  const user = getCurrentUser();
  if (!user) return;
  
  const key = `deliveryAddresses_${user.id}`;
  localStorage.setItem(key, JSON.stringify(deliveryAddresses));
}

function renderDeliveryAddresses() {
  const container = document.getElementById('deliveryAddresses');
  
  if (deliveryAddresses.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Aucune adresse enregistrée</p>
        <p class="text-secondary">Ajoutez une adresse pour faciliter vos livraisons</p>
      </div>
    `;
    return;
  }

  container.innerHTML = deliveryAddresses.map((address, index) => `
    <div class="delivery-address ${address.isDefault ? 'default' : ''}">
      <div class="address-icon">📍</div>
      <div class="address-info">
        <h4>
          ${address.name}
          ${address.isDefault ? '<span class="badge-default">Par défaut</span>' : ''}
        </h4>
        <p>${address.street}</p>
        <p>${address.zip} ${address.city}, ${address.country}</p>
      </div>
      <div class="address-actions">
        ${!address.isDefault ? `<button class="btn-small" onclick="setDefaultAddress(${index})">Définir par défaut</button>` : ''}
        <button class="btn-icon-delete" onclick="deleteAddress(${index})" title="Supprimer">
          🗑️
        </button>
      </div>
    </div>
  `).join('');
}

function addAddress() {
  const name = document.getElementById('addressName').value;
  const street = document.getElementById('addressStreet').value;
  const zip = document.getElementById('addressZip').value;
  const city = document.getElementById('addressCity').value;
  const country = document.getElementById('addressCountry').value;
  const isDefault = document.getElementById('addressDefault').checked;

  if (!name || !street || !zip || !city || !country) {
    showNotification('Veuillez remplir tous les champs', 'error');
    return;
  }

  // Si c'est la nouvelle adresse par défaut, retirer l'ancien
  if (isDefault) {
    deliveryAddresses.forEach(addr => addr.isDefault = false);
  }

  const address = {
    name,
    street,
    zip,
    city,
    country,
    isDefault: isDefault || deliveryAddresses.length === 0
  };

  deliveryAddresses.push(address);
  saveDeliveryAddresses();
  
  renderDeliveryAddresses();
  closeModal('modalAddAddress');
  
  // Reset form
  document.getElementById('addressName').value = '';
  document.getElementById('addressStreet').value = '';
  document.getElementById('addressZip').value = '';
  document.getElementById('addressCity').value = '';
  document.getElementById('addressCountry').value = 'France';
  document.getElementById('addressDefault').checked = false;
  
  showNotification('Adresse ajoutée avec succès', 'success');
}

function deleteAddress(index) {
  if (!confirm('Supprimer cette adresse ?')) return;
  
  deliveryAddresses.splice(index, 1);
  
  // Si on supprime l'adresse par défaut et qu'il reste des adresses, définir la première comme par défaut
  if (deliveryAddresses.length > 0 && !deliveryAddresses.some(a => a.isDefault)) {
    deliveryAddresses[0].isDefault = true;
  }
  
  saveDeliveryAddresses();
  renderDeliveryAddresses();
  showNotification('Adresse supprimée', 'success');
}

function setDefaultAddress(index) {
  deliveryAddresses.forEach((addr, i) => {
    addr.isDefault = i === index;
  });
  
  saveDeliveryAddresses();
  renderDeliveryAddresses();
  showNotification('Adresse par défaut mise à jour', 'success');
}

function saveDeliverySettings() {
  showNotification('Préférences de livraison sauvegardées', 'success');
}

// ==========================================
// EVENT LISTENERS
// ==========================================

function setupEventListeners() {
  // Profil
  document.getElementById('btnSaveProfile').addEventListener('click', saveProfile);
  
  // Apparence
  document.getElementById('btnSaveAppearance').addEventListener('click', () => {
    showNotification('Paramètres d\'apparence sauvegardés', 'success');
  });
  
  // Paiement - CORRECTION ICI
  document.getElementById('btnAddCard').addEventListener('click', () => {
    openModal('modalAddCard');
  });
  
  document.getElementById('btnSaveCard').addEventListener('click', addCard);
  
  // Livraison - CORRECTION ICI
  document.getElementById('btnAddAddress').addEventListener('click', () => {
    openModal('modalAddAddress');
  });
  
  document.getElementById('btnSaveAddress').addEventListener('click', addAddress);
  
  document.getElementById('btnSaveDelivery').addEventListener('click', saveDeliverySettings);
  
  // Formatage auto numéro carte
  const cardNumberInput = document.getElementById('cardNumber');
  if (cardNumberInput) {
    cardNumberInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\s/g, '');
      value = value.replace(/(.{4})/g, '$1 ').trim();
      e.target.value = value;
    });
  }
  
  // Formatage auto date expiration
  const cardExpiryInput = document.getElementById('cardExpiry');
  if (cardExpiryInput) {
    cardExpiryInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4);
      }
      e.target.value = value;
    });
  }
}

// ==========================================
// MODALS
// ==========================================

function openModal(modalId) {
  document.getElementById(modalId).classList.add('show');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('show');
}

// Fermer modal en cliquant en dehors
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('show');
  }
});