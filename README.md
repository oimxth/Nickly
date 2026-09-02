<div align="center">

# 🔎 Nickly

**Encontre nicknames disponíveis no Minecraft diretamente pelo Discord.**

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![Discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?style=flat-square&logo=discord&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

</div>

---

## ✨ Sobre

O **Nickly** é um bot para Discord desenvolvido com **discord.js**, criado para consultar a disponibilidade de nicknames do Minecraft de forma rápida e simples.

Além de verificar se um nick está disponível ou em uso, o bot também permite consultar informações do jogador, visualizar sua skin e acessar seu perfil no NameMC.

### Principais recursos

- 🔎 Verificação através do comando `/verificar <nick>`;
- 🟢 Identificação de nicks disponíveis ou em uso;
- 👤 Informações do jogador, como nome e UUID;
- 🖼️ Cabeça e skin do jogador;
- 🔗 Acesso rápido ao perfil no NameMC;
- 🌐 API HTTP para consultas externas.

---

## 🚀 Instalação

Instale as dependências:

```bash
npm install
```

Crie o `.env` utilizando o `.env.example`:

```env
DISCORD_TOKEN=seu_token
DISCORD_CLIENT_ID=id_do_bot
DISCORD_GUILD_ID=id_do_servidor
```

Registre os comandos:

```bash
npm run deploy
```

Inicie o bot:

```bash
npm start
```

> `DISCORD_GUILD_ID` é opcional, mas recomendado para testes.

---

## 🌐 API

Para iniciar somente a API:

```bash
npm run api
```

Para iniciar o bot e a API juntos:

```bash
npm run start:all
```

Rotas disponíveis:

```http
GET /health
GET /api/verificar/:nick
```

Exemplo:

```text
http://localhost:3000/api/verificar/Notch
```

---

## ⚠️ Observações

Algumas informações, como o histórico completo de nomes e a data exata em que um nickname ficou disponível, não são fornecidas de forma confiável pelas APIs públicas do Minecraft.

A disponibilidade também pode ser afetada por **cooldowns, filtros ou outras restrições da Mojang**.

> [!IMPORTANT]
> Nunca publique seu `.env` ou `DISCORD_TOKEN` no GitHub.

---

<div align="center">

Desenvolvido com **Node.js + discord.js**

</div>