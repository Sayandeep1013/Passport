# Passport

**My year on GitHub, bound in a pocket passport.**

Drag the blue cover open. Each month gets a stamp. The black flap on the red spread opens a second time, and the whole year fits on one sheet.

**Live:** [sayandeep1013.github.io/Passport](https://sayandeep1013.github.io/Passport/)

![Sayandeep’s blue Builder Passport with the foil catching sunlight on a green cutting mat](screenshots/readme/01-cover.jpg)

## About

I made [RepoLogs](https://github.com/Sayandeep1013/RepoLogs) to tell the stories behind individual projects. Passport looks at the days between them. August had the most active days, October had the most contributions, and the longest unbroken run was back in May.

Six spreads, a foldout and a pair of ticket stubs for [TomeVoice](https://github.com/Sayandeep1013/TomeVoice) and [RepoLogs](https://github.com/Sayandeep1013/RepoLogs). **Scroll down or right** to turn forward. **Scroll up or left** to go back. On a touchscreen, swipe up or left to advance and down or right to return. Tap either side or use the arrow keys for single turns. **Play recap** handles the turns for you.

## Screenshots

| Identity page and monthly stamps | The page halfway through a turn |
|---|---|
| ![Rein monogram, Sayandeep and monthly activity stamps](screenshots/readme/02-identity.jpg) | ![The paper curls and the print follows the bend](screenshots/readme/03-turn.jpg) |

| The Wall, unfolded | Contributions and languages |
|---|---|
| ![Daily contribution marks from January to December](screenshots/readme/04-wall.jpg) | ![GitHub contributions and five primary languages](screenshots/readme/05-languages.jpg) |

| A thirteen-day streak in May | Two tickets from seven GitHub Pages projects |
|---|---|
| ![Friday activity and the May 17–29 streak](screenshots/readme/06-streak.jpg) | ![TomeVoice and RepoLogs admission tickets](screenshots/readme/07-tickets.jpg) |

## The numbers

A snapshot of [@Sayandeep1013](https://github.com/Sayandeep1013) from January 1 through December 13, 2026.

| What | Count |
|---|---:|
| Public GitHub calendar contributions | 2,376 |
| Days with at least one contribution | 120 |
| Longest streak | 13 days |
| Public repositories created in the period, excluding forks and Passport | 48 |
| Distinct primary languages across those repositories | 16 |
| Repositories in that group with GitHub Pages enabled | 7 |

The calendar in `year.js` stores daily counts from the public profile. Darker marks mean more contributions. The totals, labels and project picks are a fixed edition. Opening the book makes no GitHub API calls.

## How it works

- **Paper.** A curved mesh carries the print around the spine. WebGL 2 draws the visible faces in batches and shades the paper as it bends. The Canvas fallback uses the same projected curve and shades only the visible area. The cover is stiffer than the inner sheets.
- **Light.** Three layers of blurred branches move at different speeds. A separate moving highlight passes over the foil dots.
- **Print.** JavaScript draws the leather grain, stamps, ruled cutting mat, tickets and monogram. Stationary pages are cached while the light keeps moving.

## Stack

Vanilla JavaScript, WebGL 2, Canvas 2D and local fonts. No runtime dependencies. Reduced motion stops the moving light and shortens page turns.

## Local setup

```sh
git clone https://github.com/Sayandeep1013/Passport.git
cd Passport
python3 -m http.server 3000
```

Open [localhost:3000](http://localhost:3000). Run `python3 pack.py` for a single offline `passport.html` with the fonts and scripts embedded.

## Project structure

| File | Role |
|---|---|
| `index.html` | Controls, type and responsive layout |
| `year.js` | Daily contribution data |
| `art.js` | Page copy, print textures and illustrations |
| `scene.js` | Page geometry, lighting, Canvas fallback, input and playback |
| `gpu.js` | Hardware-accelerated page turns and lighting |
| `assets/` | Anton, Bodoni Moda, DM Sans and Permanent Marker with their licences |
| `screenshots/readme/` | Captures from the running site |

## Inspiration

The Builder Passport shown in [this reel by @santoz_editor](https://www.instagram.com/reel/Dg3hhLxTKxf/) inspired the book, desk and foldout. The artwork is drawn in the browser.
