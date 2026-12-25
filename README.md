# cherylfang.com

Personal research site of Cheryl (Wan-Chun) Fang, built with [Astro](https://astro.build) and published on GitHub Pages. Every push to `main` runs the tests and, if they pass, publishes the site.

## Changing the content

All the words live in `src/data/`. You never need to touch the layout to change them.

| What | File |
| --- | --- |
| Name, headline, programme, advisor, short bio, "Currently exploring", contact links, photo | `src/data/profile.json` |
| The three research themes | `src/data/themes.json` |
| Design work cards (title, role, years, outcome, image) | `src/data/projects.json` |
| Education and industry rows | `src/data/experience.json` |
| Publications | `src/data/publications.json` |
| Research studies | `src/data/studies.json` |

**Rule for facts about past work:** keep them as the original source says. Use the same numbers, the same roles ("intern" stays "intern") and "we" where it was a team.

### Rewrite "Currently exploring"

Edit `currentlyExploring` in `profile.json`. Leave it as `""` to hide the line.

### Add your CV

1. Put the PDF in `public/`, for example `public/cheryl-fang-cv.pdf`.
2. In `profile.json`, set `"cv": "/cheryl-fang-cv.pdf"`.

A **CV** link then appears in the menu and the contact strip.

### Add a publication

Add an entry to `src/data/publications.json`. The **Publications** section and its menu link appear by themselves once there is at least one entry, and "Wan-Chun Fang" is bolded in the author list.

```json
[
  {
    "id": "fang-2027-example",
    "title": "Your paper title",
    "authors": ["Wan-Chun Fang", "Anastasia Kouvaras Ostrowski"],
    "year": 2027,
    "venue": "Conference or journal name",
    "type": "peer-reviewed",
    "status": "",
    "links": { "pdf": "https://…", "doi": "https://doi.org/…" }
  }
]
```

`type` is one of `peer-reviewed`, `preprint`, `poster`, `workshop` or `essay`. Write authors exactly as on the paper.

### Add a study

Add an entry to `src/data/studies.json` with `id`, `title`, `question`, `methods` (a list), `status` and `summary`. The **Selected research** section and its menu link then appear.

### ORCID, Google Scholar, photo

- **ORCID and Google Scholar:** set `orcid` and `googleScholar` in `profile.json` to the full profile URLs. Each one shows up only once it's set.
- **Photo:** the photo beside the intro is `public/images/cheryl-headshot.jpg`. To change it, replace that file, or set `"photo"` in `profile.json` to another image. It's stretched to the height of the intro text, so a portrait photo works best.

### Design work cards

Each entry in `src/data/projects.json` is one card. Put its image in `public/images/` (16:10 works best), and set `image` and `imageAlt`. If you add `"link": "https://…"`, the whole card becomes a link.

### Visitor counts (GoatCounter)

1. Create a free account at goatcounter.com. Pick a code, for example `cherylfang`.
2. Set `"goatcounter": "cherylfang"` in `profile.json`.

GoatCounter sets no cookies, so the site needs no cookie banner.

If you try to build with a typo or a missing field in any of these files, the build stops and names the field, so a broken page is never published.

## Working on the site

```sh
npm install
npm run dev        # preview at http://localhost:4321 while editing
npm run build      # builds into dist/
npm test           # builds the site and runs the browser tests
```

The tests check what visitors see:

- both names and the advisor link
- the hidden sections staying hidden until they have content, and appearing once they do
- the four design-work cards, the one-line experience rows and the photo matching the intro height
- links
- accessibility, with no serious axe issues
- phone width (360px)
- the reduced-motion setting
- search and social metadata
- no cookies

`tests/fixtures/` holds sample data used only by the tests. It never appears on the live site.

## The logo

`brand/cheryl-mark-original.png` is the original mark from the design system. The site uses scaled-down copies of it in `public/images/`. Never redraw, recolour or crop it. When the official SVG is ready, swap it in for those copies.

The logo wobbles softly when hovered or tapped. The wobble switches off for visitors who've set their device to reduce motion.

## Publishing on cherylfang.com (one-time setup)

1. Create an empty repository on GitHub, push this folder to it, and go to **Settings → Pages → Source: GitHub Actions**.
2. In **Settings → Pages → Custom domain**, enter `cherylfang.com`. The `public/CNAME` file already contains it.
3. At your domain registrar, point `cherylfang.com` at GitHub Pages: four `A` records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a `CNAME` record for `www` pointing to `<your-github-username>.github.io`. Remove the old Webflow records.
4. Once GitHub shows the domain as verified, tick **Enforce HTTPS**.

Note: cherylfang.com currently serves the old Webflow site. Step 3 replaces it.
