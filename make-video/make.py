"""Makes the showcase video.

    py make-video/make.py                  make it again (after changing words in scenes.html)
    py make-video/make.py voidrec.app      the same, with a new web address on the last screen (remembered in address.txt)

Writes what the website shows (video/demo.mp4, video/demo-small.mp4, img/demo.jpg) and, for uploading elsewhere, the best
quality in make-video/out/ (voidrec.mp4, voidrec-no-music.mp4). Takes about two minutes. --test puts everything in out/test/ and remembers nothing.
Needs ffmpeg, Microsoft Edge and Playwright (py -m pip install playwright)."""
import functools, http.server, pathlib, re, shutil, subprocess, sys, tempfile, threading, time

HERE = pathlib.Path(__file__).resolve().parent
SITE, MEDIA, PARTS, FPS = HERE.parent, HERE / "media", 8, 50
TAGS = ["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart"]


def ff(*a):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", *map(str, a)])


def wait(*jobs):
    if any([j.wait() for j in jobs]):
        sys.exit("Something went wrong, see above.")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def draw(folder, address, part):
    """One part of the pictures (each part is a program of its own)."""
    from playwright.sync_api import sync_playwright
    web = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=folder))
    threading.Thread(target=web.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge", args=["--force-color-profile=srgb"])
        g = b.new_page(viewport={"width": 1920, "height": 1080})
        wrong = []; g.on("pageerror", lambda e: wrong.append(str(e)))
        g.goto(f"http://127.0.0.1:{web.server_port}/scenes.html")
        g.evaluate("a => { document.querySelector('#url').textContent = a }", address)
        n = round(g.evaluate("T.total") * FPS)
        for i in range(n * part // PARTS, n * (part + 1) // PARTS):
            g.evaluate("t => render(t)", i / FPS)
            g.screenshot(path=f"{folder}/out/{i:05d}.jpg", type="jpeg", quality=97)
        b.close()
    if wrong: sys.exit(wrong[0])


def main():
    test = "--test" in sys.argv; words = [a for a in sys.argv[1:] if a != "--test"]
    note = HERE / "address.txt"
    address = re.sub(r"^https?://|/+$", "", words[0].strip()) if words else note.read_text().strip()
    if not re.fullmatch(r"[\w.-]+\.[a-z]{2,}(/[\w./-]*)?", address): sys.exit(f"Not a web address: {address}")
    best = HERE / "out" / ("test" if test else "."); video, img = (best, best) if test else (SITE / "video", SITE / "img")
    best.mkdir(parents=True, exist_ok=True); t0 = time.time(); print("Address on the last screen:", address)
    with tempfile.TemporaryDirectory(prefix="voidrec-video-") as tmp:
        f = pathlib.Path(tmp)
        for d in ("frames/app", "frames/fight", "out"): (f / d).mkdir(parents=True)
        for n in ("scenes.html", "scenes.js"): shutil.copy(HERE / n, f)
        jpg = ["-vf", "scale=out_range=pc:in_color_matrix=bt709:out_color_matrix=bt601,format=yuvj444p", "-q:v", 2]
        wait(ff("-i", MEDIA / "app.mp4", *jpg, "-start_number", 0, f / "frames/app/%04d.jpg"),
             ff("-i", MEDIA / "fight.mp4", *jpg, "-start_number", 500, f / "frames/fight/%04d.jpg"))
        wait(*[subprocess.Popen([sys.executable, __file__, "--draw", tmp, address, str(k)]) for k in range(PARTS)])
        print(f"Pictures drawn ({time.time() - t0:.0f} s), now the files...")
        pics = ["-framerate", FPS, "-i", f / "out/%05d.jpg"]
        tv = "scale={}in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p"
        def movie(to, sound, size, crf, preset, audio):
            return ff(*pics, "-i", MEDIA / sound, "-vf", tv.format(size), "-c:v", "libx264", "-preset", preset, "-crf", crf, "-threads", 5, *TAGS, "-c:a", "aac", "-b:a", audio, "-shortest", to)
        wait(movie(best / "voidrec.mp4", "sound.flac", "", 17, "medium", "192k"),
             movie(video / "demo.mp4", "sound.flac", "", 25, "slow", "128k"),
             movie(video / "demo-small.mp4", "sound.flac", "960:-2:flags=area:", 26, "slow", "96k"),
             ff("-i", f / "out/00843.jpg", "-q:v", 3, img / "demo.jpg"))
        wait(ff("-i", best / "voidrec.mp4", "-i", MEDIA / "sound-no-music.flac", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", best / "voidrec-no-music.mp4"))
    if not test: note.write_text(address + "\n")
    print(f"Done in {time.time() - t0:.0f} s.")
    for p in (video / "demo.mp4", video / "demo-small.mp4", best / "voidrec.mp4", best / "voidrec-no-music.mp4"): print(f"  {p}  {p.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    draw(sys.argv[2], sys.argv[3], int(sys.argv[4])) if sys.argv[1:2] == ["--draw"] else main()
