# personal-site

Website to host all of my projects and writing.

## Running Locally

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)

### Installation

```bash
npm install
```

### Development

Start the local development server with live reload:

```bash
npm start
```

The site will be available at `http://localhost:8080`.

### Build

Generate the static site for production:

```bash
npm run build
```

Output will be in the `_site/` directory.

## Writing

### Adding a new essay

1. Create a Markdown file in one of the folders under `src/essays/`:

   ```
   src/essays/ideas/my-new-essay.md
   ```

2. Start it with front matter:

   ```markdown
   ---
   title: "My New Essay"
   date: 2026-12-05
   ---

   The essay starts here…
   ```

3. Preview it with `npm start`, then commit and push to `main`. Cloudflare Pages deploys it automatically.

The newest essay appears at the top of the homepage under **Latest** and in the **Writing** list. Reading time is calculated automatically.

### What the folders do

`book-reviews/`, `ideas/`, `memories/` and `stories/` control three things:

- **The URL.** `src/essays/ideas/my-new-essay.md` is published at `/essays/ideas/my-new-essay/`. The filename becomes the end of the URL, so renaming or moving a file changes its link.
- **A default tag.** Every post in a folder gets that folder's tag (e.g. `ideas`) from the folder's JSON file.
- **The old category page.** `/essays/ideas/` lists that folder's posts. It's kept so old links still work.

Essays must be inside one of these folders. A file placed directly in `src/essays/` won't appear in the lists.

### Tags

Add more tags in the front matter. They are combined with the folder's tag:

```markdown
---
title: "My New Essay"
date: 2026-12-05
tags: [love, new york]
---
```

Each tag gets its own page at `/topics/<tag>/` and appears under **Topics** on the homepage. No other setup is needed.

- Keep tags lowercase. `Love` and `love` would be different tags with the same URL, which breaks the build.
- Don't use the tags `essay`, `essays`, `topics` or `all`. The site uses those names internally.

### Adding a new folder

To add a category like `poems/`:

1. Create `src/essays/poems/`.
2. Add `src/essays/poems/poems.json`. The filename must match the folder name exactly:

   ```json
   {
     "layout": "essay.njk",
     "tags": ["essay", "poems"]
   }
   ```

Without that file, posts in the folder still appear on the site but don't get the folder's tag.

### Optional front matter

- `nextEssay: "/essays/stories/the-noise-part-2/"` adds a "Continue reading →" link at the end, for multi-part pieces.
