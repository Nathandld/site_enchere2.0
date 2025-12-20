// ==========================================
// PAGE ARTICLE DETAIL - Logique COMPLÈTE
// ==========================================

let currentArticle = null;
let articleImages = [];
let bidsHistory = [];

// ==========================================
// INITIALISATION
// ==========================================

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

  // Chargement de la page
  await loadArticle(articleId);
  await loadArticleImages(articleId);
  await loadBidsHistory(articleId);  // CORRECTION : await ajouté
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
    
    incrementViews();
    
  } catch (error) {
    const loader = document.getElementById('articleLoader');
    loader.innerHTML = '';
    
    const errorText = document.createElement('p');
    errorText.className = 'error-state';
    errorText.textContent = 'Erreur de chargement de l\'article';
    
    const backBtn = document.createElement('button');
    backBtn.className = 'btn-primary';
    backBtn.textContent = 'Retour à l\'accueil';
    backBtn.onclick = () => window.location.href = '/home.html';
    
    loader.appendChild(errorText);
    loader.appendChild(backBtn);
  }
}

// ==========================================
// AFFICHER L'ARTICLE
// ==========================================

function renderArticle(article) {
  // Titre et catégorie
  document.getElementById('articleTitle').textContent = article.title;
  document.getElementById('articleCategory').textContent = getCategoryLabel(article.category);
  
  // Prix (utiliser prix_actuel si mode enchère activé)
  const currentPrice = article.auction_mode ? article.prix_actuel : article.prix_depart;
  document.getElementById('articlePrice').textContent = formatPrice(currentPrice);
  document.getElementById('startingPrice').textContent = formatPrice(article.prix_depart);
  
  // Description
  document.getElementById('articleDescription').textContent = article.description;
  
  // Date de publication
  document.getElementById('publishedDate').textContent = formatDate(article.created_at);
  
  // Vendeur
  const currentUser = getCurrentUser();
  const isOwner = currentUser && article.user_id === currentUser.id;
  
  if (isOwner) {
    renderOwnerActions(article);
  } else {
    // Mode enchère : afficher toujours la zone d'enchère
    renderAuctionZone(currentPrice);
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
// RENDU CONDITIONNEL DES ZONES D'ACTION
// ==========================================

function renderOwnerActions(article) {
  const actionsSection = document.querySelector('.article-actions-section');
  actionsSection.innerHTML = '';
  
  const ownerDiv = document.createElement('div');
  ownerDiv.className = 'owner-actions';
  
  const infoText = document.createElement('p');
  infoText.className = 'info-text';
  infoText.innerHTML = '<strong>C\'est votre article</strong><br>Vous ne pouvez pas enchérir sur vos propres articles.';
  
  const actionButtons = document.createElement('div');
  actionButtons.className = 'action-buttons';
  
  const editBtn = document.createElement('button');
  editBtn.className = 'btn-secondary';
  editBtn.textContent = '✏️ Modifier';
  editBtn.onclick = () => editArticle(article.id);
  
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn-danger';
  deleteBtn.textContent = '🗑️ Supprimer';
  deleteBtn.onclick = () => deleteArticleFromDetail(article.id);
  
  actionButtons.appendChild(editBtn);
  actionButtons.appendChild(deleteBtn);
  
  ownerDiv.appendChild(infoText);
  ownerDiv.appendChild(actionButtons);
  actionsSection.appendChild(ownerDiv);
}

function renderAuctionZone(currentPrice) {
  const actionsSection = document.querySelector('.article-actions-section');
  actionsSection.innerHTML = '';
  
  // Input group pour enchère
  const bidInputGroup = document.createElement('div');
  bidInputGroup.className = 'bid-input-group';
  
  const bidInput = document.createElement('input');
  bidInput.type = 'number';
  bidInput.id = 'bidAmount';
  bidInput.placeholder = 'Votre enchère';
  bidInput.step = '0.01';
  bidInput.min = currentPrice + 0.01;
  
  const bidBtn = document.createElement('button');
  bidBtn.className = 'btn-primary btn-bid';
  bidBtn.id = 'btnPlaceBid';
  bidBtn.textContent = 'Placer une enchère';
  
  bidInputGroup.appendChild(bidInput);
  bidInputGroup.appendChild(bidBtn);
  
  // Action buttons
  const actionButtons = document.createElement('div');
  actionButtons.className = 'action-buttons';
  
  const favoriteBtn = document.createElement('button');
  favoriteBtn.className = 'btn-secondary btn-icon-text';
  favoriteBtn.id = 'btnAddFavorite';
  favoriteBtn.textContent = '❤️ Ajouter aux favoris';
  
  actionButtons.appendChild(favoriteBtn);
  
  actionsSection.appendChild(bidInputGroup);
  actionsSection.appendChild(actionButtons);
}

function renderNoAuctionZone() {
  // Fonction conservée pour compatibilité mais n'est plus utilisée
  // Vous pouvez la supprimer si vous le souhaitez
}

// ==========================================
// HELPER : Libellé de catégorie
// ==========================================

function getCategoryLabel(category) {
  const labels = {
    'electronique': '📱 Électronique',
    'mode': '👕 Mode',
    'maison': '🏠 Maison',
    'sport': '⚽ Sport',
    'autre': '📦 Autre'
  };
  return labels[category] || '📦 Autre';
}

// ==========================================
// CHARGER LES IMAGES
// ==========================================

async function loadArticleImages(articleId) {
  try {
    const data = await getArticleImages(articleId);
    articleImages = data.images;
    
    const mainImageElement = document.getElementById('mainImage');
    const thumbnailContainer = document.getElementById('thumbnailImages');
    
    if (articleImages.length > 0) {
      mainImageElement.src = articleImages[0].url;
      
      // Miniatures
      thumbnailContainer.innerHTML = '';
      articleImages.forEach((img, index) => {
        const thumb = document.createElement('img');
        thumb.src = img.url;
        thumb.alt = `Image ${index + 1}`;
        thumb.className = 'thumbnail' + (index === 0 ? ' active' : '');
        thumb.onclick = () => changeMainImage(img.url, index);
        thumbnailContainer.appendChild(thumb);
      });
    } else {
      if (currentArticle && currentArticle.title) {
        mainImageElement.src = getPlaceholderImage(currentArticle.title);
      } else {
        mainImageElement.src = getPlaceholderImage('');
      }
      thumbnailContainer.innerHTML = '';
    }
    
  } catch (error) {
    console.log('Erreur de chargement des images. Affichage du placeholder.');
    if (currentArticle && currentArticle.title) {
      document.getElementById('mainImage').src = getPlaceholderImage(currentArticle.title);
    }
  }
}

function changeMainImage(url, index) {
  document.getElementById('mainImage').src = url;
  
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
  
  const currentPrice = currentArticle.prix_actuel || currentArticle.prix_depart;
  if (bidAmount <= currentPrice) {
    showNotification(`Votre enchère doit être supérieure à ${formatPrice(currentPrice)}`, 'error');
    return;
  }
  
  loadWalletAmount();

  if (bidAmount > walletAmount) {
    showNotification('Solde insuffisant. Ajoutez des fonds à votre porte-monnaie.', 'error');
    return;
  }
  
  document.getElementById('confirmBidAmount').textContent = formatPrice(bidAmount);
  document.getElementById('currentBalance').textContent = formatPrice(walletAmount);
  openModal('modalConfirmBid');
}

async function confirmBid() {
  const bidAmount = parseFloat(document.getElementById('bidAmount').value);
  const btn = document.getElementById('btnConfirmBid');
  
  btn.disabled = true;
  btn.textContent = 'Placement...';
  
  try {
    const response = await fetch('http://localhost:3000/api/bids', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      },
      body: JSON.stringify({
        articleId: currentArticle.id,
        amount: bidAmount
      })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Erreur lors du placement de l\'enchère');
    }
    
    currentArticle.prix_actuel = bidAmount;
    document.getElementById('articlePrice').textContent = formatPrice(bidAmount);
    
    await loadBidsHistory(currentArticle.id);
    
    closeModal('modalConfirmBid');
    document.getElementById('bidAmount').value = '';
    
    showNotification('Enchère placée avec succès ! 🎉', 'success');
    
  } catch (error) {
    showNotification(error.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirmer l\'enchère';
  }
}

// ==========================================
// HISTORIQUE DES ENCHÈRES
// ==========================================

async function loadBidsHistory(articleId) {
  try {
    const response = await fetch(`http://localhost:3000/api/bids/article/${articleId}`);
    const data = await response.json();
    
    if (response.ok) {
      bidsHistory = data.bids;
      renderBidsHistory();
    }
  } catch (error) {
    console.error('Erreur chargement enchères:', error);
  }
}

function renderBidsHistory() {
  const container = document.getElementById('bidsHistory');
  container.innerHTML = '';
  
  if (bidsHistory.length === 0) {
    const emptyState = document.createElement('p');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'Aucune enchère pour le moment. Soyez le premier !';
    container.appendChild(emptyState);
    return;
  }
  
  bidsHistory.forEach(bid => {
    const bidItem = document.createElement('div');
    bidItem.className = 'bid-item';
    
    const bidUser = document.createElement('div');
    bidUser.className = 'bid-user';
    
    const bidAvatar = document.createElement('div');
    bidAvatar.className = 'bid-avatar';
    bidAvatar.textContent = bid.user.substring(0, 2).toUpperCase();
    
    const bidInfo = document.createElement('div');
    
    const userName = document.createElement('strong');
    userName.textContent = bid.user;
    
    const bidTime = document.createElement('p');
    bidTime.className = 'text-secondary';
    bidTime.textContent = formatRelativeTime(bid.created_at);
    
    bidInfo.appendChild(userName);
    bidInfo.appendChild(bidTime);
    
    bidUser.appendChild(bidAvatar);
    bidUser.appendChild(bidInfo);
    
    const bidAmount = document.createElement('div');
    bidAmount.className = 'bid-amount';
    bidAmount.textContent = formatPrice(bid.amount);
    
    bidItem.appendChild(bidUser);
    bidItem.appendChild(bidAmount);
    
    container.appendChild(bidItem);
  });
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
    const similar = data.articles
      .filter(a => a.id !== currentArticle.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);
    
    if (similar.length === 0) {
      container.innerHTML = '<p class="empty-state">Aucun article similaire</p>';
      return;
    }
    
    container.innerHTML = '';
    similar.forEach(article => {
      const card = createArticleCard(article);
      container.appendChild(card);
    });
    
  } catch (error) {
    container.innerHTML = '<p class="error-state">Erreur de chargement</p>';
  }
}

function createArticleCard(article) {
  const imageUrl = article.image || getPlaceholderImage(article.title);
  
  const card = document.createElement('div');
  card.className = 'article-card';
  card.onclick = () => window.location.href = `/article-detail.html?id=${article.id}`;
  
  const imageDiv = document.createElement('div');
  imageDiv.className = 'article-image';
  
  const img = document.createElement('img');
  img.src = imageUrl;
  img.alt = article.title;
  
  imageDiv.appendChild(img);
  card.appendChild(imageDiv);
  
  return card;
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
  document.getElementById('btnAddFavorite').textContent = '❤️ Retiré des favoris';
}

function incrementViews() {
  const currentViews = parseInt(document.getElementById('viewsCount').textContent);
  document.getElementById('viewsCount').textContent = currentViews + 1;
}

// ==========================================
// WALLET
// ==========================================

function updateWalletDisplay() {
  loadWalletAmount();
  
  const walletAmountElem = document.getElementById('walletAmount');
  const walletBalanceElem = document.getElementById('walletBalance');
  
  if (walletAmountElem) walletAmountElem.textContent = formatPrice(walletAmount);
  if (walletBalanceElem) walletBalanceElem.textContent = formatPrice(walletAmount);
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

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('show');
  }
});