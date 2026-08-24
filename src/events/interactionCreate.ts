import { Client, Events, Interaction } from "discord.js";

import { closeTicket, createTicket } from "../utils/ticketManager";
import { errorEmbed } from "../utils/embeds";

import { handleTicketPanelModal } from "../commands/panel/ticket-panel";
// ⚠️ Ajusta esta ruta si tu ticket-panel.ts está en otra carpeta.

export default {
  name: Events.InteractionCreate,
  once: false,

  async execute(interaction: Interaction, client: Client) {
    try {
      // --- Slash commands ---
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(
          interaction.commandName
        );

        if (!command) return;

        await command.execute(interaction);
        return;
      }

      // --- Modal de configuración del panel ---
      if (
        interaction.isModalSubmit() &&
        interaction.customId.startsWith("ticket_panel_modal:")
      ) {
        await handleTicketPanelModal(interaction);
        return;
      }

      // --- Selector de categorías del panel ---
      if (
        interaction.isStringSelectMenu() &&
        interaction.customId === "ticket_select_menu"
      ) {
        const categoryId = interaction.values[0];

        await createTicket(
          interaction,
          categoryId
        );

        return;
      }

      // --- Botón "Cerrar Ticket" ---
      if (
        interaction.isButton() &&
        interaction.customId === "ticket_close_button"
      ) {
        await closeTicket(interaction);
        return;
      }
    } catch (error) {
      console.error(
        "Error manejando la interacción:",
        error
      );

      const payload = {
        embeds: [
          errorEmbed(
            "Ocurrió un error al procesar la acción."
          ),
        ],
        ephemeral: true,
      };

      if (interaction.isRepliable()) {
        if (
          interaction.replied ||
          interaction.deferred
        ) {
          await interaction
            .followUp(payload)
            .catch(() => null);
        } else {
          await interaction
            .reply(payload)
            .catch(() => null);
        }
      }
    }
  },
};