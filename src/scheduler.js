/**
 * LyricScheduler — plant Lyric-Zeilenwechsel mit setTimeout.
 * Garantiert hoechstens ein Discord-Update pro Lyric-Zeile.
 */
export class LyricScheduler {
  /** @type {Array<{timeMs: number, text: string}>} */
  #lyrics = [];

  /** @type {(line: {timeMs: number, text: string}) => void} */
  #onLineChange;

  /** @type {number[]} */
  #timers = [];

  /** @type {number} Der Date.now()-Anker als start() zuletzt aufgerufen wurde */
  #startedAt = 0;

  /** @type {number} Der Spotify progressMs als start() aufgerufen wurde */
  #startProgressMs = 0;

  /**
   * @param {Array<{timeMs: number, text: string}>} lyricsArray
   * @param {(line: {timeMs: number, text: string}) => void} onLineChange
   */
  constructor(lyricsArray, onLineChange) {
    this.#lyrics = lyricsArray;
    this.#onLineChange = onLineChange;
  }

  /**
   * Startet die Planung ab der angegebenen Wiedergabeposition.
   * @param {number} progressMs - Aktuelle Wiedergabeposition in ms
   */
  start(progressMs) {
    this.stop();

    this.#startedAt = Date.now();
    this.#startProgressMs = progressMs;

    let firedImmediate = false;

    // Letzte bereits vergangene Zeile sofort feuern
    const passedLines = this.#lyrics.filter((l) => l.timeMs <= progressMs);
    if (passedLines.length > 0) {
      const current = passedLines[passedLines.length - 1];
      const t = setTimeout(() => this.#onLineChange(current), 0);
      this.#timers.push(t);
      firedImmediate = true;
    }

    // Alle zukuenftigen Zeilen einplanen
    for (const line of this.#lyrics) {
      const delay = line.timeMs - progressMs;
      if (delay <= 0) continue;

      const t = setTimeout(() => {
        this.#onLineChange(line);
      }, delay);
      this.#timers.push(t);
    }

    if (!firedImmediate && this.#lyrics.length > 0) {
      console.log('[Scheduler] Keine vergangenen Zeilen gefunden — warte auf erste Lyric-Zeile.');
    }
  }

  /**
   * Stoppt alle ausstehenden Timer.
   */
  stop() {
    for (const t of this.#timers) {
      clearTimeout(t);
    }
    this.#timers = [];
  }

  /**
   * Neustart ab einer neuen Wiedergabeposition (z.B. nach einem Sprung).
   * @param {number} newProgressMs
   */
  restart(newProgressMs) {
    console.log(`[Scheduler] Neustart bei ${(newProgressMs / 1000).toFixed(1)}s`);
    this.start(newProgressMs);
  }

  /**
   * Geschaetzte aktuelle Wiedergabeposition.
   * @returns {number}
   */
  get estimatedProgressMs() {
    return this.#startProgressMs + (Date.now() - this.#startedAt);
  }
}
