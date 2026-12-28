import { CONFIG } from "./config.js";

export async function api(body) {
  const res = await fetch(CONFIG.tokenUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not reach the room server. Check config.js.");
  return data;
}
// The host key proves you created the room. It stays in this browser only.
export const saveKey = (id, key) => localStorage.setItem("wt-" + id, key);
export const getKey = (id) => localStorage.getItem("wt-" + id) || undefined;
export const inviteLink = (id) => `${location.origin}${location.pathname}?room=${id}`;
