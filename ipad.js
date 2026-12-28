// Adds a Rotate video button
(() => {
const stage = document.querySelector('#stage'), video = document.querySelector('#video');
const fullBtn = document.querySelector('#full');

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
