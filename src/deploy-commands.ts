import { REST, Routes } from "discord.js";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config";
import { Command } from "./types";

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

async function main() {
  const commandsPath = path.join(__dirname, "commands");
  const files = walk(commandsPath);

  const commandsJson = files.map((filePath) => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const imported = require(filePath);
    const command: Command = imported.default ?? imported.command;
    return command.data.toJSON();
  });

  const rest = new REST().setToken(config.token);

  console.log(`Registrando ${commandsJson.length} comando(s)...`);

  if (config.guildId) {
    await rest.put(Routes.applicationGuildCommands(config.clientId, config.guildId), {
      body: commandsJson,
    });
    console.log(`Comandos registrados en el servidor ${config.guildId}.`);
  } else {
    await rest.put(Routes.applicationCommands(config.clientId), { body: commandsJson });
    console.log("Comandos registrados globalmente.");
  }
}

main().catch((error) => {
  console.error("Error registrando comandos:", error);
  process.exit(1);
});
