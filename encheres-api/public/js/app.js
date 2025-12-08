// ==========================================
// APP.JS - Logique de connexion (index.html)
// ==========================================

const API_URL = 'http://localhost:3000/api';

// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
  console.log('🔐 Page de connexion chargée');
  
  // Si déjà connecté, rediriger vers home
  const token = localStorage.getItem('authToken');
  if (token) {
    console.log('✅ Déjà connecté, redirection vers home');
    window.location.href = '/home.html';
    return;
  }

  console.log('📝 Initialisation du formulaire de connexion');
  setupLoginListeners();
});

// ==========================================
// LISTENERS
// ==========================================

function setupLoginListeners() {
  // Bouton connexion
  const btnLogin = document.getElementById('btnLogin');
  if (btnLogin) {
    btnLogin.addEventListener('click', handleLogin);
  }

  // Enter sur les champs
  document.getElementById('loginEmail')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleLogin();
  });
  
  document.getElementById('loginPassword')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleLogin();
  });

  // Bouton inscription (non fonctionnel pour l'instant)
  const btnRegister = document.getElementById('btnRegister');
  if (btnRegister) {
    btnRegister.addEventListener('click', handleRegister);
  }
}

// ==========================================
// CONNEXION
// ==========================================

async function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  console.log('🔑 Tentative de connexion:', email);

  if (!email || !password) {
    showNotification('Veuillez remplir tous les champs', 'error');
    return;
  }

  const btn = document.getElementById('btnLogin');
  btn.disabled = true;
  btn.textContent = 'Connexion...';

  try {
    console.log('📡 Envoi de la requête à l\'API...');
    
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    console.log('📥 Réponse reçue:', data);

    if (response.ok) {
      console.log('✅ Connexion réussie !');
      
      // Sauvegarder le token et l'utilisateur
      localStorage.setItem('authToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('currentUser', JSON.stringify(data.user));

      console.log('💾 Données sauvegardées dans localStorage');

      showNotification('Connexion réussie !', 'success');

      // Redirection vers home après 500ms
      // --- NOUVELLE LOGIQUE DE REDIRECTION ---
      const urlParams = new URLSearchParams(window.location.search);
      const redirectMode = urlParams.get('redirect');

      setTimeout(() => {
        if (redirectMode === 'publish') {
            // Cas spécial : Il venait de la vente
            console.log('Retour à la vente...');
            window.location.href = '/home.html?action=restore_draft';
        } else if (redirectMode) {
            // Cas général : Il essayait d'aller sur /profile ou autre
            window.location.href = decodeURIComponent(redirectMode);
        } else {
            // Cas par défaut : Accueil
            window.location.href = '/home.html';
        }
      }, 500);

    } else {
      console.error('❌ Erreur de connexion:', data.error);
      showNotification(data.error || 'Email ou mot de passe incorrect', 'error');
    }

  } catch (error) {
    console.error('❌ Erreur connexion:', error);
    showNotification('Erreur de connexion au serveur', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Se connecter';
  }
}

// ==========================================
// INSCRIPTION (Non fonctionnel - TODO)
// ==========================================

function handleRegister() {
  showNotification('L\'inscription n\'est pas encore disponible. Utilisez un compte de test.', 'info');
}

// ==========================================
// TABS
// ==========================================

function switchTab(tab) {
  // Désactiver tous les tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
  });

  // Activer le tab sélectionné
  event.target.classList.add('active');
  document.getElementById(`tab-${tab}`).classList.add('active');
}

// ==========================================
// NOTIFICATION
// ==========================================

function showNotification(message, type = 'info') {
  // Supprimer les notifications existantes
  document.querySelectorAll('.notification').forEach(n => n.remove());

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