import {
  ChannelType,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { TicketCategory } from "@prisma/client";
import { Command } from "../../types";
import { prisma } from "../../database/prisma";
import { getOrCreateGuildConfig } from "../../utils/ticketManager";
import { baseEmbed, errorEmbed, successEmbed } from "../../utils/embeds";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("ticket-category")
    .setDescription("Gestiona las categorías/tipos de ticket del servidor")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) =>
      sub
        .setName("add")
        .setDescription("Crea una nueva categoría de ticket")
        .addStringOption((opt) =>
          opt.setName("nombre").setDescription("Nombre de la categoría (ej: Soporte)").setRequired(true)
        )
        .addRoleOption((opt) =>
          opt.setName("rol-staff").setDescription("Rol que atenderá estos tickets").setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName("emoji").setDescription("Emoji para el menú (ej: 🎫)").setRequired(false)
        )
        .addStringOption((opt) =>
          opt.setName("descripcion").setDescription("Descripción breve mostrada en el ticket").setRequired(false)
        )
        .addChannelOption((opt) =>
          opt
            .setName("categoria-discord")
            .setDescription("Categoría de Discord donde se crearán los canales de este tipo")
            .addChannelTypes(ChannelType.GuildCategory)
            .setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("remove")
        .setDescription("Elimina una categoría de ticket")
        .addStringOption((opt) =>
          opt.setName("nombre").setDescription("Nombre exacto de la categoría").setRequired(true)
        )
    )
    .addSubcommand((sub) => sub.setName("list").setDescription("Lista las categorías configuradas")),

  async execute(interaction: ChatInputCommandInteraction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId!;

    await getOrCreateGuildConfig(guildId);

    if (sub === "add") {
      const nombre = interaction.options.getString("nombre", true);
      const rolStaff = interaction.options.getRole("rol-staff", true);
      const emoji = interaction.options.getString("emoji") ?? undefined;
      const descripcion = interaction.options.getString("descripcion") ?? undefined;
      const categoriaDiscord = interaction.options.getChannel("categoria-discord");

      const exists = await prisma.ticketCategory.findUnique({
        where: { guildId_name: { guildId, name: nombre } },
      });

      if (exists) {
        await interaction.reply({
          embeds: [errorEmbed(`Ya existe una categoría llamada **${nombre}**.`)],
          ephemeral: true,
        });
        return;
      }

      await prisma.ticketCategory.create({
        data: {
          guildId,
          name: nombre,
          emoji,
          description: descripcion,
          staffRoleId: rolStaff.id,
          parentChannelId: categoriaDiscord?.id,
        },
      });

      await interaction.reply({
        embeds: [successEmbed(`Categoría **${nombre}** creada correctamente.`)],
        ephemeral: true,
      });
      return;
    }

    if (sub === "remove") {
      const nombre = interaction.options.getString("nombre", true);

      const category = await prisma.ticketCategory.findUnique({
        where: { guildId_name: { guildId, name: nombre } },
      });

      if (!category) {
        await interaction.reply({
          embeds: [errorEmbed(`No existe ninguna categoría llamada **${nombre}**.`)],
          ephemeral: true,
        });
        return;
      }

      await prisma.ticketCategory.delete({ where: { id: category.id } });

      await interaction.reply({
        embeds: [successEmbed(`Categoría **${nombre}** eliminada.`)],
        ephemeral: true,
      });
      return;
    }

    if (sub === "list") {
      const categories = await prisma.ticketCategory.findMany({ where: { guildId } });

      if (categories.length === 0) {
        await interaction.reply({
          embeds: [errorEmbed("No hay categorías configuradas todavía. Usa `/ticket-category add`.")],
          ephemeral: true,
        });
        return;
      }

      const embed = baseEmbed()
        .setTitle("📂 Categorías de ticket")
        .setDescription(
          categories
            .map(
              (c: TicketCategory) =>
                `${c.emoji ?? "🎫"} **${c.name}** — Staff: <@&${c.staffRoleId}>${
                  c.parentChannelId ? ` — Canal padre: <#${c.parentChannelId}>` : ""
                }`
            )
            .join("\n")
        );

      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },
};

export default command;
