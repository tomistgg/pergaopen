# Pergamino Open

Open `index.html` in a browser to view the Order of Play in Spanish or English. The schedules, fonts and artwork are local. Select **PergaOpen**, **WTARG** or **PaloCuki** in the header to change the site and image colors. Choose **Order of Play**, **Draws** or **Result**. Each court, draw slide or result card is rendered as a 1080 × 1350 PNG. Tap an image to preview it, then use **Guardar imagen** or **Save image**. On a phone that supports file sharing, select the option to save to Photos. You can also press and hold the image in the preview. Other browsers download the PNG. When served over HTTP, the selected post type, date, round or match, language and brand are included in the page URL.

## Tournament selector

The header lists women's WTA and ITF tournaments for this week and next week, using Monday through Sunday in Argentina. The date picker includes the Sunday before a Monday start and any earlier qualifying sheets already published. Select an edition to load its schedules, draws and results. **Update** rereads the selected tournament's feeds and starts a 60-second cooldown for that tournament. The tournament key is included in shared URLs.

The public WTARG feeds allow the published GitHub Pages origin. PergaOpen saves both calendars and available tournament data in `assets/tournament-data.js` for local previews and offline use. The scheduled build checks the calendars and refreshes the saved sheets daily. Run `node scripts/sync-tournaments.mjs --write` to refresh the local copy. The published site reads live data for the selected tournament and uses the saved data if a feed is unavailable.

The PergaOpen worker's `GET /wta/{id}/{year}/order-of-play` route reads the official WTA schedule, including qualifying before the main draw begins. The site uses the WTARG schedule if that route is unavailable.

## Order of Play edits

Tap a name on a court image or its preview to choose a player from the tournament's qualifying, singles and doubles entries. The image uses the chosen player's name and flag. Tap **DÍA** to choose a printed day from 1 to 9. **Reset** in the picker restores the original value for that field. Use **Reset** on the court card or in its preview to restore all players, flags and the printed day while keeping your sponsor choices. Edits are saved locally for each court and date and carry through to the downloaded PNG. Tap elsewhere on the image to open its preview.

## Result cards

Choose a match or search by player or round. Tap the photo area to select a local image, then use **Sponsors** to select logos for the footer. The photo is centered and cropped to fill the frame. Photos stay in the current tab for each match. The footer selection is shared by the tournament’s Result cards across all brands.

In `schedule.js`, `result.winner` is the winning team's zero-based index in `teams`. Each entry in `result.sets` gives the winning team's score first, followed by the other team's score and optional losing tiebreak points. The existing `status` field identifies retirements.

## Sponsor logos

The **Sponsors** button edits each court or draw slide separately. Upload a PNG, JPEG or WebP to the shared Pergamino Open sponsor folder in Google Drive. Use the sponsor's name as the filename, such as `Club Norte.png`. A transparent PNG gives the clearest print. Use one file per sponsor. Select a row to choose any logo in the Drive folder. The same logo can appear in more than one row. The site makes black, green, blue and purple versions automatically and uses the color of each row.

GitHub Actions checks the folder every 15 minutes and publishes changes to GitHub Pages. The workflow reads the folder with a dedicated Google service account. The site loads sponsor logos exclusively from the Drive catalog. A removed file disappears from the selectors, default layouts and saved selections after a successful sync and page reload. When you open the site from disk or use a local server without a catalog, the site loads the published logos from GitHub Pages. This requires an internet connection.

## Bundled Pune edition, 20–27 December 2026

`schedule.js` contains the published daily sheets through 27 December, including the 20 December qualifying rounds. The page links to each official sheet and uses the tournament page for days still pending. Times are local to the venue. The **Pune W35** cards cover singles, qualifying and doubles.

- [Pune W35](https://www.world.tennis/en/tournament/w35-pune/ind/2026/w-itf-ind-2026-021/order-of-play/)
- [Pune W35 draws and results](https://www.world.tennis/en/tournament/w35-pune/ind/2026/w-itf-ind-2026-021/draws-and-results/)

The [WTARG Order of Play](https://wtarg.com/draws/?type=OP) supplied available player rankings and the 21 and 27 December Pune sheets. The ITF supplied the other six daily sheets shown on the site.

The 70 Pune results include 24 qualifying matches, 31 main draw singles matches and 15 doubles matches. Singles and qualifying scores come from the WTARG [main draw](https://tennis-wta-api.schiter-tomas.workers.dev/wtarg/v1/draw-results/itf/w-itf-ind-2026-021/MDS?rankings=1) and [qualifying draw](https://tennis-wta-api.schiter-tomas.workers.dev/wtarg/v1/draw-results/itf/w-itf-ind-2026-021/QS?rankings=1). The [singles semifinal](https://www.tennisabstract.com/cgi-bin/wtourney.cgi?t=W_2026W35_Pune) supplies the first-set tiebreak points for Milovanova and Seidel. Doubles scores come from the ITF draw and the [doubles final](https://www.sofascore.com/tennis/match/kuwata-goto-jakupovic-yashina/WLDbsBzGk).

## Draw graphics

`draw-data.js` stores the official matchups in bracket order by tournament key, round and discipline. `draw-posters.js` uses the original cover and bracket backgrounds in `assets/draw-art.js`, adding names and flags for each half of the draw. The opening rounds each have a single two-sided bracket with the selected Drive logos. The later rounds use three images in posting order.

Tap a name on a bracket or its preview to choose a player from the tournament roster. In doubles, each partner can be changed independently. **Reset** on the image restores the original players and flags for that slide. Sponsor selections are saved separately. Use **Sponsors** in a draw preview or tap a logo row on a cover to select logos. The two green rows on covers start empty.

- Singles round of 32 and doubles round of 16 use the [two-column bracket reference](https://www.instagram.com/p/DfIVU6xG-J_/?img_index=1).
- Singles [round of 16](https://www.instagram.com/p/DbZZUdpEePo/?img_index=2), [quarterfinals](https://www.instagram.com/p/DbboALxERh5/?img_index=1) and [semifinals](https://www.instagram.com/p/DbeUDk1EaMe/?img_index=1)
- Doubles [quarterfinals](https://www.instagram.com/p/DbZTS_QkQ79/?img_index=2) and [semifinals](https://www.instagram.com/p/Dbb0I9ikVsS/?img_index=1)

## Court graphics

`poster.js` draws each court from the chosen day's matches in `schedule.js`. The artwork in `assets/poster-art.js` contains the original daily headers, clubhouse background, lettering and flags. The images use Spanish labels in both languages to match the Instagram posts. The canvas uses the original artwork for the central court and courts 1, 4 and 6. Other courts use the court 4 sponsor layout with their own court name. Five- and six-match schedules use shorter rows.

The eight references are the [day 1](https://www.instagram.com/p/DbO_k48EZhl/?img_index=1), [day 2](https://www.instagram.com/p/DbRZtkDkX3M/?img_index=1), [day 3](https://www.instagram.com/p/DbUFKS_kSe5/?img_index=1), [day 4](https://www.instagram.com/p/DbWvxR-EQtr/?img_index=1), [day 5](https://www.instagram.com/p/DbZMuohEQdW/?img_index=1), [day 6](https://www.instagram.com/p/Dbb9b16kdlW/?img_index=1), [day 7](https://www.instagram.com/p/DbeXqeaEYJ0/?img_index=1) and [final day](https://www.instagram.com/p/DbhAgvBRT-D/) posts. The weekly schedule uses the seven daily headers. The final day's ceremony programme was specific to Pergamino.

## Assets

- `assets/palocuki.png` is a high-resolution version of the supplied PaloCuki bird logo.
- `assets/pergamino-open.jpg` comes from [@pergaopen](https://www.instagram.com/pergaopen/).
- The embedded 3:2 country flags use [country-flag-icons](https://github.com/catamphetamine/country-flag-icons), as in WTARG. The fallback PNGs in `assets/flags/` come from [Flagcdn](https://flagcdn.com/).
- DM Sans, Roboto Condensed and Kanit are distributed with their Open Font Licenses in `assets/`.
