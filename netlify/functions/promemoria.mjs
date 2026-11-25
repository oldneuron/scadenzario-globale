import { runReminders } from "../lib/remind.mjs";
// Ogni giorno alle 06:00 UTC (07:00 o 08:00 in Italia): invia i promemoria dovuti.
export const config = { schedule: "0 6 * * *" };
export default async () => { await runReminders(); };
