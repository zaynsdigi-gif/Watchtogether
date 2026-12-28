import { api, saveKey, getKey, inviteLink } from "./room.js";
import { connect, share, stopShare, send, RoomEvent, Track } from "./livekit.js";

const $ = (id) => document.getElementById(id);
const video = $("video");
let room, roomId, isHost = false, audios = [], timer;

function toast(text) {
  $("toast").textContent = text; $("toast").className = "show";
  clearTimeout(timer); timer = setTimeout(() => ($("toast").className = ""), 4000);
}
function line(text, who) {
  const p = document.createElement("p");
  const s = document.createElement("small");
  s.textContent = `${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ${who || ""} `;
  p.append(s, document.createTextNode(text)); // text only, so no injected HTML
  $("messages").append(p); $("messages").scrollTop = 1e9;
}
function people() {
  const all = [room.localParticipant, ...room.remoteParticipants.values()];
  $("count").textContent = all.length;
  $("people").replaceChildren(...all.map((p) => {
    const li = document.createElement("li");
    li.textContent = (p.name || "Guest") + (p.permissions?.canPublish ? " (host)" : "");
    return li;
  }));
}
function attach(track) {
  if (track.kind === "video") { track.attach(video); $("waiting").hidden = true; }
  else { const a = track.attach(); a.volume = $("volume").value; audios.push(a); document.body.append(a); }
}
function detach(track) {
  track.detach().forEach((el) => { if (el !== video) el.remove(); });
  if (track.kind === "video") { video.srcObject = null; $("waiting").hidden = false; }
}
function setup(r) {
  room = r;
  r.on(RoomEvent.TrackSubscribed, (t) => { attach(t); if (t.kind === "video") line("The stream started."); })
   .on(RoomEvent.TrackUnsubscribed, (t) => { detach(t); if (t.kind === "video") line("The stream ended."); })
   .on(RoomEvent.LocalTrackPublished, (pub) => { if (pub.source === Track.Source.ScreenShare) { pub.track.attach(video); video.muted = true; $("waiting").hidden = true; } })
   .on(RoomEvent.LocalTrackUnpublished, (pub) => { if (pub.source === Track.Source.ScreenShare) { video.srcObject = null; $("waiting").hidden = false; } })
   .on(RoomEvent.ParticipantConnected, (p) => { people(); line(`${p.name} joined.`); })
   .on(RoomEvent.ParticipantDisconnected, (p) => { people(); line(`${p.name} left.`); })
   .on(RoomEvent.DataReceived, (data, p, kind, topic) => { if (topic === "chat" && p) line(new TextDecoder().decode(data).slice(0, 500), p.name); })
   .on(RoomEvent.Reconnecting, () => ($("status").textContent = "Reconnecting"))
   .on(RoomEvent.Reconnected, () => { $("status").textContent = "Connected"; people(); })
   .on(RoomEvent.ConnectionQualityChanged, (q, p) => { if (p === r.localParticipant) $("status").textContent = `Connected, ${q} signal`; })
   .on(RoomEvent.AudioPlaybackStatusChanged, () => ($("sound").hidden = r.canPlaybackAudio))
   .on(RoomEvent.Disconnected, () => { $("status").textContent = "Disconnected"; audios.forEach((a) => a.remove()); toast("You left the room, or it ended."); setTimeout(() => (location.href = location.pathname), 2500); });
}
async function enter(action) {
  const name = $("name").value.trim();
  if (!name) return toast("Enter your name first.");
  const code = $("code").value.trim().toLowerCase();
  if (action === "join" && !code) return toast("Enter a room ID.");
  $("create").disabled = $("join").disabled = true;
  try {
    const d = await api({ action, name, room: code, hostKey: getKey(code) });
    roomId = d.room; isHost = d.isHost;
    if (d.hostKey) saveKey(roomId, d.hostKey);
    await connect(d.url, d.token, setup);
    history.replaceState(null, "", "?room=" + roomId);
    $("home").hidden = true; $("room").hidden = false;
    document.querySelectorAll(".host").forEach((e) => (e.hidden = !isHost));
    document.querySelector(".viewer").hidden = isHost;
    $("roomId").textContent = roomId; $("status").textContent = "Connected";
    $("sound").hidden = room.canPlaybackAudio; people();
  } catch (e) { toast(e.message); }
  $("create").disabled = $("join").disabled = false;
}

document.addEventListener("click", (e) => {
  const b = e.target.closest(".btn"); if (!b) return;
  b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
});
$("create").onclick = () => enter("create");
$("join").onclick = () => enter("join");
document.querySelectorAll("[data-share]").forEach((b) => (b.onclick = async () => {
  try {
    await stopShare(room); await share(room, b.dataset.share);
    if (!room.localParticipant.getTrackPublication(Track.Source.ScreenShareAudio))
      toast("No sound is being shared. Share a tab and turn on tab audio.");
  } catch (e) { toast(e.name === "NotAllowedError" ? "Sharing was cancelled or blocked. Allow it and try again." : "This browser could not share: " + e.message); }
}));
$("stop").onclick = () => stopShare(room);
$("mute").onclick = async () => {
  const pub = room.localParticipant.getTrackPublication(Track.Source.ScreenShareAudio);
  if (!pub) return toast("There is no shared audio.");
  await (pub.isMuted ? pub.unmute() : pub.mute());
  $("mute").textContent = pub.isMuted ? "Unmute audio" : "Mute audio";
};
$("end").onclick = () => api({ action: "end", room: roomId, hostKey: getKey(roomId) }).catch((e) => toast(e.message));
$("leave").onclick = () => room.disconnect();
$("copy").onclick = () => navigator.clipboard.writeText(inviteLink(roomId)).then(() => toast("Link copied"));
$("full").onclick = () => $("stage").requestFullscreen?.() ?? video.webkitEnterFullscreen?.();
$("chatToggle").onclick = () => ($("chat").hidden = !$("chat").hidden);
$("sound").onclick = () => room.startAudio();
$("volume").oninput = () => audios.forEach((a) => (a.volume = $("volume").value));
$("chatForm").onsubmit = async (e) => {
  e.preventDefault();
  const text = $("msg").value.trim(); if (!text) return;
  try { await send(room, text); line(text, "You"); $("msg").value = ""; } catch { toast("Message not sent. Try again."); }
};
$("code").value = new URLSearchParams(location.search).get("room") || "";
