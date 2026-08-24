import { Client } from "discord.js";
import fs from "node:fs";
import path from "node:path";

export function loadEvents(client: Client) {
  const eventsPath = path.join(__dirname, "..", "events");
  const eventFiles = fs
    .readdirSync(eventsPath)
    .filter((f) => f.endsWith(".ts") || f.endsWith(".js"));

  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const imported = require(filePath);
    const event = imported.default ?? imported.event;

    if (!event || !event.name || !event.execute) {
      console.warn(`[WARN] El archivo ${filePath} no exporta un Event válido, se omite.`);
      continue;
    }

    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
  }

  console.log(`[EVENTOS] ${eventFiles.length} eventos cargados.`);
}
