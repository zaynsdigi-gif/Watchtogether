// Hides the host's own preview (stops the mirror tunnel) and adds a Rotate button
(() => {
const stage = document.querySelector('#stage'), video = document.querySelector('#video');
const hostBar = document.querySelector('.bar.host'), fullBtn = document.querySelector('#full');

const css = document.createElement('style');
css.textContent = `
#stage.self video{opacity:0}
#stage.self::after{content:"You are sharing. Your preview is hidden to prevent the mirror effect.";position:absolute;padding:24px;text-align:center;color:#8d8d99}`;
document.head.append(css);

setInterval(() => {
  const live = video.srcObject?.getVideoTracks()[0]?.readyState === 'live';
  stage.classList.toggle('self', !hostBar.hidden && live);
}, 500);

const turns = [0, 270, 90, 180];
let n = 0;
function fit() {
  const deg = turns[n];
  if (!deg) { video.style.cssText = ''; return; }
  const sideways = deg !== 180;
  const w = stage.clientWidth - 20, h = stage.clientHeight - 20;
  video.style.cssText = `position:absolute;left:50%;top:50%;max-width:none;max-height:none;` +
    `width:${sideways ? h : w}px;height:${sideways ? w : h}px;transform:translate(-50%,-50%) rotate(${deg}deg)`;
}
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'btn';
btn.textContent = 'Rotate video';
btn.onclick = () => { n = (n + 1) % turns.length; fit(); };
fullBtn.before(btn);
new ResizeObserver(fit).observe(stage);
})();
