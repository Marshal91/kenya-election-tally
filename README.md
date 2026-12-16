# Kenya election tally: public website

Static site. No build step, no server.

## Put it online (Render)
Render deploys from a Git repository.
1. Create a repository on GitHub (private is fine) and upload the contents of this folder to its root (GitHub: Add file > Upload files).
2. In Render: New > Static Site, and connect that repository.
3. Build command: leave empty (or `echo ok`). Publish directory: `.`
4. Deploy. The site gets an onrender.com address; add a custom domain in Settings.

(Or use New > Blueprint, which reads render.yaml.) Each push to the repository redeploys the site.

## Feed it data
The site re-reads `feedUrl` (config.js) every 30 seconds.

- Manual: edit results.csv in GitHub and commit; Render redeploys.
- Shared entry: import results.csv into Google Sheets, then File > Share > Publish to web > CSV, and paste that link into `feedUrl`. Published sheets can lag by a few minutes.
- Automated: your system serves CSV with the same columns (allow cross-origin requests if on another domain).

## Typing figures on the site
"Enter figures manually" accepts vote numbers or percentages per constituency.
Entries stay in that browser only and override the feed there. Nobody else sees them.
To publish them: Download CSV, then replace results.csv in this repository.

## Columns
Candidate columns are every column between `Registered` and `Total valid`; rename or add freely.
Cells are vote counts, or percentages such as `45.2%` (then `Total valid` is required: a number, or turnout such as `65%` of registered voters).
Rows that break the checks are left out and listed at the top of the page.
Keep constituency names as in the template.

## Before going public
- Keep the "not IEBC declarations" label.
- Check the rules that apply to publishing unofficial tallies.
- Boundary shapes are indicative; check reuse terms (kenya-regions, gaithoben/kenya-geo).
