import { Client, Collection } from "discord.js";
import fs from "node:fs";
import path from "node:path";
import { Command } from "../types";


export function loadCommands(client: Client) {
  client.commands = new Collection<string, Command>();

  const commandsPath = path.join(__dirname, "..", "commands");
  const commandFiles = walk(commandsPath);

  for (const filePath of commandFiles) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const imported = require(filePath);
    const command: Command | undefined = imported.default ?? imported.command;

    if (!command || !command.data || !command.execute) {
      console.warn(`[WARN] El archivo ${filePath} no exporta un Command válido, se omite.`);
      continue;
    }

    client.commands.set(command.data.name, command);
  }

  console.log(`[COMANDOS] ${client.commands.size} comandos cargados.`);
}

function walk(dir: string): string[] {
  let results: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".js")) {
      results.push(fullPath);
    }
  }

  return results;
}
