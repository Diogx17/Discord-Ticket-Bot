import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonInteraction,
  ButtonStyle,
  ChannelType,
  ChatInputCommandInteraction,
  Guild,
  GuildMember,
  OverwriteResolvable,
  PermissionFlagsBits,
  StringSelectMenuInteraction,
  TextChannel,
  User,
} from "discord.js";

import { createTranscript } from "discord-html-transcripts";
import { prisma } from "../database/prisma";

import {
  baseEmbed,
  errorEmbed,
  successEmbed,
} from "./embeds";

/**
 * Obtiene o crea la configuración del servidor.
 */
export async function getOrCreateGuildConfig(
  guildId: string
) {
  return prisma.guildConfig.upsert({
    where: {
      guildId,
    },
    update: {},
    create: {
      guildId,
    },
  });
}

/**
 * Limpia el nombre de una categoría para utilizarlo
 * en el nombre del canal.
 *
 * Ejemplos:
 *
 * Soporte       -> soporte
 * Reportes      -> reportes
 * Ayuda General -> ayuda-general
 * Compras 🛒    -> compras
 */
function formatCategoryName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/**
 * Comprueba si un miembro puede gestionar/cerrar tickets.
 *
 * Puede hacerlo:
 *
 * - Administrador
 * - ManageGuild
 * - ManageChannels
 * - ManageMessages
 * - Staff de la categoría
 */
function canManageTicket(
  member: GuildMember,
  staffRoleId: string
): boolean {
  if (
    member.permissions.has(
      PermissionFlagsBits.Administrator
    )
  ) {
    return true;
  }

  if (
    member.permissions.has(
      PermissionFlagsBits.ManageGuild
    )
  ) {
    return true;
  }

  if (
    member.permissions.has(
      PermissionFlagsBits.ManageChannels
    )
  ) {
    return true;
  }

  if (
    member.permissions.has(
      PermissionFlagsBits.ManageMessages
    )
  ) {
    return true;
  }

  return member.roles.cache.has(staffRoleId);
}

/**
 * Crea un ticket nuevo.
 */
export async function createTicket(
  interaction: StringSelectMenuInteraction,
  categoryId: string
) {
  const guild = interaction.guild as Guild;
  const member = interaction.member as GuildMember;

  /**
   * Buscar categoría.
   */
  const category =
    await prisma.ticketCategory.findUnique({
      where: {
        id: categoryId,
      },
    });

  if (!category) {
    await interaction.reply({
      embeds: [
        errorEmbed(
          "Esa categoría ya no existe."
        ),
      ],
      ephemeral: true,
    });

    return;
  }

  /**
   * Buscar ticket abierto del usuario
   * en esta categoría.
   */
  const existing =
    await prisma.ticket.findFirst({
      where: {
        guildId: guild.id,
        userId: member.id,
        categoryId: category.id,
        status: "OPEN",
      },
    });

  /**
   * Si existe un ticket OPEN...
   */
  if (existing) {
    /**
     * Comprobar si el canal todavía existe.
     */
    const existingChannel =
      guild.channels.cache.get(
        existing.channelId
      );

    /**
     * CASO 1:
     *
     * El ticket sigue abierto y el canal existe.
     *
     * Bloqueamos la creación.
     */
    if (existingChannel) {
      await interaction.reply({
        embeds: [
          errorEmbed(
            `Ya tienes un ticket abierto en <#${existing.channelId}>.`
          ),
        ],
        ephemeral: true,
      });

      return;
    }

    /**
     * CASO 2:
     *
     * En la BD aparece como OPEN,
     * pero el canal ya no existe.
     *
     * Esto es precisamente lo que queremos
     * solucionar.
     *
     * Marcamos el ticket antiguo como CLOSED.
     */
    await prisma.ticket.update({
      where: {
        id: existing.id,
      },

      data: {
        status: "CLOSED",
        closedAt: new Date(),
        closedBy: null,
      },
    });
  }

  /**
   * Deferir respuesta.
   */
  await interaction.deferReply({
    ephemeral: true,
  });

  /**
   * Obtener configuración.
   */
  const guildConfig =
    await getOrCreateGuildConfig(guild.id);

  /**
   * Siguiente número.
   */
  const nextNumber =
    guildConfig.ticketCounter + 1;

  /**
   * Formato:
   *
   * 1 -> 0001
   * 25 -> 0025
   */
  const ticketNumber =
    nextNumber
      .toString()
      .padStart(4, "0");

  /**
   * Nombre limpio de la categoría.
   */
  const categoryName =
    formatCategoryName(category.name);

  /**
   * Permisos.
   */
  const overwrites: OverwriteResolvable[] = [
    {
      id: guild.roles.everyone.id,
      deny: [
        PermissionFlagsBits.ViewChannel,
      ],
    },

    {
      id: member.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
      ],
    },

    {
      id: category.staffRoleId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageMessages,
      ],
    },

    {
      id: guild.members.me!.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ManageChannels,
        PermissionFlagsBits.ReadMessageHistory,
      ],
    },
  ];

  /**
   * Crear canal.
   *
   * Ejemplo:
   *
   * ticket-0001・soporte
   */
  const channel = await guild.channels.create({
    name: `ticket-${ticketNumber}・${categoryName}`,

    type: ChannelType.GuildText,

    parent:
      category.parentChannelId ??
      undefined,

    permissionOverwrites: overwrites,

    topic:
      `Ticket #${ticketNumber} | ` +
      `Usuario: ${member.id} | ` +
      `Categoría: ${category.name}`,
  });

  /**
   * Guardar ticket.
   */
  await prisma.$transaction([
    prisma.guildConfig.update({
      where: {
        guildId: guild.id,
      },

      data: {
        ticketCounter: nextNumber,
      },
    }),

    prisma.ticket.create({
      data: {
        number: nextNumber,
        guildId: guild.id,
        channelId: channel.id,
        userId: member.id,
        categoryId: category.id,
        status: "OPEN",
      },
    }),
  ]);

  /**
   * Embed de bienvenida.
   */
  const welcomeEmbed = baseEmbed()
    .setTitle(
      `🎫 Ticket #${ticketNumber} — ${category.name}`
    )
    .setDescription(
      `Hola ${member}, gracias por abrir un ticket.\n` +
        (
          category.description
            ? `**Motivo:** ${category.description}\n\n`
            : "\n"
        ) +
        `El equipo de <@&${category.staffRoleId}> ` +
        `te atenderá en breve.\n` +
        `Usa el botón de abajo para cerrar este ` +
        `ticket cuando el asunto esté resuelto.`
    )
    .setFooter({
      text: `Categoría: ${category.name}`,
    });

  /**
   * Botón cerrar.
   *
   * Los permisos se comprueban en closeTicket().
   */
  const closeRow =
    new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(
            "ticket_close_button"
          )
          .setLabel("Cerrar Ticket")
          .setEmoji("🔒")
          .setStyle(
            ButtonStyle.Danger
          )
      );

  /**
   * Enviar mensaje inicial.
   */
  await channel.send({
    content:
      `${member} | <@&${category.staffRoleId}>`,

    embeds: [welcomeEmbed],

    components: [closeRow],
  });

  /**
   * Confirmación.
   */
  await interaction.editReply({
    embeds: [
      successEmbed(
        `Tu ticket ha sido creado: ${channel}`
      ),
    ],
  });
}

/**
 * Devuelve el ticket asociado al canal.
 */
export async function getTicketByChannel(
  channelId: string
) {
  return prisma.ticket.findUnique({
    where: {
      channelId,
    },

    include: {
      category: true,
    },
  });
}

/**
 * Cierra un ticket.
 */
export async function closeTicket(
  interaction:
    | ButtonInteraction
    | ChatInputCommandInteraction,
  reason?: string
) {
  const channel =
    interaction.channel as TextChannel;

  /**
   * Buscar ticket.
   */
  const ticket =
    await getTicketByChannel(
      channel.id
    );

  if (!ticket) {
    await interaction.reply({
      embeds: [
        errorEmbed(
          "Este canal no es un ticket activo."
        ),
      ],
      ephemeral: true,
    });

    return;
  }

  /**
   * Comprobar miembro.
   */
  const member =
    interaction.member as GuildMember;

  /**
   * Solo staff/moderadores.
   */
  if (
    !canManageTicket(
      member,
      ticket.category.staffRoleId
    )
  ) {
    await interaction.reply({
      embeds: [
        errorEmbed(
          "Solo los moderadores y miembros del equipo de soporte pueden cerrar tickets."
        ),
      ],
      ephemeral: true,
    });

    return;
  }

  /**
   * Comprobar estado.
   */
  if (ticket.status === "CLOSED") {
    await interaction.reply({
      embeds: [
        errorEmbed(
          "Este ticket ya está cerrado."
        ),
      ],
      ephemeral: true,
    });

    return;
  }

  /**
   * IMPORTANTE:
   *
   * Cerramos el ticket en la BD ANTES
   * de generar la transcripción.
   *
   * Así nunca se queda OPEN por un
   * error posterior.
   */
  await prisma.ticket.update({
    where: {
      id: ticket.id,
    },

    data: {
      status: "CLOSED",
      closedAt: new Date(),
      closedBy: interaction.user.id,
    },
  });

  /**
   * Responder.
   */
  await interaction.reply({
    embeds: [
      successEmbed(
        `Ticket #${ticket.number} cerrado correctamente.`
      ),
    ],
  });

  /**
   * Configuración del servidor.
   */
  const guildConfig =
    await getOrCreateGuildConfig(
      channel.guild.id
    );

  /**
   * Generar transcripción.
   */
  let transcript;

  try {
    transcript =
      await createTranscript(channel, {
        limit: -1,

        returnType:
          "attachment" as any,

        filename:
          `ticket-${ticket.number}.html`,

        saveImages: true,

        poweredBy: false,
      });
  } catch (error) {
    console.error(
      `Error generando transcript del ticket #${ticket.number}:`,
      error
    );

    transcript = null;
  }

  /**
   * Enviar logs.
   */
  if (
    guildConfig.logChannelId &&
    transcript
  ) {
    try {
      const logChannel =
        channel.guild.channels.cache.get(
          guildConfig.logChannelId
        ) as TextChannel | undefined;

      if (logChannel) {
        const logEmbed = baseEmbed()
          .setTitle(
            `🎫 Ticket #${ticket.number} cerrado`
          )
          .addFields(
            {
              name: "Usuario",
              value: `<@${ticket.userId}>`,
              inline: true,
            },

            {
              name: "Cerrado por",
              value: `${interaction.user}`,
              inline: true,
            },

            {
              name: "Categoría",
              value: ticket.category.name,
              inline: true,
            },

            {
              name: "Motivo",
              value:
                reason ??
                "No especificado",
            }
          );

        await logChannel.send({
          embeds: [logEmbed],
          files: [transcript],
        });
      }
    } catch (error) {
      console.error(
        `Error enviando transcript del ticket #${ticket.number}:`,
        error
      );
    }
  }

  /**
   * Avisar antes de eliminar.
   */
  await channel
    .send({
      embeds: [
        baseEmbed().setDescription(
          `🔒 Ticket cerrado por ${interaction.user}. ` +
          `Este canal se eliminará en 10 segundos.`
        ),
      ],
    })
    .catch(() => null);

  /**
   * Eliminar canal.
   */
  setTimeout(() => {
    channel
      .delete()
      .catch(() => null);
  }, 10_000);
}

/**
 * Añade un usuario a un ticket.
 */
export async function addMemberToTicket(
  interaction: ChatInputCommandInteraction,
  user: User
) {
  const channel =
    interaction.channel as TextChannel;

  const ticket =
    await getTicketByChannel(
      channel.id
    );

  if (!ticket) {
    await interaction.reply({
      embeds: [
        errorEmbed(
          "Este canal no es un ticket."
        ),
      ],
      ephemeral: true,
    });

    return;
  }

  await channel.permissionOverwrites.edit(
    user.id,
    {
      ViewChannel: true,
      SendMessages: true,
      ReadMessageHistory: true,
    }
  );

  await interaction.reply({
    embeds: [
      successEmbed(
        `${user} ha sido añadido al ticket.`
      ),
    ],
  });
}

/**
 * Elimina un usuario de un ticket.
 */
export async function removeMemberFromTicket(
  interaction: ChatInputCommandInteraction,
  user: User
) {
  const channel =
    interaction.channel as TextChannel;

  const ticket =
    await getTicketByChannel(
      channel.id
    );

  if (!ticket) {
    await interaction.reply({
      embeds: [
        errorEmbed(
          "Este canal no es un ticket."
        ),
      ],
      ephemeral: true,
    });

    return;
  }

  await channel.permissionOverwrites.delete(
    user.id
  );

  await interaction.reply({
    embeds: [
      successEmbed(
        `${user} ha sido eliminado del ticket.`
      ),
    ],
  });
}