// Reaction at comment buttons sa ibabaw ng video. I-load PAGKATAPOS ng reactions.js.
(() => {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), form = $('chatForm'), msg = $('msg');
  const css = document.createElement('style');
  css.textContent = `
#stage{position:relative}
.ov{position:absolute;bottom:14px;z-index:20;display:flex;align-items:center;gap:8px}
.ov.l{left:14px;max-width:calc(100% - 86px)}
.glass{border:1px solid #ffffff30;color:#fff;background:linear-gradient(135deg,#ffffff2e,#ffffff08 50%,#8b5cf62e);
box-shadow:inset 0 1px 1px #ffffff55,inset 0 -2px 4px #8b5cf640,0 4px 16px #0007;
-webkit-backdrop-filter:blur(12px) saturate(180%);backdrop-filter:blur(12px) saturate(180%)}
.orb{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;padding:0;cursor:pointer;opacity:.6;transition:opacity .2s,transform .2s}
.orb:hover,.orb:focus-visible,.ov.open .orb{opacity:1}
.orb:active{transform:scale(.9)}
.orb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.tray{display:flex;min-width:0;padding:4px 8px;border-radius:22px;visibility:hidden;opacity:0;transform-origin:left center}
.tray #reacts{padding:0;gap:6px;scrollbar-width:none}
.tray #reacts button{width:46px;height:46px}
.tray{transition:visibility 0s .25s,opacity .25s,transform .25s,filter .25s;transform:translateX(-30px) scaleX(.4);filter:blur(8px)}
.ov.open .tray{visibility:visible;opacity:1;transform:none;filter:none;transition:opacity .3s,transform .4s cubic-bezier(.2,.9,.2,1.2),filter .4s}
.say{position:absolute;right:14px;bottom:14px;z-index:21;display:flex;align-items:center;border-radius:99px;padding:0;margin:0}
.say input{width:0;min-width:0;border:0;background:none;color:#fff;font:inherit;padding:0;opacity:0;visibility:hidden;outline:0;
filter:blur(8px);transition:width .4s cubic-bezier(.2,.9,.2,1),padding .4s,opacity .25s,filter .4s,visibility 0s .4s}
.say.open{background:#0006}
.say.open input{width:min(260px,55vw);padding:0 8px 0 16px;opacity:1;visibility:visible;filter:none;transition:width .4s cubic-bezier(.2,.9,.2,1),padding .4s,opacity .3s,filter .4s}
.say.open .orb{opacity:1}
#stage.fs{position:fixed;left:0;top:0;width:100%;height:100vh;max-width:none;aspect-ratio:auto;margin:0;border-radius:0;background:#000;z-index:1000}
.fs-lock,.fs-lock body{overflow:hidden}
.fs-lock #toast{z-index:1001}
.exit{position:absolute;top:14px;right:14px;z-index:22;display:none}
#stage.full .exit{display:grid}
#stage.full .orb{opacity:.85}
#stage.idle .exit{opacity:0;pointer-events:none}
.ov,.say{transition:opacity .4s}
#stage.idle .ov,#stage.idle .say:not(:focus-within){opacity:.22}
@media(max-width:600px){.ov.l.open~.say:not(.open){opacity:0;pointer-events:none}.tray #reacts button{width:40px;height:40px}#stage.idle .ov.l.open~.say:not(.open){opacity:0}}
`;
  document.head.append(css);

  stage.insertAdjacentHTML('beforeend', `
<div class="ov l">
  <button type="button" class="orb glass" aria-label="Reactions" aria-expanded="false"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2.2 4 2.2 4-2.2 4-2.2M9 9.5v.5M15 9.5v.5"/></svg></button>
  <div class="tray glass"></div>
</div>
<form class="say glass">
  <input maxlength="500" placeholder="Say something" aria-label="Comment" autocomplete="off">
  <button class="orb glass" aria-label="Comment"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg></button>
</form>`);

  const left = stage.querySelector('.ov.l'), toggle = left.querySelector('.orb');
  const say = stage.querySelector('.say'), box = say.querySelector('input'), sayBtn = say.querySelector('button');
  const commentIcon = sayBtn.innerHTML;
  const sendIcon = '<svg viewBox="0 0 24 24"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>';

  // dumadaan sa existing chat para makarating sa lahat
  function send(text) {
    const draft = msg.value;
    msg.value = text;
    form.requestSubmit();
    if (draft) setTimeout(() => (msg.value = draft), 600);
  }

  toggle.onclick = () => toggle.setAttribute('aria-expanded', left.classList.toggle('open'));
  // ilipat ang picture reactions ng reactions.js papunta sa loob ng button
  const reacts = $('reacts');
  if (reacts) left.querySelector('.tray').append(reacts);

  function openSay(open) {
    say.classList.toggle('open', open);
    sayBtn.innerHTML = open ? sendIcon : commentIcon;
    sayBtn.setAttribute('aria-label', open ? 'Send' : 'Comment');
    if (open) box.focus(); else box.blur();
  }
  // Send button: buksan, i-send, o isara kapag walang laman
  say.onsubmit = e => {
    e.preventDefault();
    if (!say.classList.contains('open')) return openSay(true);
    const text = box.value.trim();
    if (text) { send(text); box.value = ''; }
    openSay(false);
    if (stage.classList.contains('fs') && !native()) goNative();
  };
  box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') openSay(false); };

  // ---- Fullscreen na kasama pa rin ang buttons at reactions ----
  // Sa iPad/iPhone, native video player (walang buttons) o umaalis sa fullscreen kapag
  // nag-type, kaya doon ay pinupuno na lang ng stage ang buong screen.
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  stage.insertAdjacentHTML('beforeend',
    '<button type="button" class="orb glass exit" aria-label="Exit fullscreen" title="Exit fullscreen (Esc)"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>');
  const exit = stage.querySelector('.exit'), vv = window.visualViewport;

  // sinusundan ang nakikitang screen para hindi matakpan ng keyboard ang type box
  function fit() {
    if (!stage.classList.contains('fs')) return;
    stage.style.top = (vv ? vv.offsetTop : 0) + 'px';
    stage.style.height = (vv ? vv.height : innerHeight) + 'px';
  }
  function fill(on) {
    stage.classList.toggle('fs', on);
    document.documentElement.classList.toggle('fs-lock', on);
    if (on) fit(); else stage.style.top = stage.style.height = '';
    sync();
  }
  vv?.addEventListener('resize', fit);
  vv?.addEventListener('scroll', fit);
  addEventListener('resize', fit);
  const native = () => document.fullscreenElement || document.webkitFullscreenElement;
  const leaveNative = () => (document.exitFullscreen || document.webkitExitFullscreen).call(document);

  // X: nawawala kapag walang galaw o touch; reaction at comment: lumalabo lang
  let timer;
  function wake() {
    stage.classList.remove('idle');
    clearTimeout(timer);
    if (stage.classList.contains('full')) timer = setTimeout(() => stage.classList.add('idle'), 2500);
  }
  function sync() {
    stage.classList.toggle('full', native() === stage || stage.classList.contains('fs'));
    wake();
  }
  for (const type of ['pointermove', 'pointerdown', 'pointerup', 'keydown', 'input'])
    addEventListener(type, wake, true);
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);

  function close() {
    fill(false);
    if (native()) leaveNative();
  }
  // iPad: totoong fullscreen para mawala ang bars ng Safari (wala nito sa iPhone at Messenger)
  function goNative() {
    const request = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (request && !navigator.standalone) Promise.resolve(request.call(stage)).catch(() => {});
  }
  // Umaalis ang iPad sa fullscreen kapag lumabas ang keyboard: panatilihing puno ang page.
  // Kapag iba ang dahilan (X o swipe ng Safari), tuluyan nang lumabas.
  function nativeEnded() {
    if (!native() && !say.classList.contains('open')) fill(false);
  }
  document.addEventListener('fullscreenchange', nativeEnded);
  document.addEventListener('webkitfullscreenchange', nativeEnded);
  exit.onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  $('leave')?.addEventListener('click', close);

  // sa window nakikinig para mauna sa fullscreen code ng app.js at reactions.js
  addEventListener('click', e => {
    if (!e.target.closest('#full')) return;
    e.stopPropagation();
    if (native() || stage.classList.contains('fs')) return close();
    if (apple) { fill(true); return goNative(); }
    const request = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (!request) return fill(true);
    Promise.resolve(request.call(stage)).catch(() => fill(true));
  }, true);
})();
