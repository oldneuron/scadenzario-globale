import { runReminders } from "../lib/remind.mjs";
// Prova promemoria dal pulsante nell'app (protetto dal PIN).
export default async (req) => {
  const pin = (process.env.APP_PIN || "").trim();
  if (!pin) return new Response("APP_PIN non impostato", { status: 503 });
  if (req.method !== "POST" || (req.headers.get("x-pin") || "").trim() !== pin)
    return new Response("PIN errato", { status: 401 });
  const b = await req.json().catch(() => ({}));
  return Response.json(await runReminders({ test: !!b.test }));
};
