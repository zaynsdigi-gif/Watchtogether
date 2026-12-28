// Stream quality (host) at delay buffer (viewer). I-load bago ang app.js.
(() => {
  const PC = window.RTCPeerConnection;
  if (!PC) return;
  const pcs = new Set();
  const load = (k, d) => { try { return localStorage.getItem('wt-' + k) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem('wt-' + k, v); } catch {} };
  const cfg = { res: load('res', '720'), fps: load('fps', '30'), mode: load('mode', 'motion'), delay: load('delay', '1000') };
  const BITRATE = { '720-30': 2.5e6, '720-60': 4e6, '1080-30': 4.5e6, '1080-60': 7e6 };
  let capture; // screen video track ng host

  window.RTCPeerConnection = class extends PC {
    constructor(...args) { super(...args); pcs.add(this); }
  };

  function tuneCapture() {
    if (!capture || capture.readyState !== 'live') return;
    capture.contentHint = cfg.mode;
    const h = Number(cfg.res);
    capture.applyConstraints({
      width: { ideal: Math.round(h * 16 / 9), max: Math.round(h * 16 / 9) },
      height: { ideal: h, max: h }, frameRate: { ideal: Number(cfg.fps), max: Number(cfg.fps) }
    }).catch(() => {}); // kung ayaw ng browser, ang sender limits pa rin ang gagana
  }

  const md = navigator.mediaDevices;
  if (md?.getDisplayMedia) {
    const original = md.getDisplayMedia.bind(md);
    md.getDisplayMedia = async options => {
      const stream = await original(options);
      capture = stream.getVideoTracks()[0];
      tuneCapture();
      return stream;
    };
  }

  async function tuneSender(sender) {
    const track = sender.track;
    if (track?.kind !== 'video') return;
    track.contentHint = cfg.mode;
    const p = sender.getParameters();
    if (!p.encodings?.length) return; // hindi pa tapos ang connection
    const before = JSON.stringify(p);
    const fps = Number(cfg.fps);
    p.degradationPreference = cfg.mode === 'motion' ? 'maintain-framerate' : 'maintain-resolution';
    for (const e of p.encodings) e.maxFramerate = fps;
    // ang pinakamalaking layer ang may pinakamaliit na scale-down
    const scale = e => e.scaleResolutionDownBy || 1;
    const top = p.encodings.reduce((x, y) => (scale(y) <= scale(x) ? y : x));
    const height = track.getSettings().height || Number(cfg.res);
    top.maxBitrate = BITRATE[cfg.res + '-' + cfg.fps];
    if (p.encodings.length === 1) top.scaleResolutionDownBy = Math.max(1, height / Number(cfg.res));
    if (JSON.stringify(p) !== before) await sender.setParameters(p).catch(() => {});
  }

  function tuneReceiver(r) {
    const ms = Number(cfg.delay);
    // audio at video pareho, para hindi mawala sa sync
    if ('jitterBufferTarget' in r) r.jitterBufferTarget = ms;
    else if ('playoutDelayHint' in r) r.playoutDelayHint = ms / 1000;
  }

  function apply() {
    for (const pc of pcs) {
      if (pc.connectionState === 'closed') { pcs.delete(pc); continue; }
      pc.getSenders().forEach(tuneSender);
      pc.getReceivers().forEach(tuneReceiver);
    }
  }
  setInterval(apply, 2000); // inuulit para sa mga bagong viewer

  function select(label, key, options, cls) {
    const wrap = document.createElement('label');
    wrap.className = cls;
    wrap.append(label + ' ');
    const el = document.createElement('select');
    el.className = 'btn';
    for (const [value, text] of options) el.add(new Option(text, value));
    el.value = cfg[key];
    if (el.selectedIndex < 0) el.selectedIndex = 0;
    cfg[key] = el.value;
    el.onchange = () => {
      cfg[key] = el.value;
      save(key, el.value);
      if (key !== 'delay') tuneCapture();
      apply();
    };
    wrap.append(el);
    return wrap;
  }

  const style = document.createElement('style');
  style.textContent = '#room select option{background:#17131f;color:#fff}#room .viewer[hidden]~.delay-setting{display:none}';
  document.head.append(style);

  const [hostBar, viewBar] = document.querySelectorAll('#room .bar');
  hostBar.append(
    select('Resolution', 'res', [['720', '720p'], ['1080', '1080p']], 'host-setting'),
    select('FPS', 'fps', [['30', '30'], ['60', '60']], 'host-setting'),
    select('Priority', 'mode', [['motion', 'Smooth'], ['detail', 'Sharp']], 'host-setting')
  );
  viewBar.querySelector('.viewer').after(
    select('Delay', 'delay', [['0', 'Off'], ['500', '0.5 sec'], ['1000', '1 sec'], ['2000', '2 sec']], 'delay-setting')
  );
})();
