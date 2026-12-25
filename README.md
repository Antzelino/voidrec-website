# voidrec-website

The website of [Voidrec](https://github.com/Antzelino/voidrec): <https://antzelino.github.io/voidrec-website/>

Plain HTML, CSS and a little JavaScript. No build step, no packages, and nothing is loaded from other sites. GitHub Pages
publishes the `main` branch as it is: push a change and it is online a minute later.

| File | What it is |
| --- | --- |
| `index.html` | The front page |
| `legal.html` | Privacy, Riot Games' notices, the software inside Voidrec |
| `404.html` | Shown for an address that doesn't exist |
| `style.css`, `site.js` | The looks; the demo video, the creature's eye and the timeline strip |
| `img/`, `video/` | Pictures and the demo |
| `.github/` | Puts Voidrec's newest version and its date on the front page, a few hours after a release |

**The download button** always gets the newest release (`releases/latest/download/voidrec.exe`), so a new version needs no
change here. Change by hand when they change: the size (19 MB) and the GB per hour under "What it does".

**The words** are Jino's: "I", relaxed, thoughts in brackets, and no slogans or neat rows of three.

**Keep:**
- both Riot notices in the footer and on the legal page (their rules ask for them), and no Riot logos;
- every player name and the chat blurred in pictures and video;
- "free", but no promise for ever;
- the privacy text true: adding anything from another site (fonts, statistics, an embedded video) means changing it, and the
  `Content-Security-Policy` line at the top of the page, which blocks such things.

**A web address of its own** (such as voidrec.app): set it in Settings > Pages, then replace
`https://antzelino.github.io/voidrec-website/` in the `<head>` of `index.html` and `legal.html`.

To look at it on your PC: `py -m http.server 8000`, then <http://localhost:8000>.

<sub>Voidrec isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in
producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks
of Riot Games, Inc.</sub>
