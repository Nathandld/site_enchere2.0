// ==========================================
// PAGE HOME - Logique
// ==========================================

let articles = [];
let walletAmount = parseFloat(localStorage.getItem('walletAmount')) || 50.00;

// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener('DOMContentLoaded', async () => {
  updateWalletDisplay();
  await loadArticles();
  setupEventListeners();
});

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
        }
      } catch (error) {
        // Pas d'image, on garde le placeholder
        article.image = '/assets/placeholder.jpg';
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

function updateWalletDisplay() {
  document.getElementById('walletAmount').textContent = formatPrice(walletAmount);
  document.getElementById('walletBalance').textContent = formatPrice(walletAmount);
  localStorage.setItem('walletAmount', walletAmount);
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