// LRCLIB — kostenlos, kein API-Key, keine Ratenbegrenzung
// Docs: https://lrclib.net/docs
const BASE_URL = 'https://lrclib.net/api';

/** In-Memory-Cache: trackId → lyricsArray | null */
const cache = new Map();

// ── LRC-Parser ────────────────────────────────────────────────────────────────

/**
 * Parst einen LRC-String in ein Array von { timeMs, text }-Objekten.
 * Unterstuetzt [mm:ss.xx] und [mm:ss.xxx] Formate.
 */
function parseLRC(lrc) {
  const lines = [];
  const regex = /^\[(\d{2}):(\d{2})\.(\d{2,3})\]\s*(.*)$/;

  for (const rawLine of lrc.split('\n')) {
    const match = rawLine.trim().match(regex);
    if (!match) continue;

    const [, mm, ss, cs, text] = match;
    const ms =
      parseInt(mm, 10) * 60_000 +
      parseInt(ss, 10) * 1_000 +
      (cs.length === 3 ? parseInt(cs, 10) : parseInt(cs, 10) * 10);

    lines.push({ timeMs: ms, text: text.trim() });
  }

  return lines.sort((a, b) => a.timeMs - b.timeMs);
}

// ── Oeffentliche API ──────────────────────────────────────────────────────────

/**
 * Ruft synchronisierte Lyrics von LRCLIB ab und parst sie.
 * Gibt ein Array von { timeMs, text } oder null zurueck, falls nicht gefunden.
 *
 * @param {string} trackId    Track-ID (nur fuer Caching)
 * @param {string} trackName
 * @param {string} artistName
 * @param {string} albumName
 * @param {number} durationMs
 * @returns {Promise<Array<{timeMs: number, text: string}>|null>}
 */
export async function getLyrics(trackId, trackName, artistName, albumName = '', durationMs = 0) {
  if (cache.has(trackId)) {
    return cache.get(trackId);
  }

  try {
    const params = new URLSearchParams({
      track_name: trackName,
      artist_name: artistName,
    });
    if (albumName) params.set('album_name', albumName);
    if (durationMs > 0) params.set('duration', Math.round(durationMs / 1000).toString());

    const res = await fetch(`${BASE_URL}/get?${params}`);

    if (res.status === 404) {
      console.log(`[Lyrics] Nicht gefunden auf LRCLIB: "${trackName}" von ${artistName}`);
      cache.set(trackId, null);
      return null;
    }

    if (!res.ok) {
      throw new Error(`LRCLIB HTTP ${res.status}`);
    }

    const data = await res.json();

    if (!data?.syncedLyrics) {
      console.log(`[Lyrics] Keine synchronisierten Lyrics fuer "${trackName}" — nur plain verfuegbar`);
      cache.set(trackId, null);
      return null;
    }

    const lines = parseLRC(data.syncedLyrics);
    console.log(`[Lyrics] ${lines.length} synchronisierte Zeilen geladen fuer "${trackName}"`);
    cache.set(trackId, lines);
    return lines;
  } catch (err) {
    console.error(`[Lyrics] Fehler:`, err.message);
    cache.set(trackId, null);
    return null;
  }
}
