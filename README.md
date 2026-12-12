# Harshith Anilkumar – Portfolio

Personal portfolio site: Power BI Data Analyst, FP&A reporting, KPI development and data modelling.

**Live site:** https://aharshith3.github.io

[![Deploy](https://github.com/aharshith3/aharshith3.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/aharshith3/aharshith3.github.io/actions/workflows/deploy.yml)

## How it deploys

Every push to `main` runs `.github/workflows/deploy.yml`, which:

1. checks that every image, stylesheet and script the page uses exists,
2. copies the site into `_site/`,
3. publishes it to GitHub Pages.

Pull requests run the check only, without deploying.

## Structure

```
index.html                 page content
css/style.css              styles
js/main.js                 What-If slider and certificate gallery
assets/certificates/       full-size certificates
assets/certificates/thumbs thumbnails used in the gallery
```

## Adding a certificate

1. Put the full image in `assets/certificates/` and a smaller copy (about 640px wide, `.jpg`) in `assets/certificates/thumbs/` with the same name.
2. Add an entry to the `CERTS` list in `js/main.js`.
3. Push to `main`.
