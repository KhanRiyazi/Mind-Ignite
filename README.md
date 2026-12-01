# Trainer Workspace · Become a Data Analyst, One Day at a Time

![Pages](https://img.shields.io/badge/GitHub%20Pages-live-1a73e8) ![Stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20vanilla%20JS-188038) ![License](https://img.shields.io/badge/license-MIT-f9ab00)

A single page website built by **Rizwan Ali**, STEM trainer in Lucknow. It does three jobs:

1. **Learning system:** a 90 day plan, a mind map and a library of hand-picked links for a beginner who wants to become a data analyst by learning by doing.
2. **Portfolio:** shows my GitHub projects, STEM work, blogs, videos and Kaggle work. The Google Sheet is the database.
3. **Trainer toolkit:** a STEM ladder from district to international, an entrepreneur path from PBL project to first venture, and a mentor popup for Internet AI and Agentic AI.

Live site: https://khanriyazi.in · GitHub: https://github.com/KhanRiyazi · LinkedIn: https://www.linkedin.com/in/rizwan-ali-389660156/ · Kaggle: https://www.kaggle.com/affiliatemath · YouTube: https://www.youtube.com/@ThisOne-007

## Pages
The side menu is three expandable buttons: **Baseline · Learn** (Home, Dream project, Day by day, Mind map, Library), **Midline · Practice** (Markets, Projects, Analytics) and **Endline · Prove and earn** (STEM, Founder path, Earn, Connect). The page you are on opens its section automatically. On phones the three buttons sit at the bottom and open a sheet of pages. The top bar is a thin strip with the logo, your phase and the theme toggle. There is no search box.

| Page | What it gives you |
|---|---|
| Home | Command-deck hero, the three phase cards (Baseline, Midline, Endline) with progress, your dream project card, profile and video, KPIs, top projects |
| **Dream project** | Seven plain questions (problem, who, solution, proof, next level, first earning idea) that build a live one-line pitch. Saved in your browser |
| **Day by day** | 90 day plan generated from the library. Start date, progress heatmap, streak, daily Learn / Do / Reflect tasks, weekly review |
| **Mind map** | 9 branches: Spreadsheets, Python, pandas, SQL, Statistics, Visualization, Projects, Career and **Certificates** (the five Google Career Certificates from Grow with Google India in a suggested order, tied to the 90 day plan, with a build task after each one). On phones the map becomes a tap list |
| **Library** | Courses, YouTube channels, blogs, practice sites, datasets, books. Filter by type, search by word |
| **Earn** | Learn → Earn: six ways to earn while learning, rate calculator, income tracker, proposal template. No income is guaranteed |
| **Markets lab** | Analyse any price CSV, SIP planner, IPO check, intraday position size, mutual fund search, IT-world companies and data, decision journal, and the embedded [MarketMind-AI](https://khanriyazi.github.io/MarketMind-AI/) app. Educational, not investment advice |
| Analytics | Repo KPIs, charts, weekly decisions, data sources |
| Entrepreneur path | 6 stages: problem, PBL project, dream project, user test, brand, first venture |
| STEM | Training tracks, STEM ladder (district, Uttar Pradesh, national, international), NEP 2020 notes |
| STEM (Endline) | Training tracks, a 6-level **project journey from class to school, district, state, national and international**, the STEM ladder, and NEP 2020 notes |
| 🧭 Mentor button | Next step, roadmap checklist, search helper, AI guides, daily duty checklist |

Progress is saved in your own browser (localStorage). Nothing is sent anywhere.

## Folders
| Path | Purpose |
|---|---|
| `index.html` | The whole website in one file, including the resource library (`const LIB`) |
| `apps-script/Code.gs`, `Editor.html` | Backend: tables, CRUD, GitHub sync, web API |
| `colab/Portfolio_Analytics.ipynb` | Joins GitHub, Blogger, YouTube, Drive, Keep and writes a Decisions sheet |
| `.github/workflows/pages.yml` | CI (tests) then CD (deploy to GitHub Pages) |
| `scripts/test.js`, `scripts/mobile.js`, `package.json` | The automated tests that CI runs |
| `.github/workflows/links.yml` | Weekly broken link check |
| `assets/`, `resume/` | Images and resume PDF |

## YouTube video (Home, profile card)
The profile card on Home shows your latest YouTube uploads where the resume button used to be. It loads only when someone presses play. The resume PDF is linked from the Connect page. Settings are near the top of the script in `index.html`:
```js
const YT_CHANNEL_ID = "UCeP-xj1MRUmon_7aL0VaUXg", YT_VIDEO_ID = "";
```
To pin one video instead of the latest uploads, open the video on YouTube, copy the 11 characters after `v=` in the address, and paste them between the quotes of `YT_VIDEO_ID`. Clear it to go back to latest uploads.

## Add a resource
Open `index.html`, search for `const LIB`, and add one row:
```js
["Title", "https://example.com", "video", 3, "Author"],
```
`kind` is video, blog, course, practice, data, book or tool. The number is the branch: 0 Spreadsheets, 1 Python, 2 pandas, 3 SQL, 4 Statistics, 5 Visualization, 6 Projects and data, 7 Career. The mind map, library and 90 day plan all update by themselves.

## How the 90 day plan works
Days are split across stages (10, 14, 14, 14, 10, 10, 12, 6). Each day picks a resource from that stage's branch, one build task, and a reflection. Every 7th day is a review day. Add more links to a branch and the plan gets more variety.

## Set up the Google Sheet database
1. Create a Google Sheet named **Portfolio RDBMS**.
2. **Extensions → Apps Script**. Replace `Code.gs` with `apps-script/Code.gs`. Add an HTML file named `Editor` and paste `apps-script/Editor.html`.
3. Check `GITHUB_USER` in `Code.gs`. Save, reload the Sheet, then **Portfolio → First-time setup**.
4. **Project Settings → Script Properties**: add `GH_TOKEN` (read-only public data) and `API_KEY` (a long secret you invent).
5. **Portfolio → Sync from GitHub**, then **Install daily sync**.
6. **Deploy → New deployment → Web app** (Execute as Me, access Anyone). Put the URL in `APPS_SCRIPT_URL` and the Sheet link in `SHEET_URL` inside `index.html`.

Tables: `Projects`, `Learning`, `Blogs`, `Videos`, `Kaggle`. `project_id` links to `Projects.id`. Set `status = Hidden` to hide a row.

## Analyse in Google Colab
Open `colab/Portfolio_Analytics.ipynb`, fill the config cell, run all cells. YouTube needs a free API key. Google Keep has no public API for personal accounts: export with Google Takeout, upload the JSON to Drive, and set `KEEP_FOLDER`.

## CI/CD
Every push and pull request runs **CI**: `npm test` opens the site in a simulated browser and checks that
- the page script has no syntax errors and no local file is missing,
- every page renders (home, plan, map, library, markets, STEM, projects, path, analytics, connect, media, certificates, project detail),
- there are **no buttons inside buttons or links**,
- navigation stays at 12 links or fewer, the side menu is exactly three section buttons, there is no search box, and the hero keeps 3 buttons or fewer,
- **mobile:** a real Chromium browser opens every page at 320, 360, 375, 414 and 768 px wide and fails the build if anything scrolls sideways, if the top bar is not thin, if the phone menu is not at the bottom, or if the three card buttons are not equal width.

Only when both test jobs pass and the push is on `main`, **CD** publishes the site to GitHub Pages. A pull request is tested but never deployed. A weekly job (`links.yml`) checks every link in the repo.

Run the same tests on your own computer:
```bash
npm install
npm test
npx playwright install chromium
npm run test:mobile
```

## Deploy
Settings → Pages → Source: **GitHub Actions** (required once). For a custom domain add it there and set the DNS records GitHub shows. Keep the empty `.nojekyll` file. The site needs only `index.html`: no other file can go missing.

## Suggested repo settings
- **Description:** Data analyst learning system: 90 day plan, mind map, resource library and portfolio.
- **Topics:** `data-analyst`, `learning-by-doing`, `roadmap`, `stem-education`, `github-pages`, `vanilla-javascript`, `google-apps-script`, `portfolio`, `india`
- Pin this repo on your GitHub profile and add a screenshot to `assets/screenshots/`.

## Roadmap
- [ ] Weekly quiz after each stage
- [ ] Hindi language toggle for students
- [ ] YouTube and Blogger numbers on the Analytics page through Apps Script

## Contributing
Found a broken link or a better resource? Open an issue or a pull request that edits the `LIB` list in `index.html`.

## License
MIT. See `LICENSE`.
