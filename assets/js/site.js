/*
 * Cyber-Guard Enterprise site script: analytics consent and the contact form.
 *
 * Analytics: nothing is requested from Google until the visitor allows it.
 * Consent Mode v2 starts with everything denied; only analytics_storage is
 * ever granted. Form contents are never sent to Google.
 */
(function () {
  'use strict';

  var GA_ID = 'G-DE8BS3PC3W';
  var CONSENT_KEY = 'cge-consent';

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  function readConsent() {
    try {
      return window.localStorage.getItem(CONSENT_KEY);
    } catch (error) {
      return null;
    }
  }

  function writeConsent(value) {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch (error) {
      /* Private mode: the choice lasts for this page view only. */
    }
  }

  var analyticsLoaded = false;

  function loadAnalytics() {
    window['ga-disable-' + GA_ID] = false;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (analyticsLoaded) {
      return;
    }
    analyticsLoaded = true;
    gtag('js', new Date());
    gtag('config', GA_ID);
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(script);
  }

  function stopAnalytics() {
    window['ga-disable-' + GA_ID] = true;
    gtag('consent', 'update', { analytics_storage: 'denied' });
    var host = window.location.hostname;
    document.cookie.split(';').forEach(function (cookie) {
      var name = cookie.split('=')[0].trim();
      if (name.indexOf('_ga') === 0) {
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + host;
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + host;
      }
    });
  }

  function applyConsent(value) {
    if (value === 'granted') {
      loadAnalytics();
    } else {
      stopAnalytics();
    }
  }

  function track(eventName, params) {
    if (readConsent() === 'granted' && analyticsLoaded) {
      gtag('event', eventName, params || {});
    }
  }

  function initConsent() {
    var bar = document.getElementById('consent');
    if (!bar) {
      return;
    }

    var stored = readConsent();
    /* A browser-level opt-out (Global Privacy Control) counts as a decline. */
    var optedOut = navigator.globalPrivacyControl === true;

    if (stored === 'granted' && !optedOut) {
      loadAnalytics();
    } else if (stored !== 'denied' && !optedOut) {
      bar.hidden = false;
    }

    bar.addEventListener('click', function (event) {
      var button = event.target.closest('[data-consent]');
      if (!button) {
        return;
      }
      var value = button.getAttribute('data-consent');
      writeConsent(value);
      applyConsent(value);
      bar.hidden = true;
    });

    document.querySelectorAll('[data-consent-open]').forEach(function (opener) {
      opener.addEventListener('click', function () {
        bar.hidden = false;
        var first = bar.querySelector('button');
        if (first) {
          first.focus();
        }
      });
    });
  }

  function initForm() {
    var form = document.getElementById('contact-form');
    var status = document.getElementById('form-status');
    if (!form || !status || !window.fetch || !window.FormData) {
      /* Without this script the form still posts normally to the endpoint. */
      return;
    }

    var button = form.querySelector('button[type="submit"]');
    var buttonLabel = button.textContent;
    var mail = 'contact@cyber-guard.com';

    function validate() {
      var firstInvalid = null;
      form.querySelectorAll('input[required], textarea[required]').forEach(function (field) {
        var ok = field.checkValidity();
        field.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !firstInvalid) {
          firstInvalid = field;
        }
      });
      return firstInvalid;
    }

    form.addEventListener('input', function (event) {
      if (event.target.getAttribute('aria-invalid') === 'true' && event.target.checkValidity()) {
        event.target.setAttribute('aria-invalid', 'false');
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var firstInvalid = validate();
      if (firstInvalid) {
        status.textContent = 'Please fill in your name, a valid work email and the process you have in mind.';
        firstInvalid.focus();
        return;
      }

      button.disabled = true;
      button.textContent = 'Sending';
      status.textContent = '';

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error('Form endpoint answered ' + response.status);
          }
          form.reset();
          status.textContent = 'Message sent. We will get back to you within 24 to 48 hours.';
          track('generate_lead', { form_id: 'contact' });
        })
        .catch(function () {
          status.textContent = 'The message could not be sent. Please email ' + mail + ' instead.';
        })
        .then(function () {
          button.disabled = false;
          button.textContent = buttonLabel;
        });
    });
  }

  function init() {
    initConsent();
    initForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
