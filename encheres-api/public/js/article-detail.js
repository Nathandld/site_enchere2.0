// ==========================================
// PAGE ARTICLE DETAIL - Logique
// ==========================================

let currentArticle = null;
let articleImages = [];
let bidsHistory = [];

// ==========================================
// INITIALISATION
// ==========================================

// Fichier : encheres-api/public/js/article-detail.js
// Remplace UNIQUEMENT la section DOMContentLoaded

document.addEventListener('DOMContentLoaded', async () => {
  const articleId = getArticleIdFromUrl();
  
  if (!articleId) {
    showNotification('Article introuvable', 'error');
    setTimeout(() => window.location.href = '/home.html', 2000);
    return;
  }

  // CORRECTION : Charger le wallet TOUJOURS en premier
  loadWalletAmount();
  updateWalletDisplay();

  // 2. Chargement de la page
  await loadArticle(articleId);
  await loadArticleImages(articleId);
  loadBidsHistory(articleId); 
  loadSimilarArticles();
  setupEventListeners();
});

// ==========================================
// RÉCUPÉRER L'ID DEPUIS L'URL
// ==========================================

function getArticleIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

// ==========================================
// CHARGER L'ARTICLE
// ==========================================

async function loadArticle(articleId) {
  try {
    const data = await getArticleById(articleId);
    currentArticle = data.article;
    
    renderArticle(currentArticle);
    
    document.getElementById('articleLoader').style.display = 'none';
    document.getElementById('articleContent').style.display = 'block';
    
    // Incrémenter les vues (simulé)
    incrementViews();
    
  } catch (error) {
    document.getElementById('articleLoader').innerHTML = `
      <p class="error-state">Erreur de chargement de l'article</p>
      <button class="btn-primary" onclick="window.location.href='/home.html'">
        Retour à l'accueil
      </button>
    `;
  }
}

// ==========================================
// AFFICHER L'ARTICLE
// ==========================================

function renderArticle(article) {
  // Titre et catégorie
  document.getElementById('articleTitle').textContent = article.title;
  document.getElementById('articleCategory').textContent = 'Électronique';
  
  // Prix
  document.getElementById('articlePrice').textContent = formatPrice(article.prix_depart);
  document.getElementById('startingPrice').textContent = formatPrice(article.prix_depart);
  
  // Description
  document.getElementById('articleDescription').textContent = article.description;
  
  // Date de publication
  document.getElementById('publishedDate').textContent = formatDate(article.created_at);
  
  // Vendeur
  const currentUser = getCurrentUser();
  const isOwner = article.user_id === currentUser?.id;
  
  if (isOwner) {
    // Si c'est notre article, afficher des actions différentes
    document.querySelector('.article-actions-section').innerHTML = `
      <div class="owner-actions">
        <p class="info-text">
          <strong>C'est votre article</strong><br>
          Vous ne pouvez pas enchérir sur vos propres articles.
        </p>
        <div class="action-buttons">
          <button class="btn-secondary" onclick="editArticle(${article.id})">
            ✏️ Modifier
          </button>
          <button class="btn-danger" onclick="deleteArticleFromDetail(${article.id})">
            🗑️ Supprimer
          </button>
        </div>
      </div>
    `;
  }
  
  document.getElementById('sellerName').textContent = article.author || 'Anonyme';
  
  const sellerInitials = (article.author || 'A').substring(0, 2).toUpperCase();
  document.getElementById('sellerAvatar').textContent = sellerInitials;
  
  // Stats simulées
  document.getElementById('viewsCount').textContent = Math.floor(Math.random() * 100);
  document.getElementById('favoritesCount').textContent = Math.floor(Math.random() * 20);
  
  // Temps restant (simulé - 7 jours)
  document.getElementById('timeRemaining').textContent = '7 jours restants';
}

// ==========================================
// CHARGER LES IMAGES
// ==========================================

// Assurez-vous que getPlaceholderImage est accessible dans ce fichier.

async function loadArticleImages(articleId) {
  try {
    const data = await getArticleImages(articleId);
    articleImages = data.images;
    
    const mainImageElement = document.getElementById('mainImage');
    
    if (articleImages.length > 0) {
      // CAS 1 : Une ou plusieurs images sont disponibles
      mainImageElement.src = articleImages[0].url; 
      
      // (Logiciel des miniatures ici...)
    } else {
  // CAS 2 : AUCUNE image n'est disponible (Utiliser le placeholder)
  if (currentArticle && currentArticle.title) {
    mainImageElement.src = getPlaceholderImage(currentArticle.title);
  } else {
    // Placeholder de secours (au cas où currentArticle serait mal chargé)
    mainImageElement.src = getPlaceholderImage(''); 
  }
}
    
  } catch (error) {
    console.log('Erreur de chargement des images. Affichage du placeholder.');
    
    // CAS 3 : Erreur de connexion à la base de données (Utiliser le placeholder)
    if (currentArticle && currentArticle.title) {
      document.getElementById('mainImage').src = getPlaceholderImage(currentArticle.title);
    }
  }
}

function changeMainImage(url, index) {
  document.getElementById('mainImage').src = url;
  
  // Mettre à jour les miniatures actives
  document.querySelectorAll('.thumbnail').forEach((thumb, i) => {
    thumb.classList.toggle('active', i === index);
  });
}

// ==========================================
// PLACER UNE ENCHÈRE
// ==========================================

function placeBid() {
  const bidAmount = parseFloat(document.getElementById('bidAmount').value);
  
  if (!bidAmount || bidAmount <= 0) {
    showNotification('Veuillez entrer un montant valide', 'error');
    return;
  }
  
  if (bidAmount <= currentArticle.prix_depart) {
    showNotification('Votre enchère doit être supérieure au prix actuel', 'error');
    return;
  }
  
  // On recharge le wallet par sécurité pour être sûr d'avoir la dernière valeur
  loadWalletAmount();

  if (bidAmount > walletAmount) { // Utilise la variable globale de utils.js
    showNotification('Solde insuffisant. Ajoutez des fonds à votre porte-monnaie.', 'error');
    return;
  }
  
  // Afficher modal de confirmation
  document.getElementById('confirmBidAmount').textContent = formatPrice(bidAmount);
  document.getElementById('currentBalance').textContent = formatPrice(walletAmount);
  openModal('modalConfirmBid');
}

function confirmBid() {
  const bidAmount = parseFloat(document.getElementById('bidAmount').value);
  
  // ICI C'ÉTAIT LE BUG : On utilise la variable globale chargée correctement
  // Pas de lecture manuelle erronée avec valeur par défaut 50.00
  
  // Créer l'enchère (simulation visuelle)
  const user = getCurrentUser();
  const bid = {
    amount: bidAmount,
    user: user ? user.username : 'Moi',
    timestamp: new Date().toISOString()
  };
  
  bidsHistory.unshift(bid);
  
  // Mettre à jour le prix
  currentArticle.prix_depart = bidAmount;
  document.getElementById('articlePrice').textContent = formatPrice(bidAmount);
  
  // Optionnel : Déduire l'argent (si c'est un achat immédiat ou pour bloquer les fonds)
  // walletAmount -= bidAmount;
  // saveWalletAmount();
  // updateWalletDisplay();
  
  renderBidsHistory();
  closeModal('modalConfirmBid');
  document.getElementById('bidAmount').value = '';
  
  showNotification('Enchère placée avec succès !', 'success');
}

// ==========================================
// HISTORIQUE DES ENCHÈRES
// ==========================================

function renderBidsHistory() {
  const container = document.getElementById('bidsHistory');
  
  if (bidsHistory.length === 0) {
    container.innerHTML = '<p class="empty-state">Aucune enchère pour le moment. Soyez le premier !</p>';
    return;
  }
  
  container.innerHTML = bidsHistory.map(bid => `
    <div class="bid-item">
      <div class="bid-user">
        <div class="bid-avatar">${bid.user.substring(0, 2).toUpperCase()}</div>
        <div>
          <strong>${bid.user}</strong>
          <p class="text-secondary">${formatRelativeTime(bid.timestamp)}</p>
        </div>
      </div>
      <div class="bid-amount">${formatPrice(bid.amount)}</div>
    </div>
  `).join('');
}

function formatRelativeTime(timestamp) {
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'À l\'instant';
  if (diffMins < 60) return `Il y a ${diffMins} min`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  
  const diffDays = Math.floor(diffHours / 24);
  return `Il y a ${diffDays}j`;
}

// ==========================================
// ARTICLES SIMILAIRES
// ==========================================

async function loadSimilarArticles() {
  const container = document.getElementById('similarArticles');
  
  try {
    const data = await getAllArticles();
    // Filtrer pour exclure l'article actuel et prendre 4 articles aléatoires
    const similar = data.articles
      .filter(a => a.id !== currentArticle.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);
    
    if (similar.length === 0) {
      container.innerHTML = '<p class="empty-state">Aucun article similaire</p>';
      return;
    }
    
    container.innerHTML = similar.map(article => createArticleCard(article)).join('');
    
  } catch (error) {
    container.innerHTML = '<p class="error-state">Erreur de chargement</p>';
  }
}

function createArticleCard(article) {
  const imageUrl = article.image || getPlaceholderImage(article.title);

  return `
    <div class="article-card" onclick="window.location.href='/article-detail.html?id=${article.id}'">
      <div class="article-image">
        <img src="${imageUrl}" alt="${article.title}">
      </div>
      </div>
  `;
}



// ==========================================
// ACTIONS
// ==========================================

function editArticle(articleId) {
  showNotification('Fonctionnalité de modification en cours de développement', 'info');
}

async function deleteArticleFromDetail(articleId) {
  if (!confirm('Voulez-vous vraiment supprimer cet article ?')) return;
  
  try {
    await deleteArticle(articleId);
    showNotification('Article supprimé avec succès', 'success');
    setTimeout(() => window.location.href = '/profile.html', 1000);
  } catch (error) {
    showNotification('Erreur lors de la suppression', 'error');
  }
}

function addToFavorites() {
  showNotification('Ajouté aux favoris', 'success');
  document.getElementById('btnAddFavorite').innerHTML = '❤️ Retiré des favoris';
}

function incrementViews() {
  // Simuler l'incrémentation des vues
  const currentViews = parseInt(document.getElementById('viewsCount').textContent);
  document.getElementById('viewsCount').textContent = currentViews + 1;
}

// ==========================================
// WALLET
// ==========================================

function updateWalletDisplay() {
  const user = getCurrentUser();
  if (!user) return;
  
  const walletKey = `wallet_${user.id}`;
  const walletAmount = parseFloat(localStorage.getItem(walletKey)) || 0.00;
  document.getElementById('walletAmount').textContent = formatPrice(walletAmount);
}

// ==========================================
// EVENT LISTENERS
// ==========================================

function setupEventListeners() {
  const btnBid = document.getElementById('btnPlaceBid');
  if (btnBid) {
    btnBid.addEventListener('click', placeBid);
  }
  
  const btnConfirm = document.getElementById('btnConfirmBid');
  if (btnConfirm) {
    btnConfirm.addEventListener('click', confirmBid);
  }
  
  const btnFavorite = document.getElementById('btnAddFavorite');
  if (btnFavorite) {
    btnFavorite.addEventListener('click', addToFavorites);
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