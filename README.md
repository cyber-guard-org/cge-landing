# cge.ai

Static site for Cyber-Guard Enterprise. Plain HTML, CSS and one small script, no build step. Served as a DigitalOcean App Platform static site from the repository root (no build command, output directory `/`, error document `404.html`). The same app answers for cge.ai, cyber-guard.com and cyber-guard.co.uk; canonical links point to cge.ai.

## Files

- `index.html`: the landing page.
- `privacy.html`: privacy notice. Provisional: the retention period and the Formspree transfer safeguard are working values to confirm.
- `404.html`: not-found page (uses root-relative paths, so it expects the custom domain).
- `assets/css/site.css`: all styles. Colours come from `assets/img/cge.svg` (navy `#243261`, orange `#df7439`).
- `assets/js/site.js`: analytics consent and the contact form.
- `assets/fonts/`: Archivo variable font, self-hosted, SIL Open Font License (`OFL.txt`).

## Contact form

The form posts to Formspree (`action` on the form in `index.html`). With JavaScript it submits in place and shows the result under the button; without it the browser posts normally. The hidden `_gotcha` field is a honeypot for bots.

To change provider, replace the `action` URL. Any endpoint that accepts a form POST and answers JSON when asked (`Accept: application/json`) works without touching the script.

## Analytics

Google Analytics 4 (`GA_ID` in `assets/js/site.js`). Nothing is requested from Google until the visitor chooses "Allow analytics". Consent Mode v2 starts with every signal denied and only `analytics_storage` is ever granted. A `generate_lead` event fires after a confirmed form submission, with no form contents. Browsers that send Global Privacy Control are treated as declined.

## Local preview

```bash
python3 -m http.server 8080
```

## Partners

Partner logos are in `assets/img/partners/`: Dentons and the UN emblem from Wikimedia Commons, BRG from thinkbrg.com. They are the owners' trademarks; use needs each owner's permission.
