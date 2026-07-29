import { spawn } from 'child_process';

// ── PowerShell-Skript (SMTC mit AsTask-Bridge) ────────────────────────────────
//
// Liest die aktuell wiedergegebenen Medien ueber Windows System Media Transport Controls.
// Keine Spotify-API, kein Premium erforderlich.
//
// Die AsTask-Bridge ist erforderlich, um WinRT IAsyncOperation in einem
// Konsolen-Thread korrekt abzuwarten (einfaches .GetResults() verursacht Timeouts).
//
const PS_SCRIPT = `
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

Add-Type -AssemblyName System.Runtime.WindowsRuntime

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() |
    Where-Object {
        $_.Name -eq 'AsTask' -and
        $_.GetParameters().Count -eq 1 -and
        $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1'
    })[0]

function Await($WinRtTask, $ResultType) {
    $specific = $asTaskGeneric.MakeGenericMethod($ResultType)
    $task = $specific.Invoke($null, @($WinRtTask))
    $task.Wait(-1) | Out-Null
    return $task.Result
}

[void][Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime]

$mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) \`
             ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])

# Bevorzuge Spotify-Sitzung; Fallback auf aktuell aktive Sitzung
$session = $null
foreach ($s in $mgr.GetSessions()) {
    if ($s.SourceAppUserModelId -like '*Spotify*') {
        $session = $s
        break
    }
}
if ($null -eq $session) { $session = $mgr.GetCurrentSession() }
if ($null -eq $session) { Write-Output '{}'; exit }

$props = Await ($session.TryGetMediaPropertiesAsync()) \`
               ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
$pb = $session.GetPlaybackInfo()
$tl = $session.GetTimelineProperties()

$result = [pscustomobject]@{
    title         = [string]$props.Title
    artist        = [string]$props.Artist
    albumTitle    = [string]$props.AlbumTitle
    isPlaying     = ($pb.PlaybackStatus.ToString() -eq 'Playing')
    positionMs    = [long]$tl.Position.TotalMilliseconds
    durationMs    = [long]$tl.EndTime.TotalMilliseconds
    lastUpdatedMs = $tl.LastUpdatedTime.ToUnixTimeMilliseconds()
    sourceApp     = [string]$session.SourceAppUserModelId
}
Write-Output ($result | ConvertTo-Json -Compress)
`.trim();

// ── Als Base64-UTF16LE kodieren fuer -EncodedCommand ─────────────────────────
const ENCODED_SCRIPT = Buffer.from(PS_SCRIPT, 'utf16le').toString('base64');

// ── PowerShell-Ausfuehrung ────────────────────────────────────────────────────

function runPowerShell() {
  return new Promise((resolve, reject) => {
    const proc = spawn('powershell.exe', [
      '-NoProfile',
      '-NonInteractive',
      '-EncodedCommand',
      ENCODED_SCRIPT,
    ]);

    proc.stdout.setEncoding('utf8');
    proc.stderr.setEncoding('utf8');

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (d) => (stdout += d));
    proc.stderr.on('data', (d) => (stderr += d));

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`PowerShell beendet mit Code ${code}: ${stderr.trim()}`));
      } else {
        resolve(stdout.trim());
      }
    });

    proc.on('error', (err) => reject(err));
  });
}

// ── Hilfsfunktionen ───────────────────────────────────────────────────────────

/**
 * Erzeugt eine synthetische stabile Track-ID aus Titel + Artist.
 * Wird fuer Aenderungserkennung und Lyrics-Caching verwendet.
 */
function makeTrackId(title, artist) {
  return `${title}::${artist}`.toLowerCase().replace(/\s+/g, '-');
}

// ── Oeffentliche API ──────────────────────────────────────────────────────────

/**
 * Gibt den aktuell wiedergegebenen Track ueber Windows SMTC zurueck,
 * oder null, wenn nichts wiedergegeben wird / keine Mediensitzung gefunden.
 *
 * @returns {Promise<{
 *   isPlaying: boolean,
 *   trackId: string,
 *   trackName: string,
 *   artistName: string,
 *   albumName: string,
 *   progressMs: number,
 *   durationMs: number,
 *   albumArtUrl: string,
 * }|null>}
 */
export async function getCurrentTrack() {
  let raw;
  try {
    raw = await runPowerShell();
  } catch (err) {
    throw new Error(`SMTC-Fehler: ${err.message}`);
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!data?.title) return null;

  // Position um verstrichene Zeit seit letzter SMTC-Meldung korrigieren
  const smtcAge = Math.max(0, Date.now() - (data.lastUpdatedMs || Date.now()));
  const rawProgress = data.isPlaying
    ? data.positionMs + smtcAge
    : data.positionMs;
  const progressMs = Math.min(Math.max(0, rawProgress), data.durationMs || 0);

  return {
    isPlaying: !!data.isPlaying,
    trackId: makeTrackId(data.title, data.artist),
    trackName: data.title,
    artistName: data.artist,
    albumName: data.albumTitle || '',
    progressMs,
    durationMs: data.durationMs || 0,
    albumArtUrl: '',
  };
}
