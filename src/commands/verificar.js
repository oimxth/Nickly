import { SlashCommandBuilder } from 'discord.js';
import { EMOJIS } from '../config.js';
import { buildNicknameMessage } from '../embed.js';
import { checkNickname } from '../minecraft.js';

export const verificarCommand = {
  data: new SlashCommandBuilder()
    .setName('verificar')
    .setDescription('Verifica a disponibilidade de um nick do Minecraft.')
    .addStringOption((option) =>
      option
        .setName('nick')
        .setDescription('Nickname do Minecraft que você deseja verificar.')
        .setMinLength(1)
        .setMaxLength(16)
        .setRequired(true)
    ),

  async execute(interaction) {
    const nick = interaction.options.getString('nick', true).trim();

    await interaction.reply(`${EMOJIS.loading} **»** Verificando...`);

    try {
      const result = await checkNickname(nick);
      await interaction.editReply(buildNicknameMessage(result));
    } catch (error) {
      console.error(error);

      await interaction.editReply({
        content: `${EMOJIS.error} **»** Não consegui consultar esse nick agora. Tente novamente em alguns instantes.`,
        embeds: [],
        components: []
      });
    }
  }
};
