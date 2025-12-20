// ==========================================
// PAGE PROFILE - Logique profil vendeur
// ==========================================

let myArticles = [];
let articleToDelete = null;

// ==========================================
// INITIALISATION
// ==========================================

// Fichier : encheres-api/public/js/profile.js
// Remplace UNIQUEMENT la section DOMContentLoaded

document.addEventListener('DOMContentLoaded', async () => {
  // CORRECTION : Charger le wallet en premier
  loadWalletAmount();
  
  loadUserInfo();
  await loadMyArticles();
  updateStats();
  setupEventListeners();
});

// ==========================================
// CHARGER INFOS UTILISATEUR
// ==========================================

function loadUserInfo() {
  const user = getCurrentUser();

  if (!user) {
    window.location.href = '/index.html';
    return;
  }

  // Afficher les infos
  document.getElementById('userName').textContent = user.username;
  document.getElementById('userEmail').textContent = user.email;

  // Avatar avec initiales
  const initials = user.username.substring(0, 2).toUpperCase();
  document.getElementById('avatarInitials').textContent = initials;

  // Date d'inscription (simulée)
  const memberSince = new Date().getFullYear();
  document.getElementById('memberSince').textContent = memberSince;

  // Wallet
  const walletKey = `wallet_${user.id}`;
  const walletAmount = parseFloat(localStorage.getItem(walletKey)) || 0.00;
  document.getElementById('walletAmount').textContent = formatPrice(walletAmount);
}

// ==========================================
// CHARGER MES ARTICLES (Modifié pour les images)
// ==========================================

async function loadMyArticles() {
  const grid = document.getElementById('myArticlesGrid');
  
  try {
    const data = await getMyArticles(); // Appel API vers /my (maintenant résolu)
    myArticles = data.articles;
    
    if (myArticles.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <p>Vous n'avez pas encore d'articles en vente</p>
          <button class="btn-primary" onclick="window.location.href='/home.html'">
            Créer votre premier article
          </button>
        </div>
      `;
      return;
    }
    
    // --- NOUVELLE LOGIQUE D'IMAGE ---
    for (let article of myArticles) {
      try {
        // Appelle la route GET /images/article/:id (maintenant publique)
        const imagesData = await getArticleImages(article.id); 
        if (imagesData.images && imagesData.images.length > 0) {
          article.image = imagesData.images[0].url;
        } else {
          // Utilise la fonction de placeholder si aucune image n'est trouvée
          article.image = getPlaceholderImage(article.title); 
        }
      } catch (error) {
        // En cas d'erreur API, utilise le placeholder pour ne pas bloquer
        article.image = getPlaceholderImage(article.title);
      }
    }
    // -------------------------------
    
    grid.innerHTML = myArticles.map(article => createMyArticleCard(article)).join('');
    
  } catch (error) {
    grid.innerHTML = '<p class="error-state">Erreur de chargement de vos articles</p>';
    showNotification('Erreur de chargement: ' + error.message, 'error');
  }
}


// ==========================================
// CRÉER CARD ARTICLE (Version vendeur) 
// ==========================================

function createMyArticleCard(article) {
  const imageUrl = article.image || getPlaceholderImage(article.title); 

  return `
    <div class="article-card">
      <div class="article-image">
            <img src="${imageUrl}" alt="${article.title}">
        <div class="article-actions-overlay">
          <button class="btn-icon btn-edit" onclick="editArticle(${article.id})" title="Modifier">
            ✏️
          </button>
          <button class="btn-icon btn-delete" onclick="confirmDeleteArticle(${article.id})" title="Supprimer">
            🗑️
          </button>
        </div>
      </div>
      
      <div class="article-content">
        <h3 class="article-title">${article.title}</h3>
        <p class="article-description">${truncateText(article.description, 80)}</p>
        
        <div class="article-footer">
          <div class="article-info">
            <span class="article-price">${formatPrice(article.prix_depart)}</span>
            <span class="article-date">Créé le ${formatDate(article.created_at)}</span>
          </div>
          
          <div class="article-stats">
            <span title="Vues">👁️ 0</span>
            <span title="Favoris">❤️ 0</span>
          </div>
        </div>
      </div>
    </div>
  `;
}
// public/js/profile.js - Dans la fonction createMyArticleCard


function truncateText(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}


// ==========================================
// STATISTIQUES
// ==========================================

function updateStats() {
  // Nombre d'articles
  document.getElementById('statArticles').textContent = myArticles.length;
  
  // Revenus (simulé)
  const totalRevenue = myArticles.reduce((sum, article) => sum + article.prix_depart, 0);
  document.getElementById('statRevenue').textContent = formatPrice(totalRevenue);
  
  // Note moyenne (simulée)
  document.getElementById('statRating').textContent = '4.7';
  
  // Vues totales (simulé)
  const totalViews = myArticles.length * Math.floor(Math.random() * 50);
  document.getElementById('statViews').textContent = totalViews;
}

// ==========================================
// ACTIONS ARTICLES
// ==========================================

function editArticle(articleId) {
  showNotification('Fonctionnalité de modification en cours de développement', 'info');
  // TODO: Ouvrir modal d'édition
}

function confirmDeleteArticle(articleId) {
  articleToDelete = articleId;
  openModal('modalDeleteArticle');
}

async function deleteArticleConfirmed() {
  if (!articleToDelete) return;

  const btn = document.getElementById('btnConfirmDelete');
  btn.disabled = true;
  btn.textContent = 'Suppression...';

  try {
    await deleteArticle(articleToDelete);
    
    showNotification('Article supprimé avec succès', 'success');
    closeModal('modalDeleteArticle');
    
    // Recharger les articles
    await loadMyArticles();
    updateStats();
    
    articleToDelete = null;
    
  } catch (error) {
    showNotification('Erreur lors de la suppression: ' + error.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Supprimer';
  }
}

// ==========================================
// EVENT LISTENERS
// ==========================================

function setupEventListeners() {
  document.getElementById('btnConfirmDelete').addEventListener('click', deleteArticleConfirmed);
}

// ==========================================
// MODALS
// ==========================================

function openModal(modalId) {
  document.getElementById(modalId).classList.add('show');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('show');
  if (modalId === 'modalDeleteArticle') {
    articleToDelete = null;
  }
}

// Fermer modal en cliquant en dehors
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('show');
  }
});



