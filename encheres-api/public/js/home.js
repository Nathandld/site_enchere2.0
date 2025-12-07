// ==========================================
// PAGE HOME - Logique
// ==========================================

let articles = [];
let walletAmount = parseFloat(localStorage.getItem('walletAmount')) || 0.00;
let currentCategory = 'all'; // MODIFIÉ : 0€ par défaut

// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener('DOMContentLoaded', async () => {
  updateStats();
  updateWalletDisplay();
  await loadArticles();
  setupEventListeners();
});

// ==========================================
// CHARGEMENT DES ARTICLES
// ==========================================

/**
 * Récupère les statistiques agrégées (total articles, total images, etc.)
 */
async function updateStats() {
    // Si le token n'est pas chargé (ex: première visite après redémarrage)
    const token = localStorage.getItem('authToken');
    if (!token) {
        // Rediriger si la session n'est pas chargée (gestion par home.js)
        window.location.href = '/index.html';
        return;
    }

    try {
        // On appelle la fonction fetchAuthenticated pour gérer le token et l'expiration
        const response = await fetchAuthenticated('/stats/summary', {
            method: 'GET'
        });
        
        const data = await response.json();

        if (response.ok) {
            // Mise à jour de l'interface utilisateur avec les données du serveur
            document.getElementById('statArticles').textContent = data.stats.totalArticles;
            document.getElementById('statImages').textContent = data.stats.totalImages;
            // Si tu as un emplacement pour le nombre d'utilisateurs:
            // document.getElementById('statUsers').textContent = data.stats.totalUsers; 
        } else {
            showNotification(`❌ Erreur stats: ${data.error}`, 'error');
        }
    } catch (error) {
        // Le catch est déclenché par fetchAuthenticated si le refresh échoue
        showNotification(error.message, 'error'); 
    }
}

// ... (Ajouter ici les fonctions getAllArticles, displayArticles, etc., qui seront appelées par home.js)


async function loadArticles() {
  const grid = document.getElementById('articlesGrid');
  
  try {
    const data = await getAllArticles();
    articles = data.articles;
    
    if (articles.length === 0) {
      grid.innerHTML = '<p class="empty-state">Aucun article disponible pour le moment</p>';
      return;
    }
    
    // Charger les images pour chaque article
    for (let article of articles) {
      try {
        const imagesData = await getArticleImages(article.id);
        if (imagesData.images && imagesData.images.length > 0) {
          article.image = imagesData.images[0].url;
        } else {
          // Pas d'image uploadée, utiliser un placeholder basé sur la catégorie
          article.image = getPlaceholderImage(article.title);
        }
      } catch (error) {
        // Erreur de chargement, utiliser placeholder
        article.image = getPlaceholderImage(article.title);
      }
    }
    
    grid.innerHTML = articles.map(article => createArticleCard(article)).join('');
    document.getElementById('articleCount').textContent = `${articles.length} article(s) trouvé(s)`;
    
  } catch (error) {
    grid.innerHTML = '<p class="error-state">Erreur de chargement des articles</p>';
    showNotification('Erreur de chargement des articles', 'error');
  }
}

// ==========================================
// PLACEHOLDER IMAGES
// ==========================================

function getPlaceholderImage(title) {
  const lower = title.toLowerCase();
  
  // Images par catégorie
  if (lower.includes('iphone') || lower.includes('phone') || lower.includes('smartphone')) {
    return 'https://images.unsplash.com/photo-1592286927505-c0d0f7d4f6c0?w=400&h=400&fit=crop';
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
  
  // Image par défaut
  return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop';
}

// ==========================================
// CRÉATION CARD ARTICLE
// ==========================================

function createArticleCard(article) {
  const currentUser = getCurrentUser();
  const isOwner = article.user_id === currentUser?.id;
  
  return `
    <div class="article-card" data-id="${article.id}">
      <div class="article-image">
        <img src="${article.image || '/assets/placeholder.jpg'}" alt="${article.title}">
        ${isOwner ? '<span class="owner-badge">Votre article</span>' : ''}
      </div>
      
      <div class="article-content">
        <h3 class="article-title">${article.title}</h3>
        <p class="article-description">${truncateText(article.description, 80)}</p>
        
        <div class="article-footer">
          <div class="article-info">
            <span class="article-price">${formatPrice(article.prix_depart)}</span>
            <span class="article-author">Par ${article.author || 'Anonyme'}</span>
          </div>
          
          <button class="btn-view" onclick="viewArticle(${article.id})">
            Voir détails
          </button>
        </div>
      </div>
    </div>
  `;
}

function truncateText(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

// ==========================================
// ACTIONS ARTICLES
// ==========================================

function viewArticle(articleId) {
  window.location.href = `/article-detail.html?id=${articleId}`;
}

// ==========================================
// CRÉATION ARTICLE
// ==========================================

function setupEventListeners() {
  // Bouton créer article
  const btnCreate = document.getElementById('btnCreateArticle');
  if (btnCreate) {
    btnCreate.addEventListener('click', () => {
      console.log('Ouverture modal création article');
      openModal('modalCreateArticle');
    });
  }
  
  // Soumettre article
  const btnSubmit = document.getElementById('btnSubmitArticle');
  if (btnSubmit) {
    btnSubmit.addEventListener('click', submitArticle);
  }
  
  // Wallet
  const walletBadge = document.getElementById('walletBadge');
  if (walletBadge) {
    walletBadge.addEventListener('click', () => {
      console.log('Ouverture modal wallet');
      openModal('modalWallet');
    });
  }
  
  // Ajouter des fonds
  const btnAddFunds = document.getElementById('btnAddFunds');
  if (btnAddFunds) {
    btnAddFunds.addEventListener('click', addFunds);
  }
  
  // Recherche
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
  }
  
  // Filtre catégories
  const filterBtn = document.getElementById('filterBtn');
  const filterMenu = document.getElementById('filterMenu');
  
  if (filterBtn && filterMenu) {
    filterBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      filterMenu.classList.toggle('show');
    });
    
    // Options du filtre
    document.querySelectorAll('.filter-option').forEach(option => {
      option.addEventListener('click', (e) => {
        const category = e.target.getAttribute('data-category');
        filterByCategory(category);
        
        // Mettre à jour le label
        document.getElementById('filterLabel').textContent = e.target.textContent;
        
        // Fermer le menu
        filterMenu.classList.remove('show');
        
        // Mettre à jour l'option active
        document.querySelectorAll('.filter-option').forEach(opt => opt.classList.remove('active'));
        e.target.classList.add('active');
      });
    });
    
    // Fermer le menu en cliquant ailleurs
    document.addEventListener('click', (e) => {
      if (!filterMenu.contains(e.target) && e.target !== filterBtn) {
        filterMenu.classList.remove('show');
      }
    });
  }
}

async function submitArticle() {
  const title = document.getElementById('articleTitle').value.trim();
  const description = document.getElementById('articleDescription').value.trim();
  const price = parseFloat(document.getElementById('articlePrice').value);
  const imageFile = document.getElementById('articleImage').files[0];
  
  if (!title || !description || !price) {
    showNotification('Veuillez remplir tous les champs', 'error');
    return;
  }
  
  const btn = document.getElementById('btnSubmitArticle');
  btn.disabled = true;
  btn.textContent = 'Publication...';
  
  try {
    // Créer l'article
    const articleData = await createArticle({
      title,
      description,
      prix_depart: price
    });
    
    // Upload image si présente
    if (imageFile) {
      await uploadImage(articleData.article.id, imageFile);
    }
    
    showNotification('Article créé avec succès !', 'success');
    closeModal('modalCreateArticle');
    
    // Reset form
    document.getElementById('articleTitle').value = '';
    document.getElementById('articleDescription').value = '';
    document.getElementById('articlePrice').value = '';
    document.getElementById('articleImage').value = '';
    
    // Recharger les articles
    await loadArticles();
    
  } catch (error) {
    showNotification('Erreur lors de la création: ' + error.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Publier l\'article';
  }
}

// ==========================================
// WALLET
// ==========================================

function loadWalletAmount() {
  const user = getCurrentUser();
  if (user) {
    const key = `wallet_${user.id}`;
    walletAmount = parseFloat(localStorage.getItem(key)) || 0.00;
  }
}

function saveWalletAmount() {
  const user = getCurrentUser();
  if (user) {
    const key = `wallet_${user.id}`;
    localStorage.setItem(key, walletAmount.toString());
  }
}

function updateWalletDisplay() {
  document.getElementById('walletAmount').textContent = formatPrice(walletAmount);
  document.getElementById('walletBalance').textContent = formatPrice(walletAmount);
  saveWalletAmount();
}

function setAmount(amount) {
  document.getElementById('addAmount').value = amount;
}

function addFunds() {
  const amount = parseFloat(document.getElementById('addAmount').value);
  
  if (!amount || amount <= 0) {
    showNotification('Montant invalide', 'error');
    return;
  }
  
  walletAmount += amount;
  updateWalletDisplay();
  
  showNotification(`${formatPrice(amount)} ajoutés à votre porte-monnaie`, 'success');
  closeModal('modalWallet');
  
  document.getElementById('addAmount').value = '';
}

// ==========================================
// FILTRES
// ==========================================

function filterByCategory(category) {
  currentCategory = category;
  const grid = document.getElementById('articlesGrid');
  
  let filtered = articles;
  
  if (category !== 'all') {
    filtered = articles.filter(article => {
      const title = article.title.toLowerCase();
      const description = article.description.toLowerCase();
      
      switch(category) {
        case 'electronique':
          return title.includes('iphone') || title.includes('macbook') || title.includes('console') || 
                 title.includes('phone') || title.includes('ordinateur') || title.includes('ps5') ||
                 description.includes('électronique') || description.includes('tech');
        case 'mode':
          return title.includes('manteau') || title.includes('zara') || title.includes('veste') ||
                 title.includes('basket') || title.includes('nike') || title.includes('vêtement');
        case 'maison':
          return title.includes('table') || title.includes('meuble') || title.includes('chaise');
        case 'sport':
          return title.includes('vélo') || title.includes('bike') || title.includes('sport');
        default:
          return true;
      }
    });
  }
  
  if (filtered.length === 0) {
    grid.innerHTML = '<p class="empty-state">Aucun article dans cette catégorie</p>';
  } else {
    grid.innerHTML = filtered.map(article => createArticleCard(article)).join('');
  }
  
  document.getElementById('articleCount').textContent = `${filtered.length} article(s) trouvé(s)`;
}

// ==========================================
// RECHERCHE
// ==========================================

function handleSearch(e) {
  const query = e.target.value.toLowerCase();
  const grid = document.getElementById('articlesGrid');
  
  const filtered = articles.filter(article => 
    article.title.toLowerCase().includes(query) ||
    article.description.toLowerCase().includes(query)
  );
  
  if (filtered.length === 0) {
    grid.innerHTML = '<p class="empty-state">Aucun article ne correspond à votre recherche</p>';
  } else {
    grid.innerHTML = filtered.map(article => createArticleCard(article)).join('');
  }
  
  document.getElementById('articleCount').textContent = `${filtered.length} article(s) trouvé(s)`;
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