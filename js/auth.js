const MDP_KEY = 'robopic_admin_password';
const SESSION_KEY = 'robopic_admin_session';

function initMotDePasse() {
  if (!localStorage.getItem(MDP_KEY)) {
    localStorage.setItem(MDP_KEY, 'robopic2026');
  }
}

function seConnecter(motDePasseSaisi) {
  initMotDePasse();
  const motDePasseActuel = localStorage.getItem(MDP_KEY);
  if (motDePasseSaisi === motDePasseActuel) {
    sessionStorage.setItem(SESSION_KEY, 'connecte');
    return true;
  }
  return false;
}

function estConnecte() {
  return sessionStorage.getItem(SESSION_KEY) === 'connecte';
}

function seDeconnecter() {
  sessionStorage.removeItem(SESSION_KEY);
}

function changerMotDePasse(ancien, nouveau) {
  initMotDePasse();
  const motDePasseActuel = localStorage.getItem(MDP_KEY);
  if (ancien !== motDePasseActuel) {
    return false;
  }
  localStorage.setItem(MDP_KEY, nouveau);
  return true;
}

function protegerPage(urlConnexion) {
  if (!estConnecte()) {
    window.location.href = urlConnexion;
  }
}