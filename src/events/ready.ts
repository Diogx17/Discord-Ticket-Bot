import { Client, Events } from "discord.js";

export default {
  name: Events.ClientReady,
  once: true,
  execute(client: Client) {
    console.log(`[LISTO] Sesión iniciada como ${client.user?.tag}`);
    client.user?.setActivity("tickets de soporte 🎫"); // Modifica aqui el Activity del bot
  },
};
