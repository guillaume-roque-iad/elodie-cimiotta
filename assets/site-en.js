/*
 * Elodie Cimiotta — script central du site (consentement RGPD/CNIL, GA4, Metricool, formulaires).
 * Remplace les blocs dupliqués sur les 30 pages (audit SEO+GEO round 13).
 *
 * Règles de consentement strictes :
 *  - aucun script Google n'est chargé tant que l'utilisateur n'a pas cliqué "Accepter" ;
 *  - un refus (ou une absence de choix) ne déclenche aucune requête vers Google Analytics ;
 *  - le choix expire au bout de 6 mois (RGPD/CNIL) ;
 *  - le retrait du consentement supprime les cookies GA4 accessibles et coupe le suivi immédiatement.
 */
(function () {
  'use strict';

  var GA_ID = 'G-3NJTVP8D34';
  var CONSENT_KEY = 'elodie_cookie_consent_v2';
  var SIX_MONTHS_MS = 182 * 24 * 60 * 60 * 1000;
  var gaLoaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  // Consent Mode v2 : état par défaut refusé tant qu'aucun choix n'est appliqué.
  gtag('consent', 'default', {
    'analytics_storage': 'denied',
    'ad_storage': 'denied',
    'ad_user_data': 'denied',
    'ad_personalization': 'denied',
    'wait_for_update': 500
  });

  function readConsent() {
    try {
      var raw = localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (!obj || !obj.value || !obj.expiresAt) return null;
      if (Date.now() > obj.expiresAt) {
        localStorage.removeItem(CONSENT_KEY);
        return null;
      }
      if (obj.value === 'accepted' && obj.metricool !== true) return null;
      return obj;
    } catch (e) { return null; }
  }

  function writeConsent(value) {
    var now = Date.now();
    var obj = { value: value, metricool: value === 'accepted', timestamp: now, expiresAt: now + SIX_MONTHS_MS };
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(obj)); } catch (e) {}
    return obj;
  }

  function deleteGaCookies() {
    var parts = document.cookie ? document.cookie.split(';') : [];
    var names = parts.map(function (c) { return c.trim().split('=')[0]; });
    names.forEach(function (n) {
      if (n === '_ga' || n === '_gid' || n === '_gat' || /^_ga_/.test(n)) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + location.hostname;
      }
    });
  }

  // Le script GA4 n'est jamais présent dans le HTML statique : il n'est injecté
  // qu'après un clic explicite sur "Accepter" (ou un choix "accepté" déjà valide).
  function loadGA() {
    if (gaLoaded) return; // garde anti double-initialisation
    gaLoaded = true;
    gtag('consent', 'update', {
      'analytics_storage': 'granted',
      'ad_storage': 'denied',
      'ad_user_data': 'denied',
      'ad_personalization': 'denied'
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, { 'anonymize_ip': true });
  }

  var metricoolStarted = false;
  function loadMetricool() {
    if (metricoolStarted) return;
    metricoolStarted = true;
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://tracker.metricool.com/resources/be.js';
    script.onload = function () {
      var consent = readConsent();
      if (consent && consent.value === 'accepted' &&
          window.beTracker && typeof window.beTracker.t === 'function') {
        window.beTracker.t({ hash: '69dd8195e56b2a1ce0ea0f03e2433de1' });
      }
    };
    document.head.appendChild(script);
  }

  function applyConsent(choice) {
    if (choice === 'accepted') {
      loadGA();
      loadMetricool();
    } else {
      gtag('consent', 'update', { 'analytics_storage': 'denied' });
      deleteGaCookies();
    }
  }

  // Fonction centrale d'envoi d'événement : reste inactive sans consentement
  // ou tant que GA4 n'a pas été chargé.
  function trackEvent(name, params) {
    var c = readConsent();
    if (!c || c.value !== 'accepted' || !gaLoaded) return;
    gtag('event', name, params || {});
  }
  window.ElodieAnalytics = { trackEvent: trackEvent };

  function bindAutoTracking() {
    document.querySelectorAll('a[href^="tel:+33"]').forEach(function (a) {
      a.addEventListener('click', function () { trackEvent('click_phone_fr'); });
    });
    document.querySelectorAll('a[href^="tel:+34"]').forEach(function (a) {
      a.addEventListener('click', function () { trackEvent('click_phone_es'); });
    });
    document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
      a.addEventListener('click', function () { trackEvent('click_email'); });
    });
    document.querySelectorAll('a[href*="/en/property-valuation-quarante-saint-chinian"]').forEach(function (a) {
      a.addEventListener('click', function () { trackEvent('click_estimation_fr'); });
    });
    document.querySelectorAll('a[href*="/en/property-valuation-roses"]').forEach(function (a) {
      a.addEventListener('click', function () { trackEvent('click_estimation_es'); });
    });
    document.querySelectorAll('a[href*="/en/sell-property-costa-brava"], a[href*="/en/estate-agent-roses"], a[href*="/en/property-valuation-roses"]').forEach(function (a) {
      a.addEventListener('click', function () { trackEvent('click_es_pages'); });
    });
  }

  // ---------- Bandeau de consentement ----------
  function initConsentBanner() {
    function hideBanner() {
      var b = document.getElementById('ccBanner');
      if (b) b.remove();
    }
    function showBanner() {
      if (document.getElementById('ccBanner')) return;
      var b = document.createElement('div');
      b.id = 'ccBanner';
      b.setAttribute('role', 'dialog');
      b.setAttribute('aria-label', 'Cookie preferences');
      b.innerHTML =
        '<p>Allow Google Analytics and Metricool to measure visits? <a href="/en/legal-and-privacy#rgpd">Privacy policy</a></p>' +
        '<div><button type="button" id="ccRefuse">Decline</button>' +
        '<button type="button" id="ccAccept">Accept</button></div>';
      document.body.appendChild(b);
      document.getElementById('ccAccept').addEventListener('click', function () {
        writeConsent('accepted');
        applyConsent('accepted');
        hideBanner();
      });
      document.getElementById('ccRefuse').addEventListener('click', function () {
        writeConsent('refused');
        applyConsent('refused');
        hideBanner();
      });
    }
    function ensureManageLink() {
      if (document.getElementById('ccManage')) return;
      var a = document.createElement('a');
      a.id = 'ccManage';
      a.href = '#';
      a.textContent = 'Cookies';
      a.setAttribute('aria-label', 'Manage cookie preferences');
      a.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99998;background:rgba(60,74,95,.9);color:#fff;font-family:Montserrat,Helvetica,Arial,sans-serif;font-size:11px;font-weight:600;padding:6px 12px;border-radius:999px;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.15)';
      a.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
      (document.querySelector('footer') || document.body).appendChild(a);
    }
    var c = readConsent();
    if (c) { applyConsent(c.value); } else { showBanner(); }
    ensureManageLink();
  }

  // ---------- Formulaires de contact / estimation (sécurisés, POST) ----------
  var GENERIC_ERROR = "We could not send your request. Check the form or contact Élodie directly.";
  // Codes machine renvoyés par le serveur pour lesquels on ne doit JAMAIS afficher le
  // détail brut (ex. FORM_REJECTED = antispam) : on retombe toujours sur un message
  // générique, sans jamais révéler le mécanisme de rejet.
  var SILENT_ERROR_CODES = { FORM_REJECTED: true };

  function showFormError(errBox, message) {
    if (!errBox) return;
    var p = errBox.querySelector('p') || errBox;
    if (message && p !== errBox) { p.textContent = message; }
    errBox.style.display = 'block';
  }

  function resolveErrorMessage(data) {
    var code = data && data.error;
    if (!code || SILENT_ERROR_CODES[code]) return GENERIC_ERROR;
    if (code === 'Merci de patienter avant un nouvel envoi.') return 'Please wait a moment before trying again.';
    if (code === 'Choisissez le pays du bien (France ou Espagne).') return 'Select France or Spain for the property location.';
    if (code === 'Adresse email invalide.') return 'Enter a valid email address.';
    if (typeof code === 'string' && code.includes('longueur maximale')) return 'One of the fields is too long. Shorten it and try again.';
    return GENERIC_ERROR;
  }

  function initSecureForm(cfg) {
    var f = document.getElementById(cfg.formId);
    if (!f) return;
    var info = f.querySelector('#seller-info');
    var country = f.elements.pays;
    var project = f.elements.projet;
    if (country && project) {
      function updateOrientation() {
        var sale = project.value === 'Vendre mon bien' || project.value === 'Estimer mon bien';
        var other = country.querySelector('[value="Autre"]');
        if (sale && country.value === 'Autre') country.value = '';
        other.hidden = other.disabled = sale;
        country.required = sale;
        if (info) info.hidden = !(sale && country.value === 'France');
      }
      f.addEventListener('change', updateOrientation);
      window.addEventListener('pageshow', updateOrientation);
      updateOrientation();
    }
    // Le formulaire conserve les champs et le point de contact existants.
    var criteria = f.querySelector('.ec-criteria');
    if (criteria && project && country) {
      function syncCriteria() {
        var buy = project.value === 'Acheter un bien';
        var value = (project.value === 'Estimer mon bien' || project.value === 'Vendre mon bien') && country.value === 'Espagne';
        criteria.hidden = !(buy || value);
        criteria.disabled = criteria.hidden;
        var legend = criteria.querySelector('legend');
        legend.textContent = buy ? legend.dataset.buy : legend.dataset.sell;
        criteria.querySelector('label[data-buy]').hidden = !buy;
        criteria.querySelector('label[data-sell]').hidden = !value;
        criteria.querySelector('#ec-max').disabled = !buy;
        criteria.querySelector('#ec-size').disabled = !value;
      }
      f.addEventListener('change', syncCriteria);
      window.addEventListener('pageshow', syncCriteria);
      document.querySelectorAll('a[data-search],a[data-value]').forEach(function (a) {
        a.addEventListener('click', function () {
          project.value = a.hasAttribute('data-search') ? 'Acheter un bien' : 'Estimer mon bien';
          country.value = a.dataset.search || a.dataset.value || '';
          project.dispatchEvent(new Event('change', {bubbles:true}));
        });
      });
      syncCriteria();
    }
    function projectMessage(message) {
      if (!criteria || criteria.hidden) return message;
      var rows = [];
      criteria.querySelectorAll('input').forEach(function(input) {
        if (!input.disabled && input.value.trim()) rows.push(input.parentElement.textContent.trim() + ' : ' + input.value.trim());
      });
      return rows.concat(message).join('\n').trim();
    }
    var renderedAt = Date.now();
    var btn = f.querySelector('.fsub');
    var originalLabel = btn ? btn.textContent : '';
    var submitting = false;

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      // Garde anti-double-soumission : posée en tout premier, avant toute
      // autre logique, pour bloquer un double clic / double "submit" même si
      // le rendu du bouton désactivé n'a pas encore été peint par le navigateur.
      if (submitting) return;

      var errBox = document.getElementById(cfg.errorId);
      if (errBox) errBox.style.display = 'none';

      var get = function (name) {
        var el = f.querySelector('[name=' + name + ']');
        return el ? el.value : '';
      };

      var nom = (get('nom') || '').trim();
      var email = (get('email') || '').trim();
      if (!nom || !email) {
        showFormError(errBox, 'Enter your name and email address.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError(errBox, 'Enter a valid email address.');
        return;
      }

      submitting = true;
      if (btn) { btn.textContent = 'Sending…'; btn.disabled = true; }

      var payload = {
        nom: nom,
        email: email,
        telephone: get('telephone'),
        ville: get('ville'),
        pays: get('pays'),
        projet: get('projet'),
        message: projectMessage(get('message')),
        page_origine: get('page_origine') || window.location.href,
        site_web: get('site_web'), // honeypot : transmis au serveur, jamais enregistré ni envoyé par email
        rendered_at: renderedAt
      };

      var failure = info && !info.hidden ? {
        en: 'We could not send your request. Call Guillaume Roque on +33 6 62 10 83 96.',
        fr: 'Envoi impossible. Contactez Guillaume Roque au +33 6 62 10 83 96.',
        es: 'No se ha podido enviar. Llame a Guillaume Roque al +33 6 62 10 83 96.',
        ca: 'No s’ha pogut enviar. Truqui a Guillaume Roque al +33 6 62 10 83 96.'
      }[document.documentElement.lang] : null;
      if (payload.message.length > 5000) {
        submitting = false;
        if (btn) { btn.textContent = originalLabel; btn.disabled = false; }
        showFormError(errBox, {en:"Shorten your message and search criteria to 5,000 characters in total.",fr:"Raccourcissez votre message et vos critères à 5 000 caractères.",es:"Reduzca el mensaje y los criterios a 5.000 caracteres.",ca:"Escurci el missatge i els criteris a 5.000 caràcters."}[document.documentElement.lang]);
        return;
      }
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { ok: res.ok, status: res.status, data: data };
        });
      }).then(function (r) {
        submitting = false;
        if (r.ok && r.data && r.data.success) {
          f.style.display = 'none';
          var okBox = document.getElementById(cfg.successId);
          if (okBox) okBox.style.display = 'block';
          // GA4 : uniquement après un vrai succès serveur ET consentement accordé.
          trackEvent('generate_lead', { form_location: window.location.pathname, projet: payload.projet });
        } else {
          // Le bouton est toujours réactivé et une nouvelle tentative reste possible,
          // y compris après un rejet antispam silencieux (jamais révélé à l'utilisateur).
          if (btn) { btn.textContent = originalLabel; btn.disabled = false; }
          showFormError(errBox, (r.status >= 500 && failure) || resolveErrorMessage(r.data));
        }
      }).catch(function () {
        submitting = false;
        if (btn) { btn.textContent = originalLabel; btn.disabled = false; }
        showFormError(errBox, failure || GENERIC_ERROR);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindAutoTracking();
    initConsentBanner();
    initSecureForm({ formId: 'fme', successId: 'fse', errorId: 'ferr' });
    initSecureForm({ formId: 'fme-estim', successId: 'fse-estim', errorId: 'ferr-estim' });

    var po = document.querySelector('#fme-estim [name=page_origine]');
    if (po) po.value = window.location.href;
  });
})();
