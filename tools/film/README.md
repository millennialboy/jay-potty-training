# Film lessons
`<id>-film.html` = the cartoon lesson's voice, questions and captions (`<id>.js`, `<id>-audio.js`) with real footage from `film/<id>/` arranged by `<id>-film.js` using `film.js`.

1. Find clips: `python3 tools/film/sheet.py out.jpg <pexels ids>` makes a contact sheet (first, middle, late frame, length).
2. Copy `cut_buzzer.py` to `cut_<id>.py`: trims, crops, colour-matches; writes 1280x720 MP4 plus a JPG first frame.
3. Write `<id>-film.js` (see `buzzer-film.js`). Scene count and order match the cartoon, so the questions still fit.
4. `python3 tools/serve.py` in the repo root (video needs byte ranges), then `node tools/film/shoot.js <id>-film 1.5` for a frame every 1.5 s, and `node tools/film/live.js <id>-film` (add `phone`) for real playback, pause, question and star.
5. `python3 tools/page.py films` rebuilds only the film pages.

Rules: free, published clips only (Pexels or Pixabay). One shoot per lesson wherever possible. No recognisable child's face. Private steps show no person: objects, or the cartoon scene through `FILM.cartoon`.
