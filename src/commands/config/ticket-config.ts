import {
  ChannelType,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
  TextChannel,
} from "discord.js";
import { Command } from "../../types";
import { prisma } from "../../database/prisma";
import { getOrCreateGuildConfig } from "../../utils/ticketManager";
import { successEmbed } from "../../utils/embeds";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("ticket-config")
    .setDescription("Configura ajustes generales del sistema de tickets")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) =>
      sub
        .setName("log-channel")
        .setDescription("Define el canal donde se enviarán las transcripciones al cerrar tickets")
        .addChannelOption((opt) =>
          opt
            .setName("canal")
            .setDescription("Canal de logs")
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true)
        )
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const guildId = interaction.guildId!;
    await getOrCreateGuildConfig(guildId);

    const sub = interaction.options.getSubcommand();

    if (sub === "log-channel") {
      const canal = interaction.options.getChannel("canal", true) as TextChannel;

      await prisma.guildConfig.update({
        where: { guildId },
        data: { logChannelId: canal.id },
      });

      await interaction.reply({
        embeds: [successEmbed(`Canal de transcripciones configurado en ${canal}.`)],
        ephemeral: true,
      });
    }
  },
};

export default command;
