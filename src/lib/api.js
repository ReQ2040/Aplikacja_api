const API_BASE_URL = 'https://v3.football.api-sports.io';
const API_KEY = import.meta.env.VITE_API_FOOTBALL_KEY;

function buildUrl(path, params = {}) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    search.set(key, String(value));
  });

  return `${API_BASE_URL}${path}${search.toString() ? `?${search.toString()}` : ''}`;
}

async function request(path, params) {
  if (!API_KEY) {
    throw new Error('Brak klucza API. Uzupełnij VITE_API_FOOTBALL_KEY w pliku .env.');
  }

  const response = await fetch(buildUrl(path, params), {
    method: 'GET',
    headers: {
      'x-apisports-key': API_KEY
    }
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(`Błąd HTTP ${response.status}`);
  }

  const apiErrors = payload?.errors;
  const hasApiErrors = Array.isArray(apiErrors)
    ? apiErrors.length > 0
    : apiErrors && Object.keys(apiErrors).length > 0;

  if (hasApiErrors) {
    throw new Error(`API-Football zwróciło błąd: ${JSON.stringify(apiErrors)}`);
  }

  return {
    ok: true,
    data: payload
  };
}

export function getStatus() {
  return Promise.resolve({
    ok: true,
    hasApiKey: Boolean(API_KEY),
    baseUrl: API_BASE_URL
  });
}

export function getLeagueInfo(params) {
  return request('/leagues', params);
}

export function getFixtures(params) {
  return request('/fixtures', params);
}

export function getStandings(params) {
  return request('/standings', params);
}

export function getTopScorers(params) {
  return request('/players/topscorers', params);
}
