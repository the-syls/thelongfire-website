# The Long Fire website

Production starter for **thelongfire.ca**.

## Run locally

From this directory:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Current status

- Responsive homepage based on the approved Long Fire dark archive / firelight direction.
- Episodes, Tome, On the Log, About and Send a Raven sections.
- Sample episode page.
- Mobile navigation and sticky header.
- No DNS changes required. `thelongfire.ca` can remain pointed at Substack during development.

## Before launch

Replace the temporary `LF` medallion with the final Long Fire avatar/logo, add the real IM FELL English webfont files or a permitted hosted source, connect final social/platform URLs, add real episode/Tome content, set up contact/newsletter integration, add RSS/sitemap/robots/social cards, legal/privacy/affiliate disclosure pages, analytics if desired, and deploy.

## Sync The Tome from Substack

The Tome feed is stored in `assets/data/tome.json`. To refresh it from The Long Fire Substack RSS feed, run this from the project root while online:

```bash
python scripts/sync_substack.py
```

The script uses only Python's standard library and currently keeps the 12 most recent Substack posts. The homepage automatically displays **up to the newest three**; if only one or two posts exist, it shows only those posts. `/tome/` displays the full synced set.

### Automatic daily sync

`.github/workflows/sync-tome.yml` runs the same sync once per day on GitHub Actions. If Substack has a new post, the workflow updates `assets/data/tome.json`, commits the change, and pushes it back to the repository. If nothing changed, it does nothing.

The workflow can also be run manually from the **Actions** tab with **Run workflow**. It becomes active once this project is pushed to GitHub and GitHub Actions has permission to write to the repository. A connected static host can then redeploy automatically whenever that commit is pushed.


## Content model

- `assets/data/tome.json` is the permanent Tome archive. The homepage renders only the newest 3 entries; `/tome/` renders every stored entry.
- `scripts/sync_substack.py` merges current Substack RSS items into the permanent archive rather than replacing older entries.
- `assets/data/episodes.json` is the episode source. With no entries, the homepage and Episodes archive render intentional pre-launch placeholders. Add episode records later and both views populate automatically.


## Social / contact

The production footer now includes the confirmed Long Fire social/support accounts. The Send a Raven page is also in place. Its message form is intentionally disabled until a real contact email or form backend is selected; no placeholder address is being invented.


## Production metadata / footer (v8)

- Patreon has been removed from the public site for now.
- Footer links are split into **Around the Fire** (social/platform links) and **Support the Fire** (Ko-fi and Buy Me a Coffee).
- Social/support links use small monochrome brand marks beside the platform names.
- Added canonical URLs, Open Graph/Twitter sharing metadata, favicon/app icons, `robots.txt`, `sitemap.xml`, and `site.webmanifest`.
- The brand marks currently load from the Simple Icons CDN; their names remain visible if an icon fails to load.
