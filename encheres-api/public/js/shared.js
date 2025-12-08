// ==========================================
// FONCTIONS PARTAGÉES - API & Authentification
// ==========================================

const API_URL = 'http://localhost:3000/api';

// ==========================================
// AUTHENTIFICATION
// ==========================================

function getAuthToken() {
  return localStorage.getItem('authToken');
}

function getCurrentUser() {
  const user = localStorage.getItem('currentUser');
  return user ? JSON.parse(user) : null;
}

function isAuthenticated() {
  return !!getAuthToken();
}

function redirectToLogin() {
  window.location.href = '/index.html';
}

// Vérifier l'auth au chargement de chaque page (SAUF sur index.html)

function checkAuth() {
  const path = window.location.pathname;
  
  // Liste des pages accessibles sans être connecté
  const publicPages = ['/index.html', '/home.html', '/article-detail.html', '/', ''];
  
  // Si l'utilisateur n'est pas connecté
  if (!isAuthenticated()) {
    // Si la page actuelle N'EST PAS publique (ex: /profile.html, /settings.html)
    if (!publicPages.includes(path)) {
      // On redirige vers le login
      // L'utilisateur voulait aller sur une page privée (Profil), donc on l'envoie se connecter
      window.location.href = '/index.html?redirect=' + encodeURIComponent(path);
    }
  }
}

// Ne vérifier l'auth que si on n'est PAS sur la page de login
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', checkAuth);
} else {
  checkAuth();
}

// ==========================================
// APPELS API
// ==========================================
async function apiCall(endpoint, options = {}) {
  const token = getAuthToken();
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    }
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    
    // On essaie de lire le JSON, même en cas d'erreur
    let data;
    try {
        data = await response.json();
    } catch (err) {
        data = { error: "Erreur inattendue du serveur" };
    }

    if (!response.ok) {
      // --- C'est ICI que la magie opère ---
      // Gestion centralisée des codes d'erreur HTTP
      switch (response.status) {
        case 404:
          showNotification('🔍 Ressource introuvable (404)', 'error');
          break;
        case 500:
          showNotification('🔥 Erreur interne du serveur (500)', 'error');
          break;
        case 403:
          showNotification('⛔ Accès interdit (403)', 'error');
          break;
        case 401:
          // Le 401 est géré plus bas pour la déconnexion, 
          // mais on peut afficher un petit message avant
          showNotification('Session expirée', 'warning');
          break;
        default:
          showNotification(data.error || 'Erreur inconnue', 'error');
      }
      // -------------------------------------

      throw new Error(data.error || `Erreur API ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('Erreur API:', error);
    
    // Gestion de la déconnexion (inchangée)
    if (error.message.includes('Token') || error.message.includes('Accès refusé') || error.message.includes('401')) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');
      setTimeout(redirectToLogin, 1500); // Petit délai pour voir la notif
    }
    
    // Si c'est une erreur réseau (serveur éteint), on l'affiche aussi
    if (error.message.includes('Failed to fetch')) {
        showNotification('⚠️ Impossible de contacter le serveur', 'error');
    }
    
    throw error;
  }
}

// ==========================================
// API ARTICLES
// ==========================================

async function getAllArticles() {
  return await apiCall('/articles');
}

async function getMyArticles() {
  return await apiCall('/articles/my');
}

async function getArticleById(id) {
  return await apiCall(`/articles/${id}`);
}

async function createArticle(data) {
  return await apiCall('/articles', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

async function deleteArticle(id) {
  return await apiCall(`/articles/${id}`, {
    method: 'DELETE'
  });
}

// ==========================================
// API IMAGES
// ==========================================

async function uploadImage(articleId, file) {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(`${API_URL}/images/article/${articleId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Erreur upload image');
  }
  
  return data;
}

async function getArticleImages(articleId) {
  return await apiCall(`/images/article/${articleId}`);
}

// ==========================================
// UTILITAIRES UI
// ==========================================

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function formatPrice(price) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(price);
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(dateString));
}

// ==========================================
// THÈME
// ==========================================

function toggleTheme() {
  const html = document.documentElement;
  const currentTheme = html.getAttribute('data-theme') || 'light';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  html.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  
  console.log('Thème changé vers:', newTheme);
  return newTheme;
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  console.log('Thème initialisé:', savedTheme);
}

// Initialiser le thème au chargement
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
});