// Configuration de l'application Web « ma-boutique-bijoux ».
// Ces identifiants client ne sont pas des secrets ; ne publiez jamais de clé
// de compte de service et configurez les domaines autorisés dans Firebase.
export const firebaseConfig = {
  apiKey: "AIzaSyAwO_zEZsa-nmOHAdHY2_02yDN1tiqt4Lg",
  authDomain: "ma-boutique-bijoux.firebaseapp.com",
  projectId: "ma-boutique-bijoux",
  storageBucket: "ma-boutique-bijoux.firebasestorage.app",
  messagingSenderId: "277938721754",
  appId: "1:277938721754:web:50b6b9411e13401a8766e3",
};

const requiredConfigKeys = ["apiKey", "authDomain", "projectId", "appId"];

export const isFirebaseConfigured = requiredConfigKeys.every((key) => {
  const value = firebaseConfig[key];
  return typeof value === "string" && value.trim() !== "" && !value.startsWith("VOTRE_");
});