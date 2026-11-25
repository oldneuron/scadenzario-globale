import { runCheck } from "../lib/check.mjs";
// Controllo manuale dal pulsante "Controlla ora" (protetto dal PIN).
export default async (req) => {
  const pin = (process.env.APP_PIN || "").trim();
  if (!pin) return new Response("APP_PIN non impostato", { status: 503 });
  if (req.method !== "POST" || (req.headers.get("x-pin") || "").trim() !== pin)
    return new Response("PIN errato", { status: 401 });
  return Response.json(await runCheck());
};
