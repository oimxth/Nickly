import 'dotenv/config';
import {
  Client,
  Collection,
  Events,
  GatewayIntentBits
} from 'discord.js';
import { verificarCommand } from './commands/verificar.js';
import {
  buildDetailsMessage,
  buildNameMcLinkMessage,
  buildSkinLinkMessage
} from './embed.js';
import { checkNickname } from './minecraft.js';

const { DISCORD_TOKEN } = process.env;

if (!DISCORD_TOKEN) {
  throw new Error('Preencha DISCORD_TOKEN no arquivo .env.');
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection([[verificarCommand.data.name, verificarCommand]]);

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Nickly online como ${readyClient.user.tag}.`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);

    if (!command) {
      return;
    }

    await command.execute(interaction);
    return;
  }

  if (interaction.isButton() && interaction.customId.startsWith('nickly:')) {
    const [, action, encodedNickname] = interaction.customId.split(':');
    const nickname = decodeURIComponent(encodedNickname);

    await interaction.deferReply({ ephemeral: true });

    try {
      const result = await checkNickname(nickname);
      const message = {
        details: buildDetailsMessage,
        skin: buildSkinLinkMessage,
        namemc: buildNameMcLinkMessage
      }[action]?.(result);

      if (!message) {
        await interaction.editReply('Botão desconhecido.');
        return;
      }

      await interaction.editReply(message);
    } catch (error) {
      console.error(error);
      await interaction.editReply('Não consegui carregar os dados desse nick agora.');
    }
  }
});

client.login(DISCORD_TOKEN);
