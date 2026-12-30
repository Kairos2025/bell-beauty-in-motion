/* Vérification silencieuse des liens à vue unique (?invite=...) */
(function () {
  const params = new URLSearchParams(window.location.search);
  const token = (params.get('invite') || '').trim();
  if (!token) return;

  function showBlockedScreen(reason) {
    const title = reason === 'used'
      ? 'Ce lien privé a déjà été utilisé.'
      : 'Lien d’accès invalide ou expiré.';
    const desc = reason === 'used'
      ? 'Pour préserver l’exclusivité de BELL, ce lien était valable pour une seule visite. Contactez-nous sur WhatsApp pour en recevoir un nouveau.'
      : 'Ce lien privé n’est plus actif. Écrivez-nous sur WhatsApp pour obtenir une nouvelle invitation.';

    document.body.innerHTML = `
      <main style="min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:1.5rem;background:#f3ece2;color:#4a2412;font-family:'Montserrat',system-ui,sans-serif;text-align:center;">
        <div style="max-width:440px;width:100%;background:#ffffff;border:1px solid rgba(74,36,18,0.14);padding:2.6rem 2rem;box-shadow:0 20px 60px rgba(74,36,18,0.1);">
          <img src="assets/brand/03_website/header_logo_espresso.svg" alt="BELL — Beauty in Motion" style="height:36px;margin:0 auto 1.4rem;display:block;" />
          <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#8a5a3c;margin-bottom:0.55rem;">Accès Privé</div>
          <h1 style="margin:0 0 0.85rem;font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:500;font-size:2.2rem;line-height:1.05;">${title}</h1>
          <p style="margin:0 0 1.6rem;font-size:0.88rem;line-height:1.6;color:#6b4b38;">${desc}</p>
          <div style="display:flex;flex-direction:column;gap:0.7rem;">
            <a href="https://wa.me/243844430769?text=${encodeURIComponent('Bonjour BELL ! Pouvez-vous m’envoyer un nouveau lien d’accès privé ?')}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;justify-content:center;min-height:46px;background:#4a2412;color:#f3ece2;font-size:0.74rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;">
              Demander un nouveau lien
            </a>
            <a href="https://www.instagram.com/bell_drc?fqnt=bGFxM2Eyc3huZjc3&utm_source=qr" target="_blank" rel="noopener" style="font-size:0.72rem;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#6b4b38;text-decoration:underline;text-underline-offset:4px;">
              @bell_rdc sur Instagram
            </a>
          </div>
        </div>
      </main>`;
  }

  // Consomme immédiatement le jeton côté serveur (1ère visite OK, 2e visite bloquée)
  fetch(`/api/invite?token=${encodeURIComponent(token)}`, { cache: 'no-store' })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.valid) {
        // Retire ?invite=... de la barre d'adresse pour éviter un partage accidentel
        const cleanUrl = window.location.pathname + window.location.hash;
        window.history.replaceState({}, document.title, cleanUrl);
        return;
      }
      showBlockedScreen(data.reason || (res.status === 410 ? 'used' : 'invalid'));
    })
    .catch(() => {
      showBlockedScreen('invalid');
    });
})();
