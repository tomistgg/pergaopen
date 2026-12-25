# Pergamino Open

Open `index.html` in a browser to view the Order of Play in Spanish or English. The schedules, fonts and artwork are local. Each court is rendered as a 1080 × 1350 PNG. Tap a court to preview it, then use **Guardar imagen** or **Save image**. On a phone that supports file sharing, select the option to save to Photos. You can also press and hold the image in the preview. Other browsers download the PNG. When served over HTTP, the date, venue and language are included in the page URL.

## 20–27 December 2026

`schedule.js` contains the published daily sheets as of 26 December, including the 20 December qualifying rounds. The page links to each official sheet and uses the tournament page for days still pending. Times are local to the venue. Antalya and Monastir each share one court schedule across their women's and men's events.

- [Pune W35](https://www.world.tennis/en/tournament/w35-pune/ind/2026/w-itf-ind-2026-021/order-of-play/)
- [Antalya W15 and M15](https://www.world.tennis/en/tournament/w15-antalya/tur/2026/w-itf-tur-2026-034/order-of-play/)
- [Monastir W15 and M15](https://www.world.tennis/en/tournament/w15-monastir/tun/2026/w-itf-tun-2026-047/order-of-play/)
- [Bali M15](https://www.world.tennis/en/tournament/m15-bali/ina/2026/m-itf-ina-2026-005/order-of-play/)

The [WTARG Order of Play](https://wtarg.com/draws/?type=OP) supplied available player rankings and the 21 December Pune sheet. The ITF supplied the other 27 daily sheets.

## Court graphics

`poster.js` draws each court from the chosen day's matches in `schedule.js`. The artwork in `assets/poster-art.js` contains the original daily headers, sponsor strips, clubhouse background, lettering and flags. The images use Spanish labels in both languages to match the Instagram posts. The canvas uses the original artwork for the central court and courts 1, 4 and 6. Other courts use the court 4 sponsor layout with their own court name. Five- and six-match schedules use shorter rows.

The eight references are the [day 1](https://www.instagram.com/p/DbO_k48EZhl/?img_index=1), [day 2](https://www.instagram.com/p/DbRZtkDkX3M/?img_index=1), [day 3](https://www.instagram.com/p/DbUFKS_kSe5/?img_index=1), [day 4](https://www.instagram.com/p/DbWvxR-EQtr/?img_index=1), [day 5](https://www.instagram.com/p/DbZMuohEQdW/?img_index=1), [day 6](https://www.instagram.com/p/Dbb9b16kdlW/?img_index=1), [day 7](https://www.instagram.com/p/DbeXqeaEYJ0/?img_index=1) and [final day](https://www.instagram.com/p/DbhAgvBRT-D/) posts. The weekly schedule uses the seven daily headers. The final day's ceremony programme was specific to Pergamino.

## Assets

- `assets/pergamino-open.jpg` comes from [@pergaopen](https://www.instagram.com/pergaopen/).
- Country flags come from [Flagcdn](https://flagcdn.com/).
- DM Sans, Roboto Condensed and Kanit are distributed with their Open Font Licenses in `assets/`.
