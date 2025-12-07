// ==========================================
// ROUTER - Gestion de la navigation
// ==========================================

class Router {
  constructor() {
    this.init();
  }

  init() {
    // Intercepter les clics sur les liens
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-link]')) {
        e.preventDefault();
        this.navigate(e.target.getAttribute('href'));
      }
    });

    // Gestion du bouton retour
    window.addEventListener('popstate', () => {
      this.loadPage(window.location.pathname);
    });
  }

  navigate(path) {
    window.history.pushState({}, '', path);
    this.loadPage(path);
  }

  loadPage(path) {
    // Vérifier l'authentification
    const token = localStorage.getItem('authToken');
    
    if (!token && path !== '/index.html' && path !== '/') {
      window.location.href = '/index.html';
      return;
    }

    // Redirection basée sur le path
    const pages = {
      '/': '/home.html',
      '/home': '/home.html',
      '/home.html': '/home.html',
      '/profile': '/profile.html',
      '/profile.html': '/profile.html',
      '/settings': '/settings.html',
      '/settings.html': '/settings.html',
      '/article': '/article-detail.html',
      '/article-detail.html': '/article-detail.html'
    };

    const targetPage = pages[path] || '/home.html';
    
    if (window.location.pathname !== targetPage) {
      window.location.href = targetPage;
    }
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    window.location.href = '/index.html';
  }
}

// Initialiser le router
const router = new Router();

// Fonction globale pour la navigation
window.navigateTo = (path) => {
  router.navigate(path);
};

// Fonction globale pour la déconnexion
window.logout = () => {
  router.logout();
};