import "./types";
import { Client, GatewayIntentBits } from "discord.js";
import { config } from "./config";
import { loadCommands } from "./handlers/loadCommands";
import { loadEvents } from "./handlers/loadEvents";

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
});

loadCommands(client);
loadEvents(client);

client.login(config.token);

process.on("unhandledRejection", (error) => {
  console.error("Promesa rechazada sin manejar:", error);
});
