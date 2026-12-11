/* Chaque demande de rappel est aussi enregistrée dans le CRM Somnéa.
 * La clé ci-dessous est publique par conception : elle permet d'envoyer une demande, pas de lire les fiches. */
(function () {
  'use strict';
  var ADRESSE = 'https://xwgshcuawechxtgyhumz.supabase.co/rest/v1/rpc/site_request';
  var CLE = 'sb_publishable_ck_Q-uimRQ4oHIiI62TSvw_KwOI6AFi';

  /* Renvoie une promesse « true » si le CRM a reçu la demande ; n'échoue jamais */
  window.somneaVersCrm = function (fiche) {
    try {
      var copie = {}, k;
      for (k in fiche) if (k !== 'fbp' && k !== 'fbc') copie[k] = fiche[k];
      if (!copie.utm_source) copie.utm_source = new URLSearchParams(window.location.search).get('utm_source') || '';
      return fetch(ADRESSE, {
        method: 'POST', mode: 'cors', keepalive: true,
        headers: { 'apikey': CLE, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p: copie })
      }).then(function (r) { return r.ok; }, function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  };
})();
