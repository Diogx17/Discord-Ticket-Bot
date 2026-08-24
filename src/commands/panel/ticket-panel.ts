import {
  ActionRowBuilder,
  ChannelType,
  ChatInputCommandInteraction,
  ModalBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
  StringSelectMenuBuilder,
  TextInputBuilder,
  TextInputStyle,
  TextChannel,
} from "discord.js";

import { TicketCategory } from "@prisma/client";
import { Command } from "../../types";
import { prisma } from "../../database/prisma";

import {
  baseEmbed,
  errorEmbed,
  successEmbed,
} from "../../utils/embeds";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("ticket-panel")
    .setDescription("Gestiona el panel de creación de tickets")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)

    .addSubcommand((sub) =>
      sub
        .setName("send")
        .setDescription("Publica el panel con el menú de categorías")

        .addChannelOption((opt) =>
          opt
            .setName("canal")
            .setDescription("Canal donde se publicará el panel")
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true)
        )
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand !== "send") return;

    const canal = interaction.options.getChannel(
      "canal",
      true
    ) as TextChannel;

    /*
     * Guardamos el ID del canal temporalmente dentro
     * del customId del modal.
     *
     * Después, cuando el usuario envíe el modal,
     * podremos recuperar el canal.
     */
    const modal = new ModalBuilder()
      .setCustomId(`ticket_panel_modal:${canal.id}`)
      .setTitle("Configurar panel de tickets");

    // TÍTULO
    const tituloInput = new TextInputBuilder()
      .setCustomId("titulo")
      .setLabel("Título del panel")
      .setPlaceholder("🎟️ CENTRO DE SOPORTE")
      .setStyle(TextInputStyle.Short)
      .setRequired(true)
      .setMaxLength(256);

    // DESCRIPCIÓN
    const descripcionInput = new TextInputBuilder()
      .setCustomId("descripcion")
      .setLabel("Descripción del panel")
      .setPlaceholder(
        "Escribe aquí la información que aparecerá en el panel..."
      )
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true)
      .setMaxLength(4000);

    // FOOTER
    const footerInput = new TextInputBuilder()
      .setCustomId("footer")
      .setLabel("Texto del footer")
      .setPlaceholder("Tu servidor")
      .setStyle(TextInputStyle.Short)
      .setRequired(false)
      .setMaxLength(2048);

    // ICONO DEL FOOTER
    const footerImagenInput = new TextInputBuilder()
      .setCustomId("footer_imagen")
      .setLabel("URL del icono del footer")
      .setPlaceholder("https://ejemplo.com/icon.png")
      .setStyle(TextInputStyle.Short)
      .setRequired(false)
      .setMaxLength(500);

    // FILAS DEL MODAL
    const tituloRow =
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        tituloInput
      );

    const descripcionRow =
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        descripcionInput
      );

    const footerRow =
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        footerInput
      );

    const footerImagenRow =
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        footerImagenInput
      );

    modal.addComponents(
      tituloRow,
      descripcionRow,
      footerRow,
      footerImagenRow
    );

    await interaction.showModal(modal);
  },
};

/*
 * Esta función se encarga de procesar el Modal.
 *
 * IMPORTANTE:
 * Tu handler de interactionCreate debe llamar a esta función
 * cuando interaction.isModalSubmit() sea true.
 */
export async function handleTicketPanelModal(
  interaction: any
) {
  if (!interaction.isModalSubmit()) return;

  if (
    !interaction.customId.startsWith(
      "ticket_panel_modal:"
    )
  ) {
    return;
  }

  try {
    const channelId =
      interaction.customId.split(":")[1];

    if (!channelId) {
      await interaction.reply({
        embeds: [
          errorEmbed(
            "No se pudo determinar el canal donde publicar el panel."
          ),
        ],
        ephemeral: true,
      });

      return;
    }

    const canal =
      interaction.guild?.channels.cache.get(
        channelId
      ) as TextChannel | undefined;

    if (!canal) {
      await interaction.reply({
        embeds: [
          errorEmbed(
            "No se encontró el canal seleccionado."
          ),
        ],
        ephemeral: true,
      });

      return;
    }

    // Obtener datos del Modal
    const titulo =
      interaction.fields.getTextInputValue(
        "titulo"
      );

    const descripcion =
      interaction.fields.getTextInputValue(
        "descripcion"
      );

    const footer =
      interaction.fields.getTextInputValue(
        "footer"
      ) || null;

    const footerImagen =
      interaction.fields.getTextInputValue(
        "footer_imagen"
      ) || null;

    const guildId = interaction.guildId;

    if (!guildId) {
      await interaction.reply({
        embeds: [
          errorEmbed(
            "No se pudo determinar el servidor."
          ),
        ],
        ephemeral: true,
      });

      return;
    }

    /*
     * Obtener categorías configuradas
     */
    const categories =
      await prisma.ticketCategory.findMany({
        where: {
          guildId,
        },
      });

    if (categories.length === 0) {
      await interaction.reply({
        embeds: [
          errorEmbed(
            "No hay categorías configuradas. Crea al menos una con `/ticket-category add` antes de enviar el panel."
          ),
        ],
        ephemeral: true,
      });

      return;
    }

    /*
     * Crear embed
     */
    const embed = baseEmbed()
      .setTitle(titulo)
      .setDescription(descripcion);

    /*
     * Footer
     */
    if (footer || footerImagen) {
      embed.setFooter({
        text: footer || "Centro de Soporte",
        ...(footerImagen
          ? {
              iconURL: footerImagen,
            }
          : {}),
      });
    }

    /*
     */
    const selectMenu =
      new StringSelectMenuBuilder()
        .setCustomId("ticket_select_menu")
        .setPlaceholder(
          "Selecciona una categoría..."
        )
        .addOptions(
          categories.map(
            (c: TicketCategory) => ({
              label: c.name,
              description:
                c.description?.slice(
                  0,
                  100
                ) || undefined,
              value: c.id,
              emoji:
                c.emoji || undefined,
            })
          )
        );

    const row =
      new ActionRowBuilder<StringSelectMenuBuilder>()
        .addComponents(selectMenu);

    const message = await canal.send({
      embeds: [embed],
      components: [row],
    });

    await prisma.ticketPanel.create({
      data: {
        guildId,
        channelId: canal.id,
        messageId: message.id,
        title: titulo,
      },
    });

    /*
     * Confirmación
     */
    await interaction.reply({
      embeds: [
        successEmbed(
          `Panel publicado correctamente en ${canal}.`
        ),
      ],
      ephemeral: true,
    });
  } catch (error) {
    console.error(
      "Error al crear el panel de tickets:",
      error
    );

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({
        embeds: [
          errorEmbed(
            "Ha ocurrido un error al crear el panel de tickets."
          ),
        ],
        ephemeral: true,
      });
    } else {
      await interaction.reply({
        embeds: [
          errorEmbed(
            "Ha ocurrido un error al crear el panel de tickets."
          ),
        ],
        ephemeral: true,
      });
    }
  }
}

export default command;