<p align="center">
  <img src="https://raw.githubusercontent.com/bandigital/bandigital/main/assets/logo.svg" width="96" alt="BAN Digital logo">
</p>

<h1 align="center">BAN Digital website</h1>
<p align="center">Source of the BAN Digital studio site, in English and Russian.</p>

<p align="center">
  <a href="https://bandigital.github.io/bandigital-website/">English</a> ·
  <a href="https://bandigital.github.io/bandigital-website/ru/">Русский</a>
</p>

## About

One page with services, three live demos, the work process and a contact form:

- 3D Viewer: apartment cutaway and chair configurator ([repo](https://github.com/bandigital/3d-viewer))
- Weather App: opens with New York, any city from the bar at the bottom ([repo](https://github.com/bandigital/weather-app))
- Dentition Viewer: 3D teeth and gums with health states ([repo](https://github.com/bandigital/dentition-viewer))

The intro animation plays once per browser session. Visitors with a Russian browser land on `/ru/`; the EN/RU switch in the top right corner remembers their choice. Without JavaScript the page still shows all content.

## Editing

Both pages are generated from one template, so the languages never drift apart:

```
src/page.html   layout with {{placeholders}}
src/i18n.mjs    the English and Russian texts
build.mjs       writes index.html and ru/index.html
```

Change the template or the texts, then run:

```bash
node build.mjs
```

Do not edit `index.html` or `ru/index.html` by hand. The build stops if a text is missing in either language.

## Run locally

```bash
git clone https://github.com/bandigital/bandigital-website.git
cd bandigital-website
python -m http.server 8000   # then open http://localhost:8000
```

## Structure

```
index.html, ru/index.html   generated pages
style.css                   styles
script.js                   intro, menu, language choice, demos on touch screens, contact form
assets/                     logo and social preview image
```

## Contact

BAN Digital, Breaking All Norms
[bandigital.xyz](https://www.bandigital.xyz) · [bandigital1@gmail.com](mailto:bandigital1@gmail.com)
