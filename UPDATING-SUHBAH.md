# Updating Suhbah PNW

## Announcements
In `index.html`, find the `ANNOUNCEMENTS` comment. Duplicate one notice card, replace its headline, status, details, and destination, then put the newest notice first. Only post times, venues, and registration links once confirmed; label proposed events as in planning. Commit to `main` and check the live Announcements section.

## Polls
Open the **Suhbah PNW | Community Poll** in the organizer's Google Forms account. Use **Responses** to see results. Keep name/email collection off for general community polling. Archive the results or make a new form before starting a different poll. If you make a new one, replace both public respondent links under `id="polls"` in `index.html`: the direct link and the iframe URL with `?embedded=true`. Never use the editor URL in the public site.


## Community news ribbon

The homepage reads `community-news.json`. Add only public, verified updates from approved accounts. Each organization shows one card with its newest update. Entries are sorted by the original post date, not the import date. Write a short summary in your own words; link the original post. Don't copy full captions, pictures or personal information. Don't list an organization as a Suhbah partner unless it agreed.

Each organization requires: `id` (stable slug), `name`, optional `area`, `profileUrl` (HTTPS), and `updates` (array with `title`, `summary`, `date` as YYYY-MM-DD, and original HTTPS `url`). Leave the array empty until sources are approved. No scraping, tokens or platform sign-in are built into GitHub Pages; a future platform-approved importer can write to this file without changing the carousel.

### Instagram media and Stories

Each card has an opt-in Instagram embed for a supported public post or reel permalink. It displays media at the source instead of copying or hotlinking temporary image URLs. The summary and original link remain visible if Instagram restricts embedding. The Stories link opens the organization's current Story viewer on Instagram and does not imply an active story. Stories are not downloaded or archived. The daily refresh runs separately from the static page so it doesn't depend on a visitor keeping it open.
