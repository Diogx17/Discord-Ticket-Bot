import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { Command } from "../../types";
import { addMemberToTicket, closeTicket, removeMemberFromTicket } from "../../utils/ticketManager";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Comandos para gestionar el ticket actual (úsalo dentro de un canal de ticket)")
    .addSubcommand((sub) =>
      sub
        .setName("close")
        .setDescription("Cierra el ticket actual y genera la transcripción")
        .addStringOption((opt) =>
          opt.setName("motivo").setDescription("Motivo del cierre").setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("add")
        .setDescription("Añade a un usuario al ticket actual")
        .addUserOption((opt) => opt.setName("usuario").setDescription("Usuario a añadir").setRequired(true))
    )
    .addSubcommand((sub) =>
      sub
        .setName("remove")
        .setDescription("Elimina a un usuario del ticket actual")
        .addUserOption((opt) => opt.setName("usuario").setDescription("Usuario a eliminar").setRequired(true))
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const sub = interaction.options.getSubcommand();

    if (sub === "close") {
      const motivo = interaction.options.getString("motivo") ?? undefined;
      await closeTicket(interaction, motivo);
      return;
    }

    if (sub === "add") {
      const usuario = interaction.options.getUser("usuario", true);
      await addMemberToTicket(interaction, usuario);
      return;
    }

    if (sub === "remove") {
      const usuario = interaction.options.getUser("usuario", true);
      await removeMemberFromTicket(interaction, usuario);
      return;
    }
  },
};

export default command;
