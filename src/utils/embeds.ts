import { EmbedBuilder } from "discord.js";

const COLOR_PRIMARY = 0x5865f2;
const COLOR_SUCCESS = 0x57f287;
const COLOR_ERROR = 0xed4245;

export function baseEmbed(): EmbedBuilder {
  return new EmbedBuilder().setColor(COLOR_PRIMARY).setTimestamp();
}

export function successEmbed(description: string): EmbedBuilder {
  return new EmbedBuilder().setColor(COLOR_SUCCESS).setDescription(`✅ ${description}`);
}

export function errorEmbed(description: string): EmbedBuilder {
  return new EmbedBuilder().setColor(COLOR_ERROR).setDescription(`❌ ${description}`);
}
