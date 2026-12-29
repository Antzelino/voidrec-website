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
| `img/`, `video/` | Pictures and the showcase video |
| `make-video/` | Makes the showcase video: one command, see below |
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

**A web address of its own** (such as voidrec.app or voidrec.gg), when there is one:
1. Set it in Settings > Pages.
2. `py make-video/make.py voidrec.app` puts it on the video's last screen and makes every file again (about two minutes).
   The address is kept in `make-video/address.txt`.
3. Replace `https://antzelino.github.io/voidrec-website/` in the `<head>` of `index.html` and `legal.html`, and in the app's
   README on GitHub (it is also in its `TODO.md`).
4. Videos already uploaded elsewhere (YouTube, Reddit...) keep the old address: upload `make-video/out/voidrec.mp4` again.

**The video**: the words are in `make-video/scenes.html`, the times and camera in `scenes.js`; `py make-video/make.py` makes it
again. `--test` puts the result in `make-video/out/test/` and leaves the site alone. `make-video/media/` holds the filmed app and the fight
(names and chat already blurred, keep it that way) and the sound, whose music is made by `sound.py`. New pictures of the app itself
have to be filmed again.

To look at it on your PC: `py -m http.server 8000`, then <http://localhost:8000>.

<sub>Voidrec isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in
producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks
of Riot Games, Inc.</sub>
