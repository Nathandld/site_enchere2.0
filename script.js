// script.js

// Gestionnaire d'événement pour le formulaire de connexion
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault(); // Empêche le rechargement de la page
    
    // Récupération des valeurs
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Récupération des éléments d'interface
    const messageDiv = document.getElementById('message');
    const testButton = document.getElementById('testButton');

    // Mise à jour de l'interface (chargement)
    messageDiv.className = '';
    messageDiv.textContent = 'Connexion en cours...';

    try {
        // --- APPEL API LOGIN ---
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            // Succès
            messageDiv.className = 'success';
            messageDiv.textContent = `✅ Connecté en tant que : ${data.user}`;
            testButton.disabled = false; // Active le bouton de test
        } else {
            // Erreur identifiants
            messageDiv.className = 'error';
            messageDiv.textContent = `❌ Erreur : ${data.error}`;
            testButton.disabled = true;
        }
    } catch (error) {
        // Erreur réseau (serveur éteint ?)
        console.error(error);
        messageDiv.className = 'error';
        messageDiv.textContent = '❌ Erreur serveur (vérifiez le terminal)';
        testButton.disabled = true;
    }
});

// Gestionnaire d'événement pour le bouton de test de session
document.getElementById('testButton').addEventListener('click', async () => {
    const messageDiv = document.getElementById('message');
    
    try {
        // --- APPEL API ME (Route protégée) ---
        // Le navigateur envoie AUTOMATIQUEMENT le cookie de session ici
        const response = await fetch('http://localhost:3000/api/me');
        const data = await response.json();

        if (response.ok) {
            messageDiv.textContent = `🎉 Session Valide ! ID User: ${data.userId}`;
            messageDiv.className = 'success';
        } else {
            messageDiv.textContent = `⚠️ Session expirée ou invalide.`;
            messageDiv.className = 'error';
        }
    } catch (error) {
        messageDiv.textContent = 'Erreur lors du test de session.';
        messageDiv.className = 'error';
    }
});