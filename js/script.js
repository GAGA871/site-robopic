// =========================================================================
// 1. GESTION DES MENUS DÉROULANTS (DROPDOWNS)
// =========================================================================
document.querySelectorAll('.dropdown-toggle').forEach(button => {
    button.addEventListener('click', () => {
        const menu = button.nextElementSibling;
        menu.classList.toggle('open');
    });
});

// Fermeture automatique des menus déroulants lors du clic sur un lien ancré
document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            menu.classList.remove('open');
        });
    });
});

// =========================================================================
// 2. INITIALISATION DES DONNÉES LOCALES (STOCKAGE SÉCURISÉ)
// =========================================================================
if (!localStorage.getItem('atelier_password')) {
    localStorage.setItem('atelier_password', 'admin'); // Mot de passe provisoire par défaut
    localStorage.setItem('is_password_changed', 'false');
}

if (!localStorage.getItem('prestations_list')) {
    localStorage.setItem('prestations_list', JSON.stringify([]));
}

if (!localStorage.getItem('avis_list')) {
    localStorage.setItem('avis_list', JSON.stringify([]));
}

// =========================================================================
// 3. SYSTÈME DE CONNEXION ET SÉCURITÉ DE L'ESPACE PRO
// =========================================================================
function checkProPassword() {
    const enteredPass = document.getElementById('pro-password').value;
    const currentPass = localStorage.getItem('atelier_password');
    const errorMsg = document.getElementById('login-error-msg');

    if (enteredPass === currentPass) {
        errorMsg.style.display = 'none';
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('dashboard-section').style.display = 'block';
        
        sessionStorage.setItem('pro_logged_in', 'true');
        renderAdminPrestations(); 
    } else {
        errorMsg.style.display = 'block';
    }
}

function logoutPro() {
    document.getElementById('pro-password').value = "";
    document.getElementById('dashboard-section').style.display = 'none';
    document.getElementById('login-section').style.display = 'block';
    sessionStorage.removeItem('pro_logged_in'); 
    updateDefaultPasswordHint();
}

function updateProPassword() {
    const newPass = document.getElementById('new-password').value;
    const confirmPass = document.getElementById('confirm-password').value;
    const successMsg = document.getElementById('password-success-msg');
    const errorMsg = document.getElementById('password-error-msg');

    if (newPass === "" || confirmPass === "") {
        errorMsg.textContent = "Les champs sont vides.";
        errorMsg.style.display = 'block';
        successMsg.style.display = 'none';
        return;
    }
    if (newPass === confirmPass) {
        localStorage.setItem('atelier_password', newPass);
        localStorage.setItem('is_password_changed', 'true'); 
        
        errorMsg.style.display = 'none';
        successMsg.style.display = 'block';
        
        document.getElementById('new-password').value = "";
        document.getElementById('confirm-password').value = "";
        
        updateDefaultPasswordHint(); 
    } else {
        errorMsg.textContent = "Les mots de passe ne correspondent pas.";
        errorMsg.style.display = 'block';
        successMsg.style.display = 'none';
    }
}

function updateDefaultPasswordHint() {
    const hintContainer = document.getElementById('hint-container');
    if (hintContainer) {
        if (localStorage.getItem('is_password_changed') === 'true') {
            hintContainer.innerHTML = ""; 
        } else {
            hintContainer.innerHTML = `<p style="margin-bottom: 15px; font-size: 0.9rem; color: var(--text-muted);">Mot de passe provisoire : admin</p>`;
        }
    }
}

// Déconnexion immédiate par sécurité lorsque l'onglet est fermé ou quitté
window.addEventListener('pagehide', () => {
    sessionStorage.removeItem('pro_logged_in');
});

// =========================================================================
// 4. GESTION DYNAMIQUE DES PUBLICATIONS DU BLOG (ESPACE PRO)
// =========================================================================
function addPrestation() {
    const title = document.getElementById('presta-title').value;
    const date = document.getElementById('presta-date').value;
    const desc = document.getElementById('presta-desc').value;
    const successMsg = document.getElementById('presta-success-msg');

    if (title === "" || date === "" || desc === "") {
        alert("Veuillez remplir tous les champs de la prestation.");
        return;
    }

    let list = JSON.parse(localStorage.getItem('prestations_list')) || [];
    list.unshift({ title: title, date: date, desc: desc });
    localStorage.setItem('prestations_list', JSON.stringify(list));

    document.getElementById('presta-title').value = "";
    document.getElementById('presta-date').value = "";
    document.getElementById('presta-desc').value = "";

    successMsg.style.display = 'block';
    setTimeout(() => successMsg.style.display = 'none', 3000);

    renderAdminPrestations();
}

function renderAdminPrestations() {
    const container = document.getElementById('admin-presta-list');
    if (!container) return;

    const list = JSON.parse(localStorage.getItem('prestations_list')) || [];
    if (list.length === 0) {
        container.innerHTML = "<p style='color:var(--text-muted); font-style:italic;'>Aucune prestation enregistrée.</p>";
        return;
    }

    let html = "";
    list.forEach((item, index) => {
        html += `
            <div style="background:rgba(255,255,255,0.05); padding:15px; border-radius:8px; margin-bottom:12px; border:1px solid rgba(79,209,197,0.1);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
                    <strong style="color:var(--teal-light); font-size:1.05rem;">${item.title}</strong>
                    <button onclick="deletePrestation(${index})" style="width:auto; padding:4px 10px; font-size:0.8rem; background:#ff8a7a; color:white; margin:0;">Supprimer</button>
                </div>
                <small style="color:var(--text-muted); display:block; margin-bottom:8px;">Publié le : ${item.date}</small>
                <p style="font-size:0.9rem; margin:0; color:var(--text-light); white-space: pre-wrap;">${item.desc}</p>
            </div>
        `;
    });
    container.innerHTML = html;
}

function deletePrestation(index) {
    if (confirm("Voulez-vous vraiment supprimer cette publication du Blog ?")) {
        let list = JSON.parse(localStorage.getItem('prestations_list')) || [];
        list.splice(index, 1);
        localStorage.setItem('prestations_list', JSON.stringify(list));
        renderAdminPrestations();
    }
}

function renderBlogPrestations() {
    const container = document.getElementById('blog-prestations-list');
    if (!container) return;

    const list = JSON.parse(localStorage.getItem('prestations_list')) || [];
    if (list.length === 0) {
        container.innerHTML = "<p style='color:var(--text-muted); font-style:italic; padding:10px; text-align:center;'>Aucune prestation publiée pour le moment.</p>";
        return;
    }

    let html = "";
    list.forEach(item => {
        html += `
            <div class="blog-item-card" style="background:rgba(255,255,255,0.02); padding:15px; border-radius:8px; margin-bottom:10px; border-left:3px solid var(--teal); text-align:left;">
                <h4 style="color:#fff; margin-bottom:4px; font-size:1.05rem;">${item.title}</h4>
                <span class="blog-item-date" style="color:var(--text-muted); font-size:0.8rem; display:block; margin-bottom:8px;">📅 Le ${item.date}</span>
                <p style="color:var(--text-light); font-size:0.9rem; margin:0; white-space:pre-wrap; line-height:1.4;">${item.desc}</p>
            </div>
        `;
    });
    container.innerHTML = html;
}

// =========================================================================
// 5. CALCUL DYNAMIQUE ET AFFICHAGE DE LA MOYENNE DES AVIS CLIENTS
// =========================================================================
function calculMoyenneAvis() {
    const avgNoteEl = document.getElementById('avg-note');
    const starsContainer = document.getElementById('stars-container');
    const ratingCountText = document.getElementById('rating-count-text');

    if (!avgNoteEl) return; 

    const listAvis = JSON.parse(localStorage.getItem('avis_list')) || [];

    if (listAvis.length === 0) {
        avgNoteEl.textContent = "--";
        starsContainer.innerHTML = "☆☆☆☆☆";
        starsContainer.style.color = "var(--text-muted)";
        ratingCountText.textContent = "Aucun avis enregistré pour le moment";
        return;
    }

    let somme = 0;
    listAvis.forEach(item => { somme += parseFloat(item.note); });

    const moyenne = (somme / listAvis.length).toFixed(1);
    const nombreAvis = listAvis.length;

    avgNoteEl.textContent = moyenne;
    ratingCountText.textContent = `(Basé sur ${nombreAvis} avis client${nombreAvis > 1 ? 's' : ''})`;

    const noteArrondie = Math.round(moyenne);
    let etoilesHtml = "";
    for (let i = 1; i <= 5; i++) {
        etoilesHtml += (i <= noteArrondie) ? "★" : "☆";
    }
    starsContainer.innerHTML = etoilesHtml;
    starsContainer.style.color = "#f2b441";
}

// =========================================================================
// 6. INTERACTIVITÉ DU SYSTÈME DE FAQ (ACCORDÉON COULISSANT)
// =========================================================================
document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
        const item = question.parentElement;
        
        // Fermeture automatique des autres blocs ouverts pour un meilleur rendu visuel
        document.querySelectorAll('.faq-item').forEach(otherItem => {
            if (otherItem !== item) {
                otherItem.classList.remove('active');
            }
        });

        // Alterne l'affichage ouvert/fermé de la question cliquée
        item.classList.toggle('active');
    });
});

// =========================================================================
// 7. INITIALISATION GLOBALE DU SCRIPT AU CHARGEMENT DE LA PAGE
// =========================================================================
document.addEventListener("DOMContentLoaded", () => {
    renderBlogPrestations();
    calculMoyenneAvis();
    updateDefaultPasswordHint();
});