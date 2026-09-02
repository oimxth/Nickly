import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { verificarCommand } from './commands/verificar.js';

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID) {
  throw new Error('Preencha DISCORD_TOKEN e DISCORD_CLIENT_ID no arquivo .env.');
}

const commands = [verificarCommand.data.toJSON()];
const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);

const route = DISCORD_GUILD_ID
  ? Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID)
  : Routes.applicationCommands(DISCORD_CLIENT_ID);

await rest.put(route, { body: commands });

console.log(
  DISCORD_GUILD_ID
    ? 'Comando /verificar registrado no servidor configurado.'
    : 'Comando /verificar registrado globalmente.'
);
