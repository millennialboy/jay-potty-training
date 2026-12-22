# Builds the lesson pages (alarm/sit/go/fresh.html) from one template. Run from repo root.
import re,html,sys
src=open('wiping.html').read()
css=re.search(r'<style>\n(:root.*?)</style>',src,re.S).group(1)
defs=re.search(r'(<svg width="0" height="0".*?</svg>)',src,re.S).group(1)
PARTS=[('alarm','Body alarm','Knowing when to go, and getting there'),('sit','Toilet sit','Pants down and the pro sitting position'),('go','Let it go','Peeing and pooping in the toilet'),('wiping','Clean finish','Wiping, step by step'),('fresh','Fresh finish','Get dressed, flush, wash hands')]
PANEL='''<div class="me" data-personal>
 <p class="me-lead">Make your child the star: type their name, and the cartoons use it instead of Jay, in the words on screen and in Rollie&#39;s voice. It is saved only on this phone or computer and never uploaded.</p>
 <div class="row"><label for="meName">Name</label><input id="meName" class="me-name" maxlength="20" autocomplete="off" placeholder="Your child&#39;s name"><button class="me-hear" hidden>Hear Rollie say it</button></div>
 <p class="me-lib" aria-live="polite"></p>
 <details class="me-own"><summary>Or record the name yourself</summary>
 <div class="row"><button class="me-go">Record the name</button><button class="me-play" hidden>Play</button><button class="me-del" hidden>Delete</button></div>
 <p class="me-st" aria-live="polite"></p></details>
</div>'''
INTERACTIVE={'alarm','sit','go','wiping','fresh','buzzer','dry','out','stall','dress','zip','shower','clean','morning','bedtime','ask','oops','busy','trip'}
PLAYNOTE='<div class="play-note"><b>New: play along!</b> Press Watch. Rollie stops the cartoon a few times and asks a question: tap the right picture to earn a star. After the cartoon, scroll down to <a href="#order">Put the steps in order</a>. Tip: open <b>Make it yours</b> under the cartoon and record your child&#39;s name, and Rollie will say it.</div>'
EXTRA_CSS='''.me{margin:6px 0 10px}.me .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:8px 0}
.me-lead{margin:4px 0;color:var(--soft)}.me-name{font:inherit;font-size:18px;padding:8px 12px;border:2px solid var(--line);border-radius:12px;min-width:220px}
.me label{font-weight:700}.me-lib{font-weight:600;margin:2px 0;color:#1f7a50}.me-own{margin-top:6px}.me-own summary{cursor:pointer;font-weight:600}.me-st{font-weight:600;min-height:1.2em;margin:4px 0}.me.rec .me-st{color:#d64045}.me.rec .me-go{background:#d64045;color:#fff}
.me-card{background:var(--panel);border-radius:18px;padding:14px 20px;margin:16px 0}.me-card h2{margin:0 0 4px}
.cnt.btn{cursor:pointer;background:#3fae7c;color:#fff;font-weight:800;pointer-events:auto;z-index:3}
.play-note{background:#fff3c4;border:3px solid #ffc928;border-radius:16px;padding:10px 16px;margin:0 0 14px;font-weight:600;color:#11313a}.play-note b{color:#d0570f}
.yt{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,30,35,.55);z-index:5;container-type:inline-size}
.yt-box{background:#fff;border-radius:22px;padding:2.2cqw 2.6cqw;width:86%;box-shadow:0 10px 40px rgba(0,0,0,.25);text-align:center}
.yt-top{display:flex;justify-content:space-between;align-items:center}
.yt-tag{background:#ff7a45;color:#fff;font-weight:800;border-radius:999px;padding:.25em .9em;font-size:max(15px,2.4cqw)}
.yt-hear,.yt-hear:hover{background:#e8f1ff;color:#2563eb;border:0;border-radius:50%;width:max(44px,5.4cqw);height:max(44px,5.4cqw);padding:0;display:grid;place-items:center;cursor:pointer}.yt-hear svg{width:60%}
.yt-q{font-weight:800;color:#11313a;font-size:max(17px,3.1cqw);line-height:1.25;margin:1.4cqw 0 1.8cqw}
.yt-opts{display:grid;grid-template-columns:1fr 1fr;gap:2.2cqw}
.yt-o{background:#fff;border:5px solid #dbe6ea;border-radius:18px;padding:1cqw;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:.8cqw;color:#11313a;font-size:max(15px,2.5cqw);transition:transform .15s}
.yt-o:hover,.yt-o:focus-visible,.yt-o:active{background:#fff;color:#11313a;border-color:#ffc928;transform:scale(1.03)}
.yt-pic{display:block;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#eef4f6}.yt-pic svg{width:100%;height:100%;display:block}
.yt-o.right,.yt-o.right:hover{border-color:#3fae7c;background:#e6f7ee;animation:ytpop .5s}
.yt-o.wrong,.yt-o.wrong:hover{background:#fff;border-color:#d64045;animation:ytshake .5s}
.yt.win .yt-o:not(.right){opacity:.35}
.yt-skip{margin-top:1.4cqw;background:none;border:0;color:#5b6b72;text-decoration:underline;font-size:max(13px,1.6cqw);cursor:pointer;min-height:0}
@container (max-width:640px){.yt-box{padding:8px 12px;width:90%}.yt-q{font-size:15px;margin:4px 0 8px}.yt-o{font-size:14px;padding:4px;gap:2px;border-width:4px}.yt-tag{font-size:13px}.yt-hear,.yt-hear:hover{width:34px;height:34px}.yt-pic{aspect-ratio:2.1/1}.yt-skip{margin-top:4px;font-size:12px}}
@keyframes ytshake{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
@keyframes ytpop{50%{transform:scale(1.08)}}
.og-slots{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:14px 0}
.og-slot{border:3px dashed #b9cdd3;border-radius:16px;min-height:110px;position:relative;display:grid;place-items:center;background:#fff}
.og-slot>b{position:absolute;top:6px;left:8px;z-index:1;background:#ff7a45;color:#fff;border-radius:50%;width:30px;height:30px;display:grid;place-items:center}
.og-slot.in{border:3px solid #3fae7c;animation:ytpop .4s}.og-slot .thumb{margin:0;width:100%}
.og-pool{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
button.og-c.wrong{border-color:#d64045;animation:ytshake .5s}
.og-again{margin-top:10px}.og-again.hide{display:none}
.series{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px;align-items:center}
.series a{display:inline-flex;align-items:center;gap:6px;text-decoration:none;color:var(--ink);background:var(--panel);border:2px solid var(--line);padding:5px 12px 5px 6px;border-radius:999px;font-weight:600;font-size:15px;min-height:40px}
.series a b{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--line);color:var(--ink);font-size:14px}
.series a.on{border-color:var(--accent)}.series a.on b{background:var(--accent);color:#fff}
.series a.home{padding:5px 14px}
.series a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.nq .grid{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;align-items:start}
@media(min-width:800px){.nq .grid{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr)}}
.nq .opts{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.nq .thumb{color:#11313a;background:#fff}
button.nqo{padding:0;background:none;border-radius:16px;min-height:0;border:4px solid transparent;text-align:left}
button.nqo:hover{background:none;border-color:#ffc928}
button.nqo.right{border-color:#2563eb}button.nqo.wrong{border-color:#d64045;opacity:.6}
.nextp{display:inline-flex;align-items:center;gap:10px;background:var(--accent);color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:14px;margin-top:8px}
@media (max-width:700px){.series a span{display:none}.series a{padding:5px 6px}.series a.home{padding:5px 12px}}
'''
OWN=[('buzzer','Toilet buzzer','Going when the buzzer says, all by himself'),('dry','Staying dry','Dry checks, going early, going out, accidents')]
AWAY=[('out','Find the toilet','Signs, arrows, asking for help, the right door'),('stall','Stall pro','Lock, seat check, loud flushes, sensor taps, dryers')]
DRESS=[('dress','Get dressed','Order, tags, trousers, socks, inside out, shoes'),('zip','Zips and buttons','Elastic, buttons, zips, hoodie zips, straps')]
HYG=[('shower','Shower time','Getting ready, warm water, shampoo, soap top to bottom, drying'),('clean','Fresh every day','Deodorant, clean underwear and socks, hair, nails')]
DAY=[('morning','Morning routine','Alarm, toilet, face, dressed, breakfast, teeth, bag'),('bedtime','Bedtime routine','Screens off, pyjamas, teeth, last toilet, clothes ready, lights out')]
TRICKY=[('ask','Asking to go','Needing the toilet in class: hand up, ask, urgent, straight back'),('oops','After an accident','Breathe, tell a trusted grown-up, spare bag, change, back to class'),('busy','Busy toilets','Queues, red locks, noise, knocks on the door, a quieter toilet'),('trip','Ill or travelling','Tummy bugs, telling a grown-up, before and during a trip, train toilets')]
SERIES={'routine':dict(hub='routine.html',name="Jay's toilet routine",parts=PARTS,extras=[]),
        'own':dict(hub='own.html',name='Going on my own',parts=OWN,extras=[('own-plan.html','Parent plan'),('own-chart.html','Star chart')]),
        'away':dict(hub='away.html',name='Toilets away from home',parts=AWAY,extras=[('away-cards.html','Cards and checklist')]),
        'dressing':dict(hub='dressing.html',name='Dressing myself',parts=DRESS,extras=[('dress-chart.html','Dressing checklist')]),
        'hygiene':dict(hub='hygiene.html',name='Shower and hygiene',parts=HYG,extras=[('hygiene-chart.html','Shower steps and fresh chart')]),
        'day':dict(hub='day.html',name='Morning and bedtime',parts=DAY,extras=[('day-chart.html','Picture schedules')]),
        'tricky':dict(hub='tricky.html',name='Tricky moments',parts=TRICKY,extras=[('tricky-stories.html','Stories and cards to print')])}
def group(cur):
    for k,v in SERIES.items():
        if cur in [p[0] for p in v['parts']] or cur in [e[0] for e in v['extras']]: return v
def series(cur):
    g=group(cur)
    out=[f'<nav class="series" aria-label="Lessons in the series"><a class="home" href="./">All series</a><a class="home mystars" href="progress.html"><svg viewBox="0 0 40 40" width="18" height="18" aria-hidden="true"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffc928"/></svg> My stars</a><a class="home" href="{g["hub"]}">{html.escape(g["name"])}</a>']
    for i,(pid,t,_) in enumerate(g['parts'],1):
        out.append(f'<a href="{pid}.html"{" class=\"on\" aria-current=\"page\"" if pid==cur else ""}><b>{i}</b><span>{t}</span></a>')
    for href,t in g['extras']:
        out.append(f'<a class="home{" on" if href==cur else ""}" href="{href}">{t}</a>')
    return ''.join(out)+'</nav>'
def nextlink(cur):
    g=group(cur);P=g['parts'];i=[p[0] for p in P].index(cur)
    if i+1<len(P):
        pid,t,d=P[i+1];return f'<a class="nextp" href="{pid}.html">Next: Part {i+2}, {t} →</a>'
    if g['extras']:
        href,t=g['extras'][0];return f'<a class="nextp" href="{href}">Next: {t} →</a>'
    return f'<a class="nextp" href="{g["hub"]}">Back to all parts →</a>'
def page(pid,title,blurb,guide,chartnote):
    g=group(pid);n=[p[0] for p in g['parts']].index(pid)+1;N=len(g['parts'])
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<style>@font-face{{font-family:Lexend;font-style:normal;font-weight:400 800;font-display:swap;src:url(fonts/lexend.woff2) format('woff2')}}</style>
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#0f2a30">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Jay">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<style>
{css}{EXTRA_CSS}</style>
</head>
<body>
{defs}

<header class="band"><div class="wrap">
{series(pid)}
<h1>{html.escape(title)}</h1>
<p>{html.escape(g['name'])}, part {n} of {N}. {blurb}</p>
{PLAYNOTE if pid in INTERACTIVE else ''}

<div class="tv">
 <div class="stage" id="stage">
  <svg id="scr" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Cartoon scene"><g id="root"></g></svg>
  <div class="pill hide" id="pill"></div>
  <div class="cnt" id="cnt">Intro</div>
  <div class="cap" id="cap"></div>
  <button class="start" id="start" aria-label="Watch the cartoon with sound"><div><span><svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z" fill="#fff"/></svg><b id="startTxt">Watch</b></span><small>Sound on for the voice and music</small></div></button>
 </div>
 <div class="ctl">
  <button id="back" aria-label="Previous step">Back</button>
  <button id="play" class="main">Play</button>
  <button id="next" aria-label="Next step">Next</button>
  <button id="again">Replay step</button>
  <button id="mus" aria-pressed="true">Music on</button>
  <button id="fsb" aria-label="Full screen"><svg viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5"/></svg> <span id="fsTxt">Full screen</span></button>
  <span class="sp"></span>
  <div class="stars" title="Stars earned"><svg viewBox="0 0 40 40"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="var(--star)"/></svg><span id="starN">0</span></div>
 </div>
 <nav class="steps" id="steps" aria-label="Jump to a step"></nav>
</div>
{nextlink(pid)}
<details class="set">
 <summary>Make it yours: name, voice and look</summary>
{PANEL}
 <div class="row"><span>Jay&#39;s skin</span><div id="skinSw" class="row" style="margin:0"></div></div>
 <div class="row"><span>Jay&#39;s hoodie</span><div id="topSw" class="row" style="margin:0"></div></div>
</details>
</div></header>

<section class="band quiz nq"><div class="wrap">
 <h2>What comes next?</h2>
 <p>Here is one step. Tap the picture that comes right after it.</p>
 <div class="grid">
  <div id="nqNow"></div>
  <div><div class="opts" id="nqOpts"></div><div class="fb" id="nqFb" aria-live="polite"></div></div>
 </div>
</div></section>

<section class="band"><div class="wrap">
 <h2>The whole part on one page</h2>
 <p>{chartnote}</p>
 <div class="chart" id="chart"></div>
</div></section>

<section class="band guide"><div class="wrap">
 <h2>For parents and teachers</h2>
{guide}
</div></section>

<script src="music.js"></script>
<script src="{pid}-audio.js"></script>
<script src="quiz-audio.js"></script>
<script src="{pid}.js"></script>
<script src="personal.js"></script>
<script src="progress.js"></script>
<script src="engine.js"></script>
<script>if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{{}})</script>
</body>
</html>
'''
# The film version of a lesson: same page, questions and voice, with real footage (<id>-film.js, film/<id>/).
FILMS=['buzzer','alarm','zip','morning','bedtime','out','busy']
FILM_CSS='''.film{position:absolute;inset:0;isolation:isolate;background:#10191d}
.film video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.vsw{display:inline-flex;gap:4px;background:rgba(17,49,58,.08);border-radius:999px;padding:4px;margin:0 0 14px}
.vsw a,.vsw b{padding:8px 18px;border-radius:999px;font-weight:700;text-decoration:none;color:var(--ink)}.vsw b{background:var(--accent);color:#fff}
.vsw a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
'''
def switch(pid,film):
    return '<div class="vsw">'+(f'<a href="{pid}.html">Cartoon</a><b aria-current="page">Real film</b>' if film else f'<b aria-current="page">Cartoon</b><a href="{pid}-film.html">Real film</a>')+'</div>'
def film_page(pid,*a):
    p=page(pid,*a)
    def r(x,y):
        nonlocal p
        assert x in p,x
        p=p.replace(x,y)
    r('</style>\n</head>',FILM_CSS+'</style>\n</head>')
    r('<div class="tv">',switch(pid,1)+'\n<div class="tv">')
    r('Rollie stops the cartoon a few times','Rollie stops the film a few times');r('After the cartoon,','After the film,');r('<b>Make it yours</b> under the cartoon','<b>Make it yours</b> under the film')
    p=p.replace('A short cartoon','A short film').replace('A short social-story cartoon','A short social-story film');r('aria-label="Cartoon scene"','aria-label="Film scene"');r('Watch the cartoon with sound','Watch the film with sound')
    r('and the cartoons use it instead of Jay','and the films and cartoons use it instead of Jay')
    r(f'<script src="{pid}.js"></script>',f'<script src="{pid}.js"></script>\n<script src="film.js"></script>\n<script src="{pid}-film.js"></script>')
    p=re.sub(r'\n <div class="row"><span>Jay&#39;s (skin|hoodie).*','',p);r('Make it yours: name, voice and look','Make it yours: name and voice')
    return p
COMMON_USE='''<li>Watch it together at a calm time, once a day. Repeats are how it sinks in.</li>
    <li>Right before a real toilet visit, replay the step he finds hardest, then do it for real straight away.</li>
    <li>Use Rollie's short words every time. The same words, every time, help most.</li>
    <li>Help as much as he needs at first, then help less: hand over hand, a tap on the elbow, pointing at the picture, then nothing.</li>
    <li>Praise the exact step right away, and give the reward he likes best at the end of the routine.</li>'''
GUIDES={
'alarm':dict(title="Jay's body alarm",blurb="A short cartoon about noticing the need to go, stopping what you're doing, and getting to the toilet in time. Turn the sound on and press Watch.",
 chartnote="Print this and keep it where he plays or by the bathroom door.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Building the habit</h3><ul>
    <li><b>Toilet times matter most at first.</b> Many learners don't feel the signal clearly yet. Sitting at set times (on waking, about 20 to 30 minutes after meals, before going out, before bed) gives his body the chance to go in the right place, and success is what builds the habit.</li>
    <li>Keep a simple record for a week: the times he was wet, soiled or went in the toilet. Patterns show you the best toilet times.</li>
    <li>When you see his signs (wiggling, going quiet, hiding, holding himself), say the cue calmly: "Body alarm. Toilet time." Then go together.</li>
    <li>Make a toilet card with a picture of a toilet, so he can show it if words are hard. Keep it on a keyring or in his pocket.</li>
    <li>Put a toilet picture on the bathroom door, like the one in the cartoon.</li>
   </ul></div><div>
   <h3>Good to know</h3><ul>
    <li>Pausing a game or video is often the hardest part. Practice "pause and go" with a timer when he doesn't need to go, and praise it.</li>
    <li>If he often can't feel when he needs to go, has pain, or is often constipated, talk to his doctor or continence nurse. Constipation can blunt the body signal.</li>
    <li>Drinking enough water through the day helps the body send clear signals.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He can walk to the bathroom on his own and work the light switch and door.</li>
    <li>"Toilet card" fits how he communicates. Swap in a sign or word he already uses.</li>
    <li>The lid is usually closed in your bathroom. If not, step six is just a quick check.</li>
   </ul></div></div></div>'''),
'sit':dict(title="Jay's toilet sit",blurb="A short cartoon about getting into the right position: turn around, pants down to the knees, sit back, feet on the stool, point down and relax.",
 chartnote="Keep this by the toilet. He can point to each step as he does it.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Practice without pressure</h3><ul>
    <li>Do a dry run fully dressed: turn around, back up until the legs touch, sit back, feet on the stool.</li>
    <li>Mark the stool with two footprints so he knows where his feet go.</li>
    <li>Practice "thumbs in the waistband" pushing down to the knees in his bedroom, with elastic-waist pants at first.</li>
   </ul></div><div>
   <h3>Why sitting, and why point down</h3><ul>
    <li>Many families teach boys to pee sitting down while they are learning. It is one routine for both pee and poop, and nothing is missed if poop comes too.</li>
    <li>Pushing the penis down into the bowl stops pee going over the seat or into his clothes. Show him with your own words. Use the body words your family uses.</li>
    <li>Feet supported and knees above hips makes pooping easier. This is why the step stool stays.</li>
    <li>Leaning forward with hands on knees, and a slow breath, helps the muscles relax.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He pees sitting down while learning.</li>
    <li>"Pants to the knees" suits him. If he finds it easier to step out of one leg, adapt the step.</li>
    <li>The cartoon names the penis plainly and draws nothing explicit.</li>
   </ul></div></div></div>'''),
'go':dict(title="Jay lets it go",blurb="A short cartoon about peeing and pooping in the toilet: relax, let the pee flow, lean and breathe, push gently, and give it time.",
 chartnote="Keep this by the toilet, next to the sitting chart.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Helping it happen</h3><ul>
    <li>Sit for about 3 minutes. Longer sits can feel like a punishment. A sand timer or a short song helps him know how long.</li>
    <li>Run a tap quietly, or give him a cup of warm water to pour over his hand, if pee is slow to start.</li>
    <li>"Blow up a balloon" is a gentle push. Practice blowing bubbles or a party blower at other times.</li>
    <li>A favourite small book or fidget toy for the toilet only can make sitting pleasant. Avoid screens: they make it hard to notice the body.</li>
    <li>Big praise for anything in the toilet, even a little. Praise sitting calmly too.</li>
   </ul></div><div>
   <h3>Accidents</h3><ul>
    <li>Stay calm and neutral. Say what to do, not what went wrong: "Let's clean up and change."</li>
    <li>Have him help with the cleanup as much as he can, matter-of-factly, not as a punishment.</li>
    <li>Praise telling you: "Thank you for telling me." Hiding accidents often comes from fear of a reaction.</li>
   </ul>
   <h3>Good to know</h3><ul>
    <li>Withholding poop, hard poop, or pain are common reasons learners avoid the toilet. Ask his doctor about constipation if poops are hard, rare or painful.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He pees sitting down, as in Part 2.</li>
    <li>The cartoon shows a cartoon poop in the bowl. It is plain and not silly, to show that this is where poop belongs.</li>
   </ul></div></div></div>'''),
'fresh':dict(title="Jay's fresh finish",blurb="A short cartoon about the end of the routine: pull up underwear and pants, flush, wash hands properly with Sudsy the soap, then check clothes in the mirror.",
 chartnote="Keep this by the sink. The handwashing steps are the ones people most often skip.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Practice without pressure</h3><ul>
    <li>Practice handwashing on its own, before meals and after playing outside. It is the same routine every time.</li>
    <li>Put a sticker on the soap pump: "one push".</li>
    <li>Count to twenty out loud together, or sing a short song that lasts about 20 seconds.</li>
    <li>A mirror at his eye level makes the clothes check easy.</li>
   </ul></div><div>
   <h3>Why it is built this way</h3><ul>
    <li>Washing every part of the hands (palms, backs, between fingers, thumbs, fingertips) for 20 seconds is what health agencies such as the WHO and CDC recommend.</li>
    <li>Underwear first, then pants, avoids a bunch of underwear stuck at the knees.</li>
    <li>Ending on a quick "last look" builds the habit of leaving the bathroom ready for the next person.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>Your toilet has a lid and a push button. If you have a lever, show him which way it goes.</li>
    <li>He dries on a towel. Swap in a paper towel or hand dryer if that's what you use.</li>
   </ul></div></div></div>'''),
}

GUIDES['buzzer']=dict(title="Jay's toilet buzzer",blurb="A short cartoon about going to the toilet on his own when his watch or phone buzzes, and when his body alarm rings, then adding a star to his chart.",
 chartnote="Print this and put it next to his star chart.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Setting up the buzzer</h3><ul>
    <li>A vibrating watch or a phone in his pocket works well. Use a repeating timer, about every 60 to 90 minutes, plus 20 to 30 minutes after meals. Pick a picture of a toilet as the alarm label if the device shows one.</li>
    <li>Teach it together first: when it buzzes, you both say "Buzz means go" and walk with him. Then walk a few steps behind. Then stay where you are and only point. Then do nothing.</li>
    <li>Praise him the moment he heads off on his own, before he even gets there.</li>
   </ul></div><div>
   <h3>Why it works</h3><ul>
    <li>An adult reminder keeps him waiting for the adult. A buzzer he carries puts the cue on him, so going becomes his own habit.</li>
    <li>Going when the buzzer says, even with no urge, catches the bladder before it is full, so success comes more often.</li>
    <li>When he starts going because of his body alarm, without the buzzer, that is the big win: give a gold star.</li>
   </ul>
   <p><a href="own-plan.html">Read the full parent plan</a> and <a href="own-chart.html">print the star chart</a>.</p>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He can wear a watch or carry a phone. A timer on a speaker in the room is a fallback.</li>
    <li>Stars and a prize motivate him. Swap in whatever he loves.</li>
   </ul></div></div></div>''')
GUIDES['dry']=dict(title="Jay stays dry",blurb="A short cartoon about dry-pants checks, going while the feeling is still small, using the toilet before going out, and calmly fixing an accident.",
 chartnote="Keep this with his star chart.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Dry checks</h3><ul>
    <li>At first, check every 30 minutes or so: "Are your pants dry?" Let him feel and answer. Praise and a star for dry.</li>
    <li>Over time, he checks himself each time he goes to the toilet.</li>
   </ul></div><div>
   <h3>Out and about</h3><ul>
    <li>Always a toilet stop before leaving the house, and on arrival somewhere new.</li>
    <li>Point out toilet signs in shops and stations. Practice asking "Where is the toilet?" at home first.</li>
    <li>Carry a spare set of clothes in a bag, matter-of-factly.</li>
   </ul>
   <h3>Accidents</h3><ul>
    <li>Calm and brief. He tells you, helps clean up and changes. No scolding, and no extra fuss or attention either.</li>
    <li>Log it. A pattern of accidents at the same time of day tells you to add a buzzer time just before.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>Ten stars for a prize suits him. Start lower (five) if he needs quicker wins.</li>
   </ul></div></div></div>''')
GUIDES['out']=dict(title="Jay finds the toilet",blurb="A short cartoon about finding the toilet in a shop or any public place: look for the sign, follow the arrows, ask a staff member, pick the right door and a free stall.",
 chartnote="Take this on outings, or keep it with his pocket cards.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Practice in real places</h3><ul>
    <li>Start with a quiet shop or library you know well, at a quiet time. Walk the route together: sign, arrow, door, stall.</li>
    <li>Play "spot the toilet sign" on every outing, even when he doesn't need to go. Praise every sign he finds.</li>
    <li>Practice asking at home first: "Excuse me, where is the toilet, please?" Then let him ask a real staff member while you stand close by. Step further back each time.</li>
    <li>If speaking is hard, he can show the "Where is the toilet?" card from the <a href="away-cards.html">cards page</a>.</li>
   </ul></div><div>
   <h3>Which door?</h3><ul>
    <li>Teach him to use the men's door, and a stall rather than a urinal while he is learning. A stall is private and it's the same routine as at home.</li>
    <li>If you need to help him and you are not a man, use the "everyone" (accessible or family) toilet together. Many places allow a carer to go in.</li>
   </ul>
   <h3>Safety</h3><ul>
    <li>Agree on one meeting spot, right outside the toilet door, and wait there. He comes straight back to you.</li>
    <li>Teach the rule: pants down only inside a locked stall, and pants all the way up before he unlocks the door.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>Signs differ by country. The cartoon shows the common man and woman pictures, "Toilets" and "WC". Point out the signs used where you live.</li>
    <li>He uses a vibrating watch or phone buzzer, as in "Going on my own".</li>
   </ul></div></div></div>''')
GUIDES['stall']=dict(title="Jay, stall pro",blurb="A short cartoon about using a public toilet stall: lock it, check the seat, do the usual routine, cope with loud flushes, sensor taps and hand dryers, then go back to his grown-up.",
 chartnote="Keep this with his pocket cards, or look at it in the car before going in.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Locks</h3><ul>
    <li>Public locks vary: slides, turn knobs, and red or green windows. Practice on a few real ones together.</li>
    <li>Make sure he can also open the lock again from the inside. Practice that first, with you right outside.</li>
   </ul></div><div>
   <h3>Loud noises</h3><ul>
    <li>Automatic flushes and hand dryers often startle learners. Tell him before it happens: "It will be loud. It's just noise."</li>
    <li>Ear defenders or headphones in his bag are fine. So is drying his hands on a paper towel or on his trousers.</li>
    <li>If a noise really upsets him, practice with a recording at home at low volume, getting a little louder each day.</li>
   </ul>
   <h3>Sensor taps and soap</h3><ul>
    <li>Show him to hold his hands still under the tap for a moment, and to move them a little if nothing happens.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He carries a small bag. If not, skip the hook step.</li>
    <li>"Back to your grown-up" means the meeting spot you agreed, right outside the toilet.</li>
   </ul></div></div></div>''')
GUIDES['dress']=dict(title="Jay gets dressed",blurb="A short cartoon about getting dressed in order: lay it out, tag at the back, sit for trousers, heel on heel, head-arm-arm, fixing inside-out clothes, smiley shoes and a mirror check.",
 chartnote="Print this and stick it inside his wardrobe door, at his eye level.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Set it up for success</h3><ul>
    <li>Lay the clothes out the night before, in order, left to right. Later he does the laying out himself.</li>
    <li>Choose easy clothes while learning: elastic waists, wide necks, slip-on or strap shoes, socks with a coloured heel.</li>
    <li>Mark the back of clothes if tags are cut out or hard to find: a dot of fabric pen or a small iron-on label.</li>
    <li>Put a sticker cut in half inside his shoes (one half each, on the inner side), so the right pair makes a whole picture.</li>
   </ul></div><div>
   <h3>Teaching tips</h3><ul>
    <li>Try backward chaining: you do every step except the last, and he finishes. Then he does the last two, and so on. Every time ends with success.</li>
    <li>Sitting down for trousers, socks and shoes keeps him steady and calm.</li>
    <li>Use the <a href="dress-chart.html">dressing checklist</a> on the wardrobe door. He ticks or points as he goes.</li>
    <li>Give him time. Getting dressed alone, even slowly, is the goal. Build in 10 extra minutes in the morning.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>His clothes are underwear, trousers, socks, a T-shirt and a hoodie. Change the order on the checklist to match what he wears, for example a school uniform.</li>
   </ul></div></div></div>''')
GUIDES['zip']=dict(title="Jay's zips and buttons",blurb="A short cartoon about the fiddly parts: elastic waists, trouser buttons and zips, hoodie zips and shoe straps, with plenty of practice and no rush.",
 chartnote="Keep this near where he practises.",
 guide=f'''<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Practice without pressure</h3><ul>
    <li>Practise on clothes laid on a table or on your lap first, where he can see his hands. Then on himself.</li>
    <li>Start with big buttons and chunky zips. Move to smaller ones as his fingers get better.</li>
    <li>Short, daily practice at a calm time works better than practising when you are about to leave.</li>
   </ul></div><div>
   <h3>Make it easier</h3><ul>
    <li>Add a zip pull (a ring or a loop of ribbon) to small zips.</li>
    <li>Choose elastic-waist trousers and strap shoes while he learns. Add buttons and laces later.</li>
    <li>The trouser zip check ("zip up!") is part of leaving the toilet. Practise it every time.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>Shoelaces are left out on purpose. Strap or slip-on shoes are fine for now; laces can come much later.</li>
   </ul></div></div></div>''')
GUIDES['shower']=dict(title="Jay's shower time",blurb="A short cartoon about showering alone: getting ready, warm (not hot) water, shampoo with eyes shut, soap from top to bottom, rinsing, drying and clean clothes.",
 chartnote="Print this, put it in a plastic sleeve, and stick it on the bathroom wall outside the shower.",
 guide=f"""<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Safety first</h3><ul>
    <li>Set the water heater to a safe temperature (around 49°C / 120°F, or lower) so he can't be scalded.</li>
    <li>Mark the "just right" position on the tap with a sticker or a dot of nail polish.</li>
    <li>A non-slip mat and a grab rail help. Stay within earshot while he learns.</li>
   </ul></div><div>
   <h3>Teaching tips</h3><ul>
    <li>Use the same order every time. The shower steps sheet on the <a href="hygiene-chart.html">chart page</a> can be laminated for the bathroom.</li>
    <li>Pump bottles (shampoo, body wash) are easier than squeeze bottles, and one pump is easy to count.</li>
    <li>Name private parts plainly and matter-of-factly, as the cartoon does. They need soap, gently, every day.</li>
    <li>Teach privacy: door shut, and he dresses in the bathroom or his bedroom.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He showers rather than bathes. Daily or every other day both work. Daily is good once puberty starts.</li>
   </ul></div></div></div>""")
GUIDES['clean']=dict(title="Jay stays fresh",blurb="A short cartoon about daily teen hygiene: deodorant, clean underwear and socks every day, brushing hair, short clean nails, and a daily fresh check.",
 chartnote="Keep this near his wardrobe or mirror.",
 guide=f"""<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Make it automatic</h3><ul>
    <li>Tie each job to something that already happens: deodorant straight after the shower, clean clothes laid out the night before.</li>
    <li>Use the <a href="hygiene-chart.html">fresh chart</a>: a tick for each job, each day.</li>
    <li>A laundry basket in his room makes "old clothes in the basket" easy.</li>
   </ul></div><div>
   <h3>Good to know</h3><ul>
    <li>Roll-on deodorant is easier to control than spray, and it avoids breathing in spray.</li>
    <li>Nail clipping needs good fine motor control. Do it together and hand over a step at a time.</li>
    <li>Talk about body changes in puberty calmly and early, so sweat, hair and smells aren't a surprise.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>Shaving is left out for now. It can be its own lesson later if he needs it.</li>
   </ul></div></div></div>""")
GUIDES['morning']=dict(title="Jay's morning routine",blurb="A short cartoon about a calm morning in the same order every day: alarm, toilet first, wash face, get dressed, breakfast, brush teeth, check the schedule and bag.",
 chartnote="Stick this by his bed or on the bedroom door.",
 guide=f"""<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Make mornings easier</h3><ul>
    <li>Same order, every day, with the <a href="day-chart.html">picture schedule</a> on his door. He checks off each step.</li>
    <li>"Toilet first" straight after waking is one of the most reliable toilet times of the day.</li>
    <li>Lay out clothes the night before (that's in the bedtime cartoon).</li>
    <li>Use his own alarm clock, so getting up is his job, not yours.</li>
   </ul></div><div>
   <h3>Good to know</h3><ul>
    <li>Leave more time than you think. A calm, slow morning beats a rushed one where you end up doing it for him.</li>
    <li>A two-minute sand timer or an electric toothbrush timer helps with brushing.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>Breakfast comes before brushing teeth. Swap the order if that's how your family does it.</li>
   </ul></div></div></div>""")
GUIDES['bedtime']=dict(title="Jay's bedtime routine",blurb="A short cartoon about winding down: screens off, pyjamas on, brushing every part of the teeth, a last toilet trip, laying out tomorrow's clothes and lights out.",
 chartnote="Stick this by his bed.",
 guide=f"""<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>A calm wind-down</h3><ul>
    <li>Screens off 30 minutes before bed, with a warning 5 minutes before that. A visual timer helps.</li>
    <li>The last toilet trip just before bed helps with staying dry at night. Do it every night, even if he says he doesn't need to go.</li>
    <li>Same steps and the same time every night help his body learn when to sleep.</li>
   </ul></div><div>
   <h3>Teeth</h3><ul>
    <li>Pea-sized toothpaste, two minutes, every part: outsides, insides and chewing tops.</li>
    <li>Check his brushing now and then, and finish off for him if needed. Many teens still need help reaching the back teeth.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He uses a tablet or games before bed. Swap in whatever screen he uses.</li>
   </ul></div></div></div>""")
GUIDES['ask']=dict(title="Jay asks to go",blurb="A social story about needing the toilet in the middle of a lesson: don't wait, hand up, ask or show a toilet card, say when it is urgent, then go and come straight back.",
 chartnote="Share this with his teacher, and keep a copy in his school bag.",
 guide=f"""<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Talk to school first</h3><ul>
    <li>Agree with his teacher that he may <b>always</b> go when he asks, and that asking is praised. Many accidents at school happen because a child is afraid to ask, or is told to wait.</li>
    <li>Ask for a simple signal or a toilet card he can put on the desk, so he doesn't have to speak in front of the class.</li>
    <li>Agree on which toilet he uses and that he goes straight back afterwards.</li>
   </ul></div><div>
   <h3>Practise at home</h3><ul>
    <li>Role-play a lesson: you are the teacher, he puts his hand up and asks. Then swap roles.</li>
    <li>Practise "just a minute" too, so a short wait doesn't worry him, and practise saying "It's urgent" when it is.</li>
    <li>Print the <a href="tricky-stories.html">story and cards</a>. Read the story together the evening before school.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He is in a classroom with a teacher who can give permission. Swap in a teaching assistant or carer if that is who he asks.</li>
    <li>He can walk to the school toilet on his own. If an adult goes with him, change the last step to "walk with my helper".</li>
   </ul></div></div></div>""")
GUIDES['oops']=dict(title="After an accident",blurb="A social story about what to do after a wee or poo accident at school: breathe, tell a trusted grown-up quietly, get the spare clothes bag, change in the toilet, bag the wet clothes, wash hands and go back to class.",
 chartnote="Keep a copy with his spare clothes bag at school.",
 guide=f"""<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>The spare clothes bag</h3><ul>
    <li>A named bag that stays at school: clean underwear, trousers and socks, wipes, and two plastic bags for wet clothes.</li>
    <li>Agree with school who he tells (one or two named adults), where the bag lives, and which toilet he changes in.</li>
    <li>Refill it the same day it comes home.</li>
   </ul></div><div>
   <h3>The calm response</h3><ul>
    <li>The story teaches him that he is not in trouble. Make sure that is true at home and at school: a calm, brief, private response, no scolding and no fuss.</li>
    <li>Praise telling: "Thank you for telling me." Hiding accidents usually comes from fear of the reaction.</li>
    <li>Give him a private way to tell: a quiet word, or the "I had an accident" card from the <a href="tricky-stories.html">cards page</a>.</li>
    <li>Help as much as he needs with changing at first, then hand over one step at a time.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He can change his own lower clothes with some help. If not, a trusted adult does it with him in the accessible toilet.</li>
    <li>Wet clothes go home in a tied plastic bag. Some schools have their own routine. Follow theirs.</li>
   </ul></div></div></div>""")
GUIDES['busy']=dict(title="Busy toilets",blurb="A social story about public toilet worries: joining a queue, waiting for a green lock, coping with noise, answering a knock on the door, and asking for a quieter toilet.",
 chartnote="Look at this in the car before going into a busy place.",
 guide=f"""<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Build up slowly</h3><ul>
    <li>Start with quiet times and quiet places, then go a little busier each time.</li>
    <li>Practise queuing anywhere: at a shop till, for a slide, for lunch. Point out "end of the line" each time.</li>
    <li>Practise the words "Someone's in here" at home: knock on the bathroom door, and praise him for answering.</li>
   </ul></div><div>
   <h3>Noise</h3><ul>
    <li>Ear defenders or noise-cancelling headphones in his bag help many learners. Let him wear them before going in.</li>
    <li>Warn him before a flush or dryer, and point to paper towels as a quieter choice.</li>
   </ul>
   <h3>A quieter toilet is fine</h3><ul>
    <li>The accessible or family toilet is often quieter. Many places let a disabled person and carer use it. Using it is a good plan, not a failure.</li>
    <li>Holding it in to avoid a busy toilet leads to accidents and constipation. The story says so: his body still needs to go.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>He uses a stall, as in <a href="stall.html">Stall pro</a>, not a urinal.</li>
    <li>He has, or could try, ear defenders. Covering his ears with his hands works too.</li>
   </ul></div></div></div>""")
GUIDES['trip']=dict(title="Ill or travelling",blurb="A social story about two times the toilet needs extra planning: a tummy bug (go straight away, tell a grown-up, wash well, sip water) and a trip (toilet first, tell early on the way, tiny wobbly train toilets).",
 chartnote="Take this on trips, and keep it in mind for poorly days.",
 guide=f"""<div class="cols"><div>
   <h3>How to use it</h3><ul>{COMMON_USE}</ul>
   <h3>Poorly days</h3><ul>
    <li>With a tummy bug the urge can come suddenly and strongly. Keep him close to a toilet, and expect accidents. They are not a step back.</li>
    <li>Teach him to tell you "My tummy hurts". Pain words are worth practising when he is well.</li>
    <li>Handwashing matters more than ever. Watch the <a href="fresh.html">Fresh finish</a> handwashing steps together.</li>
    <li>Offer small sips of water often. Ask a doctor if he can't keep drinks down, has a high fever, blood in his poo, or is very sleepy.</li>
   </ul></div><div>
   <h3>Trips</h3><ul>
    <li>Toilet stop right before leaving, every time. Plan stops on long drives, about every one and a half to two hours.</li>
    <li>Teach "I need the toilet soon", so he tells you while there is still time.</li>
    <li>Train and plane toilets are small, move and flush very loudly. Show him photos or a video first, and go in with him the first time.</li>
    <li>Pack the spare clothes bag and ear defenders.</li>
   </ul>
   <div class="guess"><h3><span class="tag">Guess</span>What this part assumes</h3><ul>
    <li>You travel by car and sometimes by train or plane. Swap in a bus or coach if that is how you travel.</li>
    <li>"Runny poop" is the word used for diarrhoea. Use the words your family uses.</li>
   </ul></div></div></div>""")
if __name__=='__main__':
    for pid,g in GUIDES.items():
        if sys.argv[1:]!=['films']: open(f'{pid}.html','w').write(page(pid,g['title'],g['blurb'],g['guide'],g['chartnote']))
        if pid in FILMS: open(f'{pid}-film.html','w').write(film_page(pid,g['title'],g['blurb'],g['guide'],g['chartnote']))
        print('wrote',pid)
