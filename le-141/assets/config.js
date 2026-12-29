/* Réglages du site. C'est le seul fichier à modifier pour activer l'envoi des devis. */
window.SITE = {
  /* Adresse qui reçoit les demandes de devis (Formspree, Web3Forms, FormSubmit… offres gratuites).
     Vide : le site n'envoie rien et le dit au visiteur, en lui proposant d'appeler. */
  formEndpoint: "",
  /* Champs exigés par le service choisi, par exemple { access_key: "…" } pour Web3Forms. */
  formExtra: {},
  phone: "01 42 07 81 99"
};
