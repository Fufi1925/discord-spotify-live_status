# 🎵 Discord Lyrics Status — made by Fufi

**Echtzeit Spotify-Lyrics als Discord-Status.**

![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-blau)
![Plattform: Windows](https://img.shields.io/badge/Plattform-Windows-lightgrey)
![Node.js](https://img.shields.io/badge/node-%3E%3D18-gruen)

---

## Ueberblick

Discord Lyrics Status liest den aktuell spielenden Song aus Spotify ueber Windows SMTC (System Media Transport Controls), holt synchronisierte Lyrics von [LRCLIB](https://lrclib.net/) und aktualisiert deinen Discord-Status Zeile fuer Zeile — perfekt synchron zur Musik.

**Keine Spotify-API. Kein Spotify Premium. Kein Setup ausser einem Discord-Token.**

---

## ✨ Features

- **Echtzeit-Lyrics** — jede Zeile wird zum genauen Timestamp gefeuert
- **Kein Setup** — beim ersten Start oeffnet sich eine Browser-Seite fuer den Token
- **Keine verlorenen Zeilen** — eine Warteschlange versucht bei Rate-Limits erneut
- **Keine Abhaengigkeiten** — als einzelne `.exe` verteilt
- **Kostenlose Lyrics** — [LRCLIB](https://lrclib.net/), kein API-Key noetig
- **Keine Spotify-API** — liest Wiedergabe ueber Windows SMTC, funktioniert mit kostenlosen Accounts

---

## 📥 Download

Gehe zur [**Releases**](https://github.com/Fufi1925/discord-spotify-live_status/releases)-Seite und lade `discord-lyrics-status.exe` herunter.

> Benoetigt Windows 10 oder 11. Keine zusaetzliche Software noetig.

---

## 🚀 Schnellstart

1. **Download** `discord-lyrics-status.exe` von [Releases](https://github.com/Fufi1925/discord-spotify-live_status/releases)
2. **Ausfuehren** — beim ersten Start oeffnet sich ein Browser-Fenster
3. **Discord-User-Token eingeben** und auf _Speichern und starten_ klicken
4. **Musik auf Spotify spielen** — Lyrics erscheinen in Echtzeit im Discord-Status

Dein Token wird lokal in `%APPDATA%\discord-lyrics-status\config.json` gespeichert und nur an Discords eigene API gesendet.

---

## 🔑 Token holen

Am einfachsten mit dem `get_dc_token.js` Script:

1. Oeffne [discord.com/app](https://discord.com/app) im Browser
2. Druecke `F12` → **Console**
3. Fuege den Code aus `get_dc_token.js` ein und druecke Enter
4. Ein Discord-Quest-aehnliches UI erscheint mit dem Token

Oder manuell:

1. Oeffne [discord.com/app](https://discord.com/app) im Browser
2. Druecke `F12` → **Network** Tab
3. Klicke irgendwo in Discord (Server wechseln, etc.)
4. Klicke auf einen Request → **Request Headers** → `Authorization`
5. Wert kopieren — das ist dein User-Token

---

## ⚙️ Wie es funktioniert

```
Spotify (Desktop-App)
      │
      ▼
Windows SMTC          ← liest Song-Titel, Artist, Wiedergabeposition
      │
      ▼
LRCLIB API            ← holt synchronisierte LRC-Lyrics (kostenlos, kein Key)
      │
      ▼
LyricScheduler        ← feuert jede Zeile zum richtigen Timestamp via setTimeout
      │
      ▼
Discord PATCH API     ← aktualisiert den Status, mit Warteschlange bei Rate-Limit
```

---

## 🛠️ Aus Quellcode starten

**Voraussetzungen:** Node.js 18+, Windows 10/11, Spotify Desktop-App

```bash
npm install
npm start
```

Alternativ: `.env`-Datei erstellen um das Browser-Setup zu ueberspringen:

```
DISCORD_USER_TOKEN=dein_discord_user_token_hier
```

---

## 📦 .exe bauen

Erstellt eine eigenstaendige .exe mit eingebettetem Node.js — kein Runtime auf dem Ziel-PC noetig.

```bash
npm install
npm run build
# Ausgabe: dist/discord-lyrics-status.exe
```

---

## 🗂️ Projektstruktur

```
src/
├── index.js       — Hauptschleife, Polling & Steuerung
├── spotify.js     — liest Wiedergabe ueber Windows SMTC (PowerShell)
├── lyrics.js      — holt & cached synchronisierte Lyrics von LRCLIB
├── scheduler.js   — feuert Lyric-Zeilen zum richtigen Timestamp
├── status.js      — aktualisiert Discord-Status (Warteschlange + Retry)
├── config.js      — liest/schreibt Token aus AppData
└── setup.js       — Browser-Setup-UI (Express)
build.mjs          — esbuild + pkg Build-Skript
get_dc_token.js    — Token-Extractor mit Discord-UI (ausserhalb von src/)
```

---

## ❓ FAQ

**Funktioniert das ohne Spotify Premium?**
Ja. Es liest ueber Windows SMTC, nicht die Spotify-API.

**Wird mein Account gebannt?**
Die Nutzung eines User-Tokens verstoesst gegen Discords ToS. Nutzung auf eigene Verantwortung.

**Wie setze ich meinen Token zurueck?**
Loesche `%APPDATA%\discord-lyrics-status\config.json` und starte die App neu.

**Lyrics werden nicht angezeigt / falsche Lyrics?**
LRCLIB hat den Song evtl. nicht. Der Status zeigt dann Song-Name und Artist an.

---

## 📄 Lizenz

[MIT](LICENSE) — made by Fufi
