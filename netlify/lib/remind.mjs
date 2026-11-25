import { getStore } from "@netlify/blobs";
// Promemoria via ntfy: una volta a 14 giorni e una volta a 7 giorni dalla scadenza.
const todayIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const dd = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const it = (iso) => iso.split("-").reverse().join("/");

async function push(body, urgent) {
  await fetch("https://ntfy.sh/" + process.env.NTFY_TOPIC.trim(), {
    method: "POST",
    headers: { Title: "Scadenzario Globale - promemoria", Priority: urgent ? "high" : "default", Tags: "calendar" },
    body,
  });
}

export async function runReminders({ test = false } = {}) {
  if (!(process.env.NTFY_TOPIC || "").trim())
    return { ok: false, reason: "La variabile NTFY_TOPIC non è impostata su Netlify." };
  if (test) {
    await push("Prova riuscita: i promemoria a 14 e a 7 giorni arriveranno qui.", false);
    return { ok: true, sent: 1, test: true };
  }
  const s = getStore("scadenzario");
  const state = await s.get("state", { type: "json" });
  if (!state || !Array.isArray(state.items)) return { ok: true, sent: 0 };
  const sent = (await s.get("reminders", { type: "json" })) || {};
  const today = dd(todayIso());
  const lines = [];
  let urgent = false;
  for (const i of state.items) {
    if (!i.due) continue;
    const d = dd(i.due) - today;
    if (d < 0 || d > 14) continue;
    const k14 = `${i.id}|${i.due}|14`, k7 = `${i.id}|${i.due}|7`;
    const what = `${i.title}${i.subj ? " (" + i.subj + ")" : ""} - ${it(i.due)}`;
    if (d <= 7 && !sent[k7]) {
      sent[k7] = sent[k14] = todayIso(); urgent = true;
      lines.push(`${d === 0 ? "OGGI" : d === 1 ? "DOMANI" : "tra " + d + " giorni"}: ${what}`);
    } else if (d > 7 && !sent[k14]) {
      sent[k14] = todayIso();
      lines.push(`tra ${d} giorni: ${what}`);
    }
  }
  if (lines.length) await push(lines.map((l) => "• " + l).join("\n"), urgent);
  await s.setJSON("reminders", Object.fromEntries(Object.entries(sent).slice(-400)));
  return { ok: true, sent: lines.length };
}
