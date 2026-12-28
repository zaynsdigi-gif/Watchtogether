import { Room, RoomEvent, Track } from "https://cdn.jsdelivr.net/npm/livekit-client@2.15.0/+esm";
export { RoomEvent, Track };

export async function connect(url, token, setup) {
  const room = new Room({ adaptiveStream: true, dynacast: true });
  setup(room); // attach listeners before connecting
  await room.connect(url, token);
  return room;
}
export const share = (room, surface) =>
  room.localParticipant.setScreenShareEnabled(true, { audio: true, video: { displaySurface: surface } });
export const stopShare = (room) => room.localParticipant.setScreenShareEnabled(false);
export const send = (room, text) =>
  room.localParticipant.publishData(new TextEncoder().encode(text), { reliable: true, topic: "chat" });
