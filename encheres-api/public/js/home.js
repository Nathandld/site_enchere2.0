// ==========================================
// PAGE HOME - Logique
// ==========================================

let articles = [];
let walletAmount = parseFloat(localStorage.getItem('walletAmount')) || 0.00;
let currentCategory = 'all';

// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Mise à jour de l'interface (sans bloquer si pas connecté)
  updateStats();
  updateWalletDisplay();
  
  // 2. Chargement des articles (accessible à tous)
  await loadArticles();
  
  // 3. Configuration des boutons et événements
  setupEventListeners();
  
  // 4. Vérification si on revient d'une connexion pour publier
  checkDraftArticle();
});

// ==========================================
// STATISTIQUES (CORRIGÉ)
// ==========================================

/**
 * Récupère les statistiques agrégées (total articles, total images, etc.)
 */
async function updateStats() {
    const token = localStorage.getItem('authToken');

    // --- CORRECTION : Mode Invité ---
    if (!token) {
        // Si pas connecté, on ne redirige PAS. On affiche des tirets.
        const statArticles = document.getElementById('statArticles');
        const statImages = document.getElementById('statImages');
        
        if (statArticles) statArticles.textContent = '-';
        if (statImages) statImages.textContent = '-';
        
        // On arrête la fonction ici, sans erreur ni redirection
        return; 
    }
    // --------------------------------

    try {
        // Appel à l'API protégée (gère le refresh token automatiquement)
        const response = await fetchAuthenticated('/stats/summary', {
            method: 'GET'
        });
        
        const data = await response.json();

        if (response.ok) {
            if(document.getElementById('statArticles')) document.getElementById('statArticles').textContent = data.stats.totalArticles;
            if(document.getElementById('statImages')) document.getElementById('statImages').textContent = data.stats.totalImages;
        } else {
            console.warn('Impossible de charger les stats');
        }
    } catch (error) {
        console.warn('Erreur réseau stats:', error);
    }
}

// ==========================================
// GESTION DU BROUILLON (POUR INVITÉS)
// ==========================================

function checkDraftArticle() {
  const urlParams = new URLSearchParams(window.location.search);
  const action = urlParams.get('action');

  // Si on revient après s'être connecté pour publier
  if (action === 'restore_draft') {
    const draft = localStorage.getItem('draftArticle');
    if (draft) {
      const data = JSON.parse(draft);
      
      console.log("Restaurer brouillon:", data);

      // Ouvrir la modale automatiquement
      openModal('modalCreateArticle');
      
      // Remplir les champs avec les données sauvegardées
      document.getElementById('articleTitle').value = data.title;
      document.getElementById('articleDescription').value = data.description;
      document.getElementById('articlePrice').value = data.price;
      
      showNotification('👋 Re-bonjour ! Vos infos sont restaurées. Ajoutez l\'image et publiez.', 'success');
      
      // Nettoyer le stockage
      localStorage.removeItem('draftArticle');
      
      // Nettoyer l'URL pour ne pas rouvrir la modale au prochain refresh
      window.history.replaceState({}, document.title, "/home.html");
    }
  }
}

// ==========================================
// CHARGEMENT DES ARTICLES
// ==========================================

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
          article.image = getPlaceholderImage(article.title);
        }
      } catch (error) {
        article.image = getPlaceholderImage(article.title);
      }
    }
    
    grid.innerHTML = articles.map(article => createArticleCard(article)).join('');
    
    if(document.getElementById('articleCount')) {
        document.getElementById('articleCount').textContent = `${articles.length} article(s) trouvé(s)`;
    }
    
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
  
  return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop';
}

// ==========================================
// CRÉATION CARD ARTICLE
// ==========================================

function createArticleCard(article) {
  const currentUser = getCurrentUser(); // Retourne null si invité
  const isOwner = currentUser && article.user_id === currentUser.id;
  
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
// EVENT LISTENERS & SOUMISSION
// ==========================================

function setupEventListeners() {
  // Bouton créer article
  const btnCreate = document.getElementById('btnCreateArticle');
  if (btnCreate) {
    btnCreate.addEventListener('click', () => {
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
        
        document.getElementById('filterLabel').textContent = e.target.textContent;
        filterMenu.classList.remove('show');
        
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
  
  // --- LOGIQUE INVITÉ ---
  const token = localStorage.getItem('authToken');
  
  if (!token) {
    // 1. Sauvegarder
    const draft = { title, description, price };
    localStorage.setItem('draftArticle', JSON.stringify(draft));
    
    // 2. Rediriger pour connexion
    showNotification('🔒 Connectez-vous pour finaliser la vente', 'info');
    setTimeout(() => {
        window.location.href = '/index.html?redirect=publish';
    }, 1500);
    return;
  }
  // ----------------------
  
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
  const walletAmountElem = document.getElementById('walletAmount');
  const walletBalanceElem = document.getElementById('walletBalance');
  
  if(walletAmountElem) walletAmountElem.textContent = formatPrice(walletAmount);
  if(walletBalanceElem) walletBalanceElem.textContent = formatPrice(walletAmount);
  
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
// FILTRES ET RECHERCHE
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
  const modal = document.getElementById(modalId);
  if(modal) modal.classList.add('show');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if(modal) modal.classList.remove('show');
}

// Fermer modal en cliquant en dehors
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('show');
  }
});