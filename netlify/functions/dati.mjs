import { getStore } from "@netlify/blobs";
// Salva/legge i dati dell'app, protetti dal PIN (variabile APP_PIN).
export default async (req) => {
  const pin = (process.env.APP_PIN || "").trim();
  if (!pin) return new Response("APP_PIN non impostato", { status: 503 });
  if ((req.headers.get("x-pin") || "").trim() !== pin) return new Response("PIN errato", { status: 401 });
  try {
    const s = getStore("scadenzario");
    if (req.method === "GET") {
      const state = await s.get("state", { type: "json" });
      const alerts = (await s.get("alerts", { type: "json" })) || [];
      const meta = await s.get("meta", { type: "json" });
      return Response.json({ state, alerts, meta });
    }
    if (req.method === "PUT") {
      const b = await req.json();
      if (b.state) await s.setJSON("state", b.state);
      if (Array.isArray(b.alerts)) await s.setJSON("alerts", b.alerts);
      return Response.json({ ok: true });
    }
    return new Response("Metodo non supportato", { status: 405 });
  } catch (e) {
    return new Response("Errore archivio: " + (e && e.message ? e.message : e), { status: 500 });
  }
};
