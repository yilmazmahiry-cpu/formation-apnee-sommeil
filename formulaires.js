/* Formulaires de rappel de l'accueil (haut et milieu de page).
 * Chaque envoi part vers le CRM (crm.js), le tableau de suivi (lead.php) ET par e-mail (Web3Forms).
 * lead.php exige : prénom, nom, e-mail et téléphone. */
(function () {
  'use strict';
  var SUIVI = 'https://admin.formationsahos.fr/lead.php';
  var MAIL = 'https://api.web3forms.com/submit';
  var CLE_MAIL = 'fcd6ac1e-e787-4e56-888e-28e8146fcb4c';
  var APPELER = '01 89 48 04 54';

  /* Paramètres de campagne : ceux de la page, sinon ceux de la page précédente du site */
  function campagne() {
    var q = new URLSearchParams(window.location.search);
    if (!q.get('utm_source') && document.referrer.indexOf(window.location.origin) === 0) {
      try { q = new URL(document.referrer).searchParams; } catch (e) { /* adresse illisible */ }
    }
    return q;
  }
  function cookie(n) {
    var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)');
    return m ? decodeURIComponent(m[1]) : '';
  }
  function accordPub() { return !!(window.somneaHasAdsConsent && window.somneaHasAdsConsent()); }
  function valeur(f, nom) { var c = f.elements[nom]; return c ? String(c.value || '').trim() : ''; }

  var REGLES = {
    prenom: [function (v) { return v.length > 0; }, 'Merci d\'indiquer votre prénom.'],
    nom: [function (v) { return v.length > 0; }, 'Merci d\'indiquer votre nom.'],
    telephone: [function (v) { return v.replace(/\D/g, '').length >= 9; }, 'Merci de vérifier votre numéro de téléphone.'],
    email: [function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, 'Merci de vérifier votre adresse e-mail.']
  };

  /* Signale les champs à corriger ; renvoie true si tout est bon */
  function verifier(f) {
    var message = '', premier = null;
    Object.keys(REGLES).forEach(function (nom) {
      var champ = f.elements[nom];
      if (!champ) return;
      var bon = !!REGLES[nom][0](valeur(f, nom));
      champ.classList.toggle('rx-faux', !bon);
      champ.setAttribute('aria-invalid', bon ? 'false' : 'true');
      if (!bon && !premier) { premier = champ; message = REGLES[nom][1]; }
    });
    erreur(f, message);
    if (premier) premier.focus();
    return !premier;
  }
  function erreur(f, texte) {
    var z = f.querySelector('.rx-erreur');
    z.textContent = texte;
    z.hidden = !texte;
  }

  /* Renvoie une promesse « true » si au moins un des deux envois a abouti */
  function envoyer(fiche, courriel) {
    var a = fetch(SUIVI, {
      method: 'POST', mode: 'cors', keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(fiche)
    }).then(function (r) { return r.ok; });
    var c = window.somneaVersCrm ? window.somneaVersCrm(fiche) : Promise.resolve(false);
    courriel.access_key = CLE_MAIL;
    var b = fetch(MAIL, {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(courriel)
    }).then(function (r) { return r.json(); }).then(function (d) { return !!d.success; });
    return Promise.all([a, b, c].map(function (p) { return p.catch(function () { return false; }); }))
      .then(function (res) { return res[0] || res[1] || res[2]; });
  }

  function occuper(btn, texte) { btn.dataset.libelle = btn.dataset.libelle || btn.innerHTML; btn.disabled = true; btn.textContent = texte; }
  function liberer(btn) { btn.disabled = false; if (btn.dataset.libelle) btn.innerHTML = btn.dataset.libelle; }

  /* ---------- Rappel express (accueil) ---------- */
  function brancher(rappel) { rappel.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!verifier(rappel)) return;
    var btn = rappel.querySelector('button[type=submit]'), q = campagne(), consent = accordPub();
    var prenom = valeur(rappel, 'prenom'), nom = valeur(rappel, 'nom');
    var evenement = 'lead-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    var robot = rappel.elements.botcheck.checked;
    var crm = window.somneaCrm || null;   /* arrivé par un SMS ou un e-mail : origine notée, rien envoyé à Meta */
    occuper(btn, 'Envoi en cours…');
    envoyer({
      prenom: prenom, nom: nom, email: valeur(rappel, 'email'), telephone: valeur(rappel, 'telephone'),
      spe: 'general', source: crm ? crm.channel + '_rappel' : (rappel.dataset.source || 'accueil_rappel'),
      utm_campaign: crm && crm.campaign ? crm.campaign : (q.get('utm_campaign') || ''), utm_content: q.get('utm_content') || '', utm_source: q.get('utm_source') || '',
      consent_ads: consent, event_id: crm ? '' : evenement,
      fbp: consent ? cookie('_fbp') : '', fbc: consent ? cookie('_fbc') : '', botcheck: robot
    }, {
      subject: '🔔 Demande de RAPPEL (' + (rappel.dataset.sujet || 'accueil') + ') — ' + prenom + ' ' + nom,
      from_name: prenom + ' ' + nom, botcheck: robot,
      prenom: prenom, nom: nom, telephone: valeur(rappel, 'telephone'), email: valeur(rappel, 'email'),
      source: 'Accueil du site' + (q.get('utm_source') ? ' · ' + q.get('utm_source') : '')
    }).then(function (ok) {
      liberer(btn);
      if (!ok) { erreur(rappel, 'L\'envoi n\'a pas abouti. Réessayez ou appelez-nous au ' + APPELER + '.'); return; }
      if (window.somneaTrack) window.somneaTrack('Lead', { content_name: 'Rappel accueil' }, evenement);
      (window.dataLayer = window.dataLayer || []).push({ event: 'accueil_lead' });
      rappel.querySelector('.rx-merci').textContent = 'Merci ' + prenom + ', c\'est noté !';
      rappel.classList.add('envoye');
    });
  }); }
  [].forEach.call(document.querySelectorAll('form.rx-form'), brancher);
})();
