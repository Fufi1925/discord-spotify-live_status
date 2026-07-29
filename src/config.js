import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const CONFIG_DIR = join(
  process.env.APPDATA || join(homedir(), '.config'),
  'discord-lyrics-status'
);
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

let _cache = null;

function read() {
  if (_cache) return _cache;
  try {
    if (existsSync(CONFIG_FILE)) {
      _cache = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'));
      return _cache;
    }
  } catch {}
  return {};
}

/**
 * Gibt den Discord-User-Token zurueck.
 * Prioritaet: Umgebungsvariable → AppData-Konfig.
 */
export function getToken() {
  if (process.env.DISCORD_USER_TOKEN) return process.env.DISCORD_USER_TOKEN;
  return read().userToken || null;
}

/**
 * Loescht den gespeicherten Token aus AppData.
 */
export function clearToken() {
  _cache = null;
  try {
    if (existsSync(CONFIG_FILE)) {
      const updated = { ...read() };
      delete updated.userToken;
      writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2), 'utf8');
    }
  } catch {}
  console.log('[Config] Token geloescht.');
}

/**
 * Speichert einen neuen Token in AppData.
 */
export function saveToken(token) {
  _cache = null;
  mkdirSync(CONFIG_DIR, { recursive: true });
  const updated = { ...read(), userToken: token };
  _cache = updated;
  writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2), 'utf8');
  console.log(`[Config] Token gespeichert in ${CONFIG_FILE}`);
}
