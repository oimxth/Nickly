import { createServer } from 'node:http';
import { checkNickname } from './minecraft.js';

const PORT = Number(process.env.API_PORT ?? 3000);

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

  if (request.method === 'GET' && url.pathname === '/health') {
    sendJson(response, 200, { ok: true });
    return;
  }

  if (request.method === 'GET' && url.pathname.startsWith('/api/verificar/')) {
    const nickname = decodeURIComponent(url.pathname.replace('/api/verificar/', '')).trim();

    if (!nickname) {
      sendJson(response, 400, { error: 'Informe um nick.' });
      return;
    }

    try {
      sendJson(response, 200, await checkNickname(nickname));
    } catch (error) {
      console.error(error);
      sendJson(response, 502, { error: 'Não foi possível consultar esse nick agora.' });
    }

    return;
  }

  sendJson(response, 404, {
    error: 'Rota não encontrada.',
    routes: ['/health', '/api/verificar/:nick']
  });
});

server.listen(PORT, () => {
  console.log(`API Nickly ouvindo em http://localhost:${PORT}.`);
});

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body, null, 2));
}
