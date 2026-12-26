import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";
import { products } from "./products.js";

const authScreen = document.querySelector("#auth-screen");
const storefront = document.querySelector("#storefront");
const authMessage = document.querySelector("#auth-message");
const firebaseGuide = document.querySelector("#firebase-guide");
const emailForm = document.querySelector("#email-form");
const authSwitch = document.querySelector("#auth-switch");
const googleButton = document.querySelector("#google-sign-in");
const submitButton = document.querySelector("#email-submit");
const resetPasswordButton = document.querySelector("#reset-password");
const filtersElement = document.querySelector("#category-filters");
const productGrid = document.querySelector("#product-grid");

let isCreatingAccount = false;
let auth = null;
let firebaseAuthApi = null;
let revealObserver = null;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function setMessage(message, type = "error") {
  authMessage.textContent = message;
  authMessage.classList.toggle("is-success", type === "success");
}

function readableAuthError(error) {
  const messages = {
    "auth/email-already-in-use": "Cette adresse e-mail possède déjà un compte. Connectez-vous plutôt.",
    "auth/invalid-credential": "Adresse e-mail ou mot de passe incorrect.",
    "auth/invalid-email": "Veuillez saisir une adresse e-mail valide.",
    "auth/weak-password": "Choisissez un mot de passe d’au moins 6 caractères.",
    "auth/operation-not-allowed": "Ce mode de connexion n’est pas activé dans Firebase Authentication.",
    "auth/too-many-requests": "Trop de tentatives. Patientez quelques minutes avant de réessayer.",
    "auth/popup-closed-by-user": "La fenêtre Google a été fermée avant la connexion.",
    "auth/popup-blocked": "Le navigateur a bloqué la fenêtre Google. Autorisez les pop-ups puis réessayez.",
    "auth/unauthorized-domain": "Ce domaine n’est pas autorisé dans Firebase. Vérifiez les domaines autorisés.",
    "auth/network-request-failed": "Connexion impossible. Vérifiez votre accès à Internet puis réessayez.",
    "auth/invalid-api-key": "La clé Firebase est incorrecte. Vérifiez firebase-config.js.",
    "auth/configuration-not-found": "La configuration Firebase Authentication est incomplète. Vérifiez les fournisseurs et domaines autorisés.",
  };
  return messages[error.code] || "Une erreur est survenue. Vérifiez vos informations et réessayez.";
}

function requireFirebase() {
  if (isFirebaseConfigured && auth) return true;
  setMessage("La connexion sera disponible après la configuration de Firebase. Consultez le README pour commencer.");
  return false;
}

function makeWhatsAppLink(productName) {
  const message = `Bonjour Yvone Bijouterie, je suis intéressé(e) par le bijou « ${productName} ».`;
  return `https://wa.me/243830427470?text=${encodeURIComponent(message)}`;
}

function renderProducts(activeCategory = "Tout voir") {
  const categories = ["Tout voir", ...new Set(products.map((product) => product.category))];
  filtersElement.innerHTML = categories.map((category) => `
    <button class="filter-button${category === activeCategory ? " is-active" : ""}" type="button" data-category="${escapeHTML(category)}" aria-pressed="${category === activeCategory}">${escapeHTML(category)}</button>
  `).join("");

  const visibleProducts = activeCategory === "Tout voir"
    ? products
    : products.filter((product) => product.category === activeCategory);

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${escapeHTML(product.image)}" alt="${escapeHTML(product.imageAlt)}" loading="lazy" />
        ${product.tag ? `<span class="product-tag">${escapeHTML(product.tag)}</span>` : ""}
        <a class="product-quick-link" href="${makeWhatsAppLink(product.name)}" target="_blank" rel="noopener noreferrer" aria-label="Commander ${escapeHTML(product.name)} sur WhatsApp">Commander sur WhatsApp <span>↗</span></a>
      </div>
      <div class="product-info"><div><span class="product-category">${escapeHTML(product.category)}</span><h3>${escapeHTML(product.name)}</h3></div><span class="product-price">${escapeHTML(product.price)}</span></div>
      <p class="product-description">${escapeHTML(product.description)}</p>
    </article>
  `).join("");

  productGrid.querySelectorAll(".product-card").forEach((element) => {
    element.classList.add("reveal");
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add("is-visible");
  });
}

filtersElement.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (button) renderProducts(button.dataset.category);
});

authSwitch.addEventListener("click", () => {
  isCreatingAccount = !isCreatingAccount;
  document.querySelector("#auth-title").textContent = isCreatingAccount ? "Votre histoire commence ici." : "Ravie de vous retrouver.";
  document.querySelector("#auth-subtitle").textContent = isCreatingAccount ? "Créez votre compte pour découvrir notre collection." : "Connectez-vous pour découvrir notre collection.";
  document.querySelector("#auth-switch-copy").textContent = isCreatingAccount ? "Vous avez déjà un compte ?" : "Vous n’avez pas encore de compte ?";
  authSwitch.textContent = isCreatingAccount ? "Se connecter" : "Créer un compte";
  submitButton.innerHTML = isCreatingAccount ? "Créer mon compte <span aria-hidden=\"true\">→</span>" : "Se connecter <span aria-hidden=\"true\">→</span>";
  document.querySelector("#password").autocomplete = isCreatingAccount ? "new-password" : "current-password";
  resetPasswordButton.hidden = isCreatingAccount;
  setMessage("");
});

emailForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!requireFirebase()) return;
  submitButton.disabled = true;
  submitButton.textContent = "Un instant…";
  const email = emailForm.email.value.trim();
  const password = emailForm.password.value;
  try {
    if (isCreatingAccount) {
      const credential = await firebaseAuthApi.createUserWithEmailAndPassword(auth, email, password);
      await firebaseAuthApi.updateProfile(credential.user, { displayName: email.split("@")[0] });
    } else {
      await firebaseAuthApi.signInWithEmailAndPassword(auth, email, password);
    }
  } catch (error) {
    setMessage(readableAuthError(error));
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = isCreatingAccount ? "Créer mon compte <span aria-hidden=\"true\">→</span>" : "Se connecter <span aria-hidden=\"true\">→</span>";
  }
});

resetPasswordButton.addEventListener("click", async () => {
  if (!requireFirebase()) return;
  const email = emailForm.elements.email.value.trim();
  if (!email) {
    emailForm.elements.email.focus();
    setMessage("Saisissez votre adresse e-mail pour recevoir le lien de réinitialisation.");
    return;
  }
  resetPasswordButton.disabled = true;
  try {
    await firebaseAuthApi.sendPasswordResetEmail(auth, email);
    setMessage("Si cette adresse correspond à un compte, un lien de réinitialisation vient d’être envoyé.", "success");
  } catch (error) {
    setMessage(readableAuthError(error));
  } finally {
    resetPasswordButton.disabled = false;
  }
});

googleButton.addEventListener("click", async () => {
  if (!requireFirebase()) return;
  googleButton.disabled = true;
  setMessage("");
  try {
    await firebaseAuthApi.signInWithPopup(auth, new firebaseAuthApi.GoogleAuthProvider());
  } catch (error) {
    setMessage(readableAuthError(error));
  } finally {
    googleButton.disabled = false;
  }
});

document.querySelector("#sign-out").addEventListener("click", async () => {
  if (auth) await firebaseAuthApi.signOut(auth);
});

document.querySelector("#menu-toggle").addEventListener("click", (event) => {
  const toggle = event.currentTarget;
  const isOpen = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!isOpen));
  document.querySelector("#main-nav").classList.toggle("is-open", !isOpen);
});

document.querySelectorAll("#main-nav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector("#menu-toggle").setAttribute("aria-expanded", "false");
  document.querySelector("#main-nav").classList.remove("is-open");
}));

document.querySelector("#year").textContent = new Date().getFullYear();
renderProducts();

if (isFirebaseConfigured) {
  firebaseGuide.hidden = true;
  setMessage("Connexion sécurisée en cours d’initialisation…", "success");
  Promise.all([
    import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
  ]).then(([firebaseAppApi, authApi]) => {
    firebaseAuthApi = authApi;
    auth = authApi.getAuth(firebaseAppApi.initializeApp(firebaseConfig));
    authApi.onAuthStateChanged(auth, (user) => {
      authScreen.hidden = Boolean(user);
      storefront.hidden = !user;
      firebaseGuide.hidden = true;
      document.body.classList.toggle("is-authenticated", Boolean(user));
      if (user) setMessage("");
    });
  }).catch(() => {
    firebaseGuide.hidden = false;
    setMessage("Impossible de démarrer la connexion. Vérifiez la configuration Firebase.");
  });
} else {
  setMessage("La connexion sera disponible après la configuration de Firebase. Consultez le README pour commencer.");
}

if ("IntersectionObserver" in window) {
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
}

document.querySelectorAll(".about-copy, .visit-copy").forEach((element) => {
  element.classList.add("reveal");
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add("is-visible");
});