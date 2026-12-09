# Practice — Violin Practice Archive

A minimalist printed concert-poster website for logging violin repertoire, etudes, scales, handwritten practice notes, and embedded YouTube recordings.

---

## 1. Updating Entries from a Spreadsheet (Recommended)

Keep your pieces in `practice.csv` using Excel, Google Sheets, or Apple Numbers:

| Column | Required | Example |
| --- | --- | --- |
| `composer` | Yes | `Johann Sebastian Bach` or `久石譲` |
| `bookTitle` | No | `Sonatas & Partitas, BWV 1001–1006` (leave blank for standalone pieces) |
| `title` | Yes | `Partita No. 2 in D Minor — Allemanda` |
| `category` | Yes | `Repertoire`, `Etude`, or `Scales` |
| `learnedDate` | No | `2026`, `2026-04`, or `2026-04-15` (also accepts `/` or `.`) |
| `youtubeUrl` | No | `https://www.youtube.com/watch?v=...` |
| `comment` | No | `Let the harmonic bass notes breathe.` |

Then run the converter command to generate `src/data/practice.json`:

```bash
npm run import-csv
```

You can also point it at any exported CSV file:

```bash
npm run import-csv -- path/to/my-pieces.csv
```

Commit and push `src/data/practice.json` (and optionally `practice.csv`) to `main`—GitHub Actions will automatically rebuild and update your live site.

---

## 2. Deploy to GitHub Pages (One-Time Setup)

1. Push this project to a GitHub repository on the `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Every push to `main` automatically deploys to `https://<your-username>.github.io/<repo-name>/`.
