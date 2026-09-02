import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} from 'discord.js';
import { COLORS, EMOJIS } from './config.js';

export function buildNicknameMessage(result) {
  const isAvailable = result.available && !result.invalid;
  const statusEmoji = isAvailable ? EMOJIS.success : EMOJIS.error;
  const color = isAvailable ? COLORS.available : COLORS.unavailable;

  const embed = new EmbedBuilder()
    .setColor(color)
    .setThumbnail(result.headUrl)
    .setDescription(
      [
        `**${EMOJIS.minecraft}・Nickly: ${result.requestedNickname}**`,
        '',
        `<:Lupa:1544846925163929763> **Nick solicitado**: \`${result.requestedNickname}\``,
        `${statusEmoji} **Estado do nickname**: ${result.stateText}`,
        '',
        '**Dados do nickname**:',
        `- **Última vez utilizado**: ${result.details.lastUsed}`,
        `- **Disponível há quanto tempo:** ${result.details.availableSince}`,
        `- **UUID**: \`${result.details.uuid}\``,
        `- **Nome oficial**: \`${result.details.currentName}\``,
        `- **Formato**: ${result.details.format}`,
        `- **Perfil**: ${result.details.accountStatus}`,
        `- **Skin**: ${formatSkin(result)}`,
        `- **Capa**: ${result.details.hasCape ? 'Sim' : 'Não'}`
      ].join('\n')
    );

  if (result.invalid) {
    embed.addFields({
      name: 'Formato inválido',
      value: result.validationError
    });
  }

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`nickly:details:${encodeURIComponent(result.requestedNickname)}`)
      .setLabel('Ver dados')
      .setEmoji(EMOJIS.book)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`nickly:skin:${encodeURIComponent(result.requestedNickname)}`)
      .setLabel('Ver skin')
      .setEmoji(EMOJIS.grassBlock)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`nickly:namemc:${encodeURIComponent(result.requestedNickname)}`)
      .setLabel('NameMC')
      .setEmoji(EMOJIS.exp)
      .setStyle(ButtonStyle.Secondary)
  );

  return {
    content: '',
    embeds: [embed],
    components: [row]
  };
}

export function buildDetailsMessage(result) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.neutral)
    .setTitle(`Dados de ${result.requestedNickname}`)
    .setThumbnail(result.headUrl)
    .addFields(
      {
        name: 'Estado',
        value: result.stateText,
        inline: true
      },
      {
        name: 'UUID',
        value: result.details.uuid,
        inline: false
      },
      {
        name: 'Nome atual',
        value: result.details.currentName,
        inline: true
      },
      {
        name: 'Formato',
        value: result.details.format,
        inline: true
      },
      {
        name: 'Perfil',
        value: result.details.accountStatus,
        inline: false
      },
      {
        name: 'Modelo da skin',
        value: formatSkin(result),
        inline: true
      },
      {
        name: 'Skin',
        value: result.details.skinUrl ? `[Abrir skin](${result.details.skinUrl})` : 'Não disponível',
        inline: true
      },
      {
        name: 'Capa',
        value: result.details.capeUrl ? `[Abrir capa](${result.details.capeUrl})` : 'Não disponível',
        inline: true
      },
      {
        name: 'Links',
        value: `[NameMC](${result.nameMcUrl})`
      }
    )
    .setFooter({
      text: 'A disponibilidade oficial pode ser afetada por cooldown, filtro ou bloqueio interno da Mojang.'
    });

  return { embeds: [embed] };
}

export function buildSkinLinkMessage(result) {
  return {
    content: `${EMOJIS.grassBlock} **Skin de ${result.requestedNickname}:** ${result.skinButtonUrl}`
  };
}

export function buildNameMcLinkMessage(result) {
  return {
    content: `${EMOJIS.exp} **NameMC de ${result.requestedNickname}:** ${result.nameMcUrl}`
  };
}

function formatSkin(result) {
  return result.details.hasCustomSkin
    ? `Customizada (${result.details.skinModel})`
    : result.details.skinModel;
}
