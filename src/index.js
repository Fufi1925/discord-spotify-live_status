import 'dotenv/config';
import { getCurrentTrack } from './spotify.js';
import { getLyrics } from './lyrics.js';
import { setCustomStatus, clearCustomStatus, onUnauthorized } from './status.js';
import { LyricScheduler } from './scheduler.js';
import { getToken, clearToken } from './config.js';
import { runSetup } from './setup.js';

const POLL_INTERVAL_MS = 1_000;
const SEEK_THRESHOLD_MS = 3_000;

// ── Zustand ───────────────────────────────────────────────────────────────────

let currentTrackId = null;
let scheduler = null;
let lastProgressMs = 0;
let lastPollTime = 0;

// ── Lyric-Wechsel-Handler ─────────────────────────────────────────────────────

async function onLineChange(line) {
  const rawText = line.text?.trim() || '';
  const text = rawText.length >= 2 ? rawText : (rawText + ' ♪').trim().padEnd(2, '♪');

  console.log(`[Lyric] ${text}`);

  setCustomStatus(text);
}

// ── Poll-Schleife ─────────────────────────────────────────────────────────────

async function poll() {
  try {
    const track = await getCurrentTrack();

    const now = Date.now();

    // ── Nichts wird gespielt ─────────────────────────────────────────────────
    if (!track || !track.isPlaying) {
      if (currentTrackId !== null) {
        console.log('[Main] Wiedergabe gestoppt oder pausiert. Status geloescht.');
        if (scheduler) {
          scheduler.stop();
          scheduler = null;
        }
        currentTrackId = null;
        clearCustomStatus();
      }

      lastPollTime = now;
      return;
    }

    // ── Track gewechselt ─────────────────────────────────────────────────────
    if (track.trackId !== currentTrackId) {
      console.log(`[Main] Neuer Song -> "${track.trackName}" von ${track.artistName}`);

      currentTrackId = track.trackId;

      if (scheduler) {
        scheduler.stop();
        scheduler = null;
      }

      const lyrics = await getLyrics(track.trackId, track.trackName, track.artistName, track.albumName, track.durationMs);

      if (lyrics && lyrics.length > 0) {
        scheduler = new LyricScheduler(lyrics, onLineChange);
        scheduler.start(track.progressMs);
      } else {
        setCustomStatus(`🎵 ${track.trackName} — ${track.artistName}`);
      }
    }

    // ── Sprung erkannt (gleicher Track) ──────────────────────────────────────
    else if (scheduler && lastPollTime > 0) {
      const elapsed = now - lastPollTime;
      const expectedProgress = lastProgressMs + elapsed;
      const drift = Math.abs(track.progressMs - expectedProgress);

      if (drift > SEEK_THRESHOLD_MS) {
        console.log(
          `[Main] Sprung erkannt (Abweichung ${(drift / 1000).toFixed(1)}s). Neusynchronisation.`
        );
        scheduler.restart(track.progressMs);
      }
    }

    lastProgressMs = track.progressMs;
    lastPollTime = now;
  } catch (err) {
    console.error('[Main] Poll-Fehler:', err.message);
  }
}

// ── Einstiegspunkt ────────────────────────────────────────────────────────────

let pollInterval = null;

async function startPolling() {
  if (pollInterval) clearInterval(pollInterval);
  currentTrackId = null;
  if (scheduler) { scheduler.stop(); scheduler = null; }
  await poll();
  pollInterval = setInterval(poll, POLL_INTERVAL_MS);
}

async function main() {
  console.log('');
  console.log('  ╔══════════════════════════════════════════╗');
  console.log('  ║   🎵 Discord Lyrics Status 🎵           ║');
  console.log('  ║   made by Fufi                           ║');
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');

  // --reset: Token loeschen und Setup neu starten
  if (process.argv.includes('--reset')) {
    console.log('[Setup] --reset: Token geloescht, Setup wird neu gestartet...');
    clearToken();
  }

  // 401-Handler: Alles stoppen, Setup neu starten, dann fortfahren
  onUnauthorized(async () => {
    if (pollInterval) { clearInterval(pollInterval); pollInterval = null; }
    if (scheduler) { scheduler.stop(); scheduler = null; }
    currentTrackId = null;

    console.log('\n[Setup] Token abgelaufen. Browser oeffnet fuer neuen Token...');
    await runSetup();
    console.log('[Setup] ✓ Neuer Token gespeichert. Weiter mit Musik-Ueberwachung.\n');
    await startPolling();
  });

  // Erststart: Kein Token -> Browser-Setup oeffnen
  if (!getToken()) {
    console.log('[Setup] Kein Token gefunden. Browser oeffnet fuer Einrichtung...');
    await runSetup();
    console.log('[Setup] ✓ Einrichtung abgeschlossen. Musik-Ueberwachung gestartet.\n');
  } else {
    console.log('   Token: OK  |  Ctrl+C zum Beenden.\n');
  }

  await startPolling();
}

// Sauber beenden
process.on('SIGINT', async () => {
  console.log('\n[Main] Beende...');
  if (scheduler) scheduler.stop();
  clearCustomStatus();
  console.log('[Main] Discord-Status zurueckgesetzt. Tschuess! 👋');
  process.exit(0);
});

main();
