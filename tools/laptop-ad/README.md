# Laptop-format ad template (The Satin Seal weekly videos)

The video shows a laptop on a desk in a dark room lit by one strong colour, filmed handheld. The laptop screen plays a short ad for The Grand Scroll invitation. A TikTok-style hook caption stays at the top the whole time. The first version was the Christmas one, made on 29 Nov 2026.

## How to make a video
1. Build the site from `source/` and save it as `/tmp/site.html`. The build needs esbuild and Tailwind; you can also save the live page at https://thesatinseal.co.uk. Install the site fonts locally first: Great Vibes, Cormorant Garamond, Pinyon Script and Amiri. You can get them with a sparse clone of github.com/google/fonts.
2. Run these in this folder:
   - `python3 cap.py christmas,newyear,wedding,...` captures each version's cover and full open page into `cap/`.
   - `python3 offs.py` records where each section starts, into `offs.json`.
   - `python3 seal.py` makes the brand wax-seal logo.
3. Add a variant to `V` in `build.py`. Each variant sets:
   - the hook caption lines
   - two short screen lines
   - the wash colours
   - the montage versions
   - the floating cards, with the times they appear and disappear
4. Run `python3 build.py <variant>`. This writes `ad-<variant>.html`.
5. Run `python3 fr.py <abs html> 1,5,10,...` to check preview frames.
6. Run `python3 render.py <abs html> out.mp4 26.6`, then mux in a track from `music.py`.
   - Use different shift and bpm values each time so the music varies.
   - Encode with `-crf 24 -maxrate 1100k` to stay under 3.8 MB.

## What happens on screen, by time
| Time (s) | What shows |
|---|---|
| 0–3 | Dark screen with two short lines |
| 3–4 | Brand seal logo |
| 4–7 | The phone rises; the seal is tapped and the doors open |
| 7–15 | The invite scrolls, with floating UI cards beside it |
| 15–19.4 | RSVP section, with a new-RSVP card and a guest counter |
| 19.6–22.4 | "Every celebration." and a quick montage of other versions |
| 22.4–25 | End card |
| 25–26.6 | Lights dim |
