# Practice — Violin Practice Archive

A minimalist Swiss concert poster website for recording violin repertoire, etudes, scales, short practice comments, and embedded YouTube recordings.

---

## 1. Deploy to GitHub Pages (One-Time Setup)

1. Push this project to a GitHub repository (make sure the default branch is `main`).
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push any commit to `main` (or open the **Actions** tab and click **Deploy to GitHub Pages → Run workflow**).

Your site will build automatically and publish to `https://<your-username>.github.io/<repo-name>/`.

---

## 2. Quick Ways to Update `src/data/practice.json`

Every time you update `src/data/practice.json` and commit to `main`, GitHub Actions automatically rebuilds and updates your live website in ~30 seconds.

### Option A: Use the Hidden `#edit` Helper (No Hand-Typing JSON)
1. Open your live site with **`#edit`** added to the end of the URL (for example: `https://<your-username>.github.io/<repo-name>/#edit`).
2. Use the slide-over form to add, edit, or remove pieces and preview them immediately.
3. Click **Copy JSON** (or **Download File**).
4. On GitHub.com, open `src/data/practice.json`, click the pencil (**Edit**) icon, paste the updated JSON, and click **Commit changes**.

### Option B: Edit Directly on GitHub.com
Open `src/data/practice.json` on GitHub, click **Edit**, and add an entry to the array:

```json
{
  "id": "bach-04",
  "composer": "Johann Sebastian Bach",
  "bookTitle": "Sonatas & Partitas, BWV 1001–1006",
  "title": "Partita No. 2 in D Minor — Corrente",
  "category": "Repertoire",
  "learnedYear": 2026,
  "youtubeUrl": "https://www.youtube.com/watch?v=...",
  "comment": "Keep string crossings light in the upper half."
}
```

- Required fields: `id`, `composer`, `title`, `category` (`"Repertoire"`, `"Etude"`, or `"Scales"`).
- Optional fields: `bookTitle` (omit for standalone single pieces), `learnedYear`, `comment`, `youtubeUrl` (adds the red play button when included).
