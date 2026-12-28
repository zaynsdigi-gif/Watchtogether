// Sharper screen sharing for WatchTogether. Must load before app.js.
(() => {
const MBPS = 4; // upload used PER VIEWER; lower to 2.5 if it still lags
const md = navigator.mediaDevices;
// iPads report themselves as Macs, so detect them by touch support
const mobile = navigator.maxTouchPoints > 1 && /iPad|iPhone|Android|Macintosh/.test(navigator.userAgent);
if (md?.getDisplayMedia && !mobile) {
  const original = md.getDisplayMedia.bind(md);
  md.getDisplayMedia = (options = {}) => original({
    ...options,
    video: {
      ...(typeof options.video === 'object' ? options.video : {}),
      width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 }
    }
  });
}

async function boost(pc) {
  if (mobile) return;
  for (const sender of pc.getSenders()) {
    if (sender.track?.kind !== 'video') continue;
    const p = sender.getParameters();
    if (!p.encodings?.length) continue;
    p.encodings[0].maxBitrate = MBPS * 1e6;
    p.encodings[0].scaleResolutionDownBy = 1;
    p.degradationPreference = 'balanced';
    try { await sender.setParameters(p); } catch (e) { console.warn('HQ settings not applied', e); }
  }
}

const proto = window.RTCPeerConnection?.prototype;
if (!proto) return;
for (const name of ['setLocalDescription', 'setRemoteDescription']) {
  const original = proto[name];
  proto[name] = async function (...args) {
    const result = await original.apply(this, args);
    if (this.signalingState === 'stable') boost(this);
    return result;
  };
}
})();
