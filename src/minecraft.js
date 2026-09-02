import { STEVE_HEAD_URL, STEVE_SKIN_URL } from './config.js';

const USERNAME_REGEX = /^[A-Za-z0-9_]{3,16}$/;
const PROFILE_LOOKUP_URL = 'https://api.minecraftservices.com/minecraft/profile/lookup/name';
const LEGACY_PROFILE_LOOKUP_URL = 'https://api.mojang.com/users/profiles/minecraft';
const SESSION_PROFILE_URL = 'https://sessionserver.mojang.com/session/minecraft/profile';

export function validateNickname(nickname) {
  if (!USERNAME_REGEX.test(nickname)) {
    return 'O nick deve ter de 3 a 16 caracteres e usar apenas letras, números e underline.';
  }

  return null;
}

export async function checkNickname(nickname) {
  const validationError = validateNickname(nickname);

  if (validationError) {
    return {
      nickname,
      requestedNickname: nickname,
      available: false,
      invalid: true,
      stateText: 'nick inválido',
      validationError,
      headUrl: STEVE_HEAD_URL,
      skinButtonUrl: STEVE_SKIN_URL,
      nameMcUrl: getNameMcUrl(nickname),
      details: {
        uuid: 'Não disponível',
        currentName: 'Não disponível',
        lastUsed: 'Não disponível',
        availableSince: 'Não disponível',
        format: 'Inválido',
        accountStatus: 'Não consultado',
        skinModel: 'Steve padrão',
        hasCustomSkin: false,
        hasCape: false,
        skinUrl: null,
        capeUrl: null
      }
    };
  }

  const profile = await lookupCurrentProfile(nickname);
  const available = !profile;
  const textures = profile ? await lookupProfileTextures(profile.id) : null;
  const headUrl = profile ? getHeadUrl(profile.id) : STEVE_HEAD_URL;
  const skinButtonUrl = textures?.skinUrl ?? (profile ? getSkinRenderUrl(profile.id) : STEVE_SKIN_URL);

  return {
    nickname: profile?.name ?? nickname,
    requestedNickname: nickname,
    available,
    invalid: false,
    stateText: available ? 'disponível para uso' : 'já em uso',
    headUrl,
    skinButtonUrl,
    nameMcUrl: getNameMcUrl(nickname),
    details: {
      uuid: profile?.id ?? 'Não disponível',
      currentName: profile?.name ?? 'Não disponível',
      lastUsed: available ? 'Não disponível pela API pública' : 'Agora em uso',
      availableSince: available ? 'Não disponível pela API pública' : 'Não aplicável',
      format: 'Válido',
      accountStatus: available ? 'Nenhum perfil Java atual encontrado' : 'Perfil Java encontrado',
      skinModel: textures?.model ?? (available ? 'Steve padrão' : 'Clássico'),
      hasCustomSkin: Boolean(textures?.skinUrl),
      hasCape: Boolean(textures?.capeUrl),
      skinUrl: textures?.skinUrl ?? null,
      capeUrl: textures?.capeUrl ?? null
    }
  };
}

async function lookupCurrentProfile(nickname) {
  const profile = await requestJson(`${PROFILE_LOOKUP_URL}/${encodeURIComponent(nickname)}`, {
    acceptedStatuses: [200, 404]
  });

  if (profile.status === 200) {
    return profile.body;
  }

  const legacyProfile = await requestJson(`${LEGACY_PROFILE_LOOKUP_URL}/${encodeURIComponent(nickname)}`, {
    acceptedStatuses: [200, 204, 404]
  });

  if (legacyProfile.status === 200) {
    return legacyProfile.body;
  }

  return null;
}

async function lookupProfileTextures(uuid) {
  const profile = await requestJson(`${SESSION_PROFILE_URL}/${encodeURIComponent(uuid)}`, {
    acceptedStatuses: [200, 204, 404, 429, 500, 502, 503],
    timeoutMs: 6000
  });

  if (profile.status !== 200) {
    return null;
  }

  const texturesProperty = profile.body.properties?.find((property) => property.name === 'textures');

  if (!texturesProperty?.value) {
    return null;
  }

  const decodedTextures = JSON.parse(Buffer.from(texturesProperty.value, 'base64').toString('utf8'));
  const skin = decodedTextures.textures?.SKIN;
  const cape = decodedTextures.textures?.CAPE;

  return {
    skinUrl: skin?.url ?? null,
    capeUrl: cape?.url ?? null,
    model: skin?.metadata?.model === 'slim' ? 'Slim' : 'Clássico'
  };
}

async function requestJson(url, options = {}) {
  const acceptedStatuses = options.acceptedStatuses ?? [200];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 10000);

  try {
    const response = await fetch(url, {
      headers: {
        accept: 'application/json',
        'user-agent': 'Nickly Discord Bot'
      },
      signal: controller.signal
    });

    if (!acceptedStatuses.includes(response.status)) {
      throw new Error(`Minecraft API retornou HTTP ${response.status}.`);
    }

    if (response.status !== 200) {
      return { status: response.status, body: null };
    }

    return { status: response.status, body: await response.json() };
  } finally {
    clearTimeout(timeout);
  }
}

function getHeadUrl(uuid) {
  return `https://visage.surgeplay.com/face/256/${uuid}`;
}

function getSkinRenderUrl(uuid) {
  return `https://visage.surgeplay.com/full/512/${uuid}`;
}

function getNameMcUrl(nickname) {
  return `https://namemc.com/search?q=${encodeURIComponent(nickname)}`;
}
