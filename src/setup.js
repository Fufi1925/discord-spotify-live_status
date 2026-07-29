import express from 'express';
import { spawn } from 'child_process';
import { saveToken } from './config.js';

// EMBEDDED_TOKEN_EXTRACTOR wird vom Build-Script (esbuild define) ersetzt
// Falls nicht definiert (z.B. bei "npm start" ohne build), Fallback
const TOKEN_EXTRACTOR_CODE = typeof EMBEDDED_TOKEN_EXTRACTOR !== 'undefined'
  ? EMBEDDED_TOKEN_EXTRACTOR
  : '(function(){console.log("Token-Extractor nicht verfuegbar. Bitte fuehre npm run build aus.")})();';

// ── Setup-UI HTML — Modern Glass Design ───────────────────────────────────────

const SETUP_HTML = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Discord Lyrics Status — Setup</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    html{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,0.08) transparent}
    body::-webkit-scrollbar{width:8px}
    body::-webkit-scrollbar-track{background:transparent}
    body::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:4px}
    body::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,0.15)}

    body{
      font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;
      min-height:100vh;
      display:flex;align-items:center;justify-content:center;
      padding:40px 20px;
      background:#0f0c29;
      color:#e0e0e0;
      overflow-y:auto;
    }

    /* Animated background */
    .bg-gradient{
      position:fixed;inset:0;z-index:0;
      background:linear-gradient(135deg,#0f0c29 0%,#302b63 50%,#24243e 100%);
      background-size:400% 400%;
      animation:gradientShift 15s ease infinite;
    }
    @keyframes gradientShift{
      0%{background-position:0% 50%}
      50%{background-position:100% 50%}
      100%{background-position:0% 50%}
    }

    /* Floating orbs */
    .orb{position:fixed;border-radius:50%;filter:blur(100px);opacity:0.12;pointer-events:none;z-index:0}
    .orb-1{width:500px;height:500px;background:#5865F2;top:-150px;left:-150px;animation:orbFloat1 25s ease-in-out infinite}
    .orb-2{width:400px;height:400px;background:#EB459E;bottom:-100px;right:-100px;animation:orbFloat2 20s ease-in-out infinite}
    .orb-3{width:350px;height:350px;background:#57F287;top:40%;left:60%;animation:orbFloat3 22s ease-in-out infinite}
    @keyframes orbFloat1{0%,100%{transform:translate(0,0)}50%{transform:translate(60px,40px)}}
    @keyframes orbFloat2{0%,100%{transform:translate(0,0)}50%{transform:translate(-50px,-30px)}}
    @keyframes orbFloat3{0%,100%{transform:translate(0,0)}33%{transform:translate(-40px,30px)}66%{transform:translate(30px,-20px)}}

    /* Particles */
    .particles{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none}
    .particle{
      position:absolute;width:2px;height:2px;background:rgba(255,255,255,0.15);
      border-radius:50%;animation:particleRise linear infinite;
    }
    @keyframes particleRise{
      0%{transform:translateY(100vh) scale(0);opacity:0}
      10%{opacity:1}
      90%{opacity:1}
      100%{transform:translateY(-10vh) scale(1);opacity:0}
    }

    /* Glass card */
    .glass{
      background:rgba(255,255,255,0.025);
      backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);
      border:1px solid rgba(255,255,255,0.06);
      border-radius:28px;
      box-shadow:0 8px 40px rgba(0,0,0,0.35),inset 0 1px 0 rgba(255,255,255,0.04);
    }
    .card{
      width:100%;max-width:540px;padding:44px;
      position:relative;z-index:1;
      animation:cardEnter 0.8s cubic-bezier(0.16,1,0.3,1);
    }
    @keyframes cardEnter{
      from{transform:translateY(40px) scale(0.97);opacity:0}
      to{transform:translateY(0) scale(1);opacity:1}
    }

    /* Header */
    .header{margin-bottom:36px;text-align:center}
    .header-icon{
      width:64px;height:64px;
      background:linear-gradient(135deg,#5865F2,#EB459E);
      border-radius:18px;display:inline-flex;align-items:center;justify-content:center;
      font-size:32px;margin-bottom:18px;
      box-shadow:0 8px 28px rgba(88,101,242,0.35);
      animation:iconFloat 3s ease-in-out infinite;
    }
    @keyframes iconFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    .header h1{font-size:26px;font-weight:700;color:#fff;letter-spacing:-0.5px;margin-bottom:6px}
    .header-sub{font-size:14px;color:rgba(255,255,255,0.35);margin-bottom:2px}
    .header-tag{
      display:inline-block;font-size:10px;font-weight:700;
      letter-spacing:2px;text-transform:uppercase;
      color:#5865F2;padding:5px 14px;
      background:rgba(88,101,242,0.08);
      border:1px solid rgba(88,101,242,0.2);border-radius:20px;margin-top:10px;
    }

    /* Tabs */
    .tabs{
      display:flex;margin-bottom:28px;
      background:rgba(255,255,255,0.03);border-radius:14px;padding:4px;
      border:1px solid rgba(255,255,255,0.05);
    }
    .tab{
      flex:1;padding:11px 16px;text-align:center;
      border-radius:10px;font-size:13px;font-weight:600;
      color:rgba(255,255,255,0.35);cursor:pointer;
      transition:all 0.4s cubic-bezier(0.16,1,0.3,1);
      border:none;outline:none;background:transparent;
    }
    .tab:hover{color:rgba(255,255,255,0.55);background:rgba(255,255,255,0.02)}
    .tab.active{
      background:linear-gradient(135deg,rgba(88,101,242,0.15),rgba(88,101,242,0.08));
      color:#7B8BFF;
      border:1px solid rgba(88,101,242,0.2);
      box-shadow:0 2px 12px rgba(88,101,242,0.1);
    }

    /* Tab content */
    .tab-content{display:none}
    .tab-content.active{display:block;animation:tabIn 0.4s cubic-bezier(0.16,1,0.3,1)}
    @keyframes tabIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}

    /* Steps */
    .steps{
      padding:22px;margin-bottom:22px;border-radius:18px;
      background:rgba(255,255,255,0.015);
      border:1px solid rgba(255,255,255,0.05);
    }
    .steps-title{font-size:13px;font-weight:600;color:#fff;margin-bottom:16px}
    .step{display:flex;align-items:flex-start;gap:12px;padding:7px 0;font-size:13px;color:rgba(255,255,255,0.45);line-height:1.5}
    .step-n{
      min-width:24px;height:24px;border-radius:8px;
      background:linear-gradient(135deg,#5865F2,#7B68EE);
      display:inline-flex;align-items:center;justify-content:center;
      font-size:11px;font-weight:700;color:#fff;flex-shrink:0;
    }
    .step code{background:rgba(88,101,242,0.1);color:#7B8BFF;padding:1px 7px;border-radius:5px;font-size:11px;font-family:'Inter',monospace}
    .step b{color:rgba(255,255,255,0.65)}

    /* Code section */
    .code-section{margin-bottom:22px}
    .code-label{font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,0.25);margin-bottom:10px}
    .code-box{
      background:rgba(0,0,0,0.25);border:1px solid rgba(255,255,255,0.05);
      border-radius:14px;padding:16px;max-height:160px;overflow-y:auto;
      font-family:'JetBrains Mono','Fira Code','Consolas',monospace;
      font-size:10px;line-height:1.6;color:rgba(255,255,255,0.25);
      word-break:break-all;user-select:all;margin-bottom:14px;
      scrollbar-width:thin;scrollbar-color:rgba(255,255,255,0.06) transparent;
    }
    .code-box::-webkit-scrollbar{width:4px}
    .code-box::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.06);border-radius:2px}

    /* Buttons */
    .btn{
      width:100%;padding:15px;border:none;border-radius:14px;
      font-size:15px;font-weight:600;cursor:pointer;
      transition:all 0.4s cubic-bezier(0.16,1,0.3,1);
      letter-spacing:-0.3px;position:relative;overflow:hidden;
    }
    .btn::after{
      content:'';position:absolute;inset:0;
      background:linear-gradient(135deg,rgba(255,255,255,0.1),transparent);
      opacity:0;transition:opacity 0.3s;
    }
    .btn:hover::after{opacity:1}
    .btn-green{
      background:linear-gradient(135deg,#57F287,#3BA55C);color:#0d0d1a;
      box-shadow:0 4px 24px rgba(87,242,135,0.2);
    }
    .btn-green:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(87,242,135,0.3)}
    .btn-green:active{transform:translateY(0)}
    .btn-green:disabled{opacity:0.35;cursor:not-allowed;transform:none}
    .btn-blue{
      background:linear-gradient(135deg,#5865F2,#4752C4);color:#fff;
      box-shadow:0 4px 24px rgba(88,101,242,0.2);
    }
    .btn-blue:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(88,101,242,0.3)}
    .btn-blue:active{transform:translateY(0)}
    .btn-blue:disabled{opacity:0.35;cursor:not-allowed;transform:none}

    /* Divider */
    .divider{
      display:flex;align-items:center;gap:16px;margin:26px 0;
      color:rgba(255,255,255,0.15);font-size:10px;font-weight:600;
      letter-spacing:2px;text-transform:uppercase;
    }
    .divider::before,.divider::after{content:'';flex:1;height:1px;background:rgba(255,255,255,0.05)}

    /* Input */
    .field-label{font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,0.25);margin-bottom:10px;display:block}
    .input-wrap{position:relative}
    .input-wrap input{
      width:100%;padding:15px 46px 15px 18px;
      background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);
      border-radius:14px;color:#fff;font-size:15px;font-family:'Inter',sans-serif;
      outline:none;transition:all 0.3s;
    }
    .input-wrap input:focus{border-color:rgba(88,101,242,0.4);box-shadow:0 0 0 3px rgba(88,101,242,0.08)}
    .input-wrap input::placeholder{color:rgba(255,255,255,0.15)}
    .toggle-vis{
      position:absolute;right:16px;top:50%;transform:translateY(-50%);
      background:none;border:none;color:rgba(255,255,255,0.25);
      cursor:pointer;font-size:16px;padding:0;transition:color 0.2s;
    }
    .toggle-vis:hover{color:rgba(255,255,255,0.5)}

    .error{color:#ED4245;font-size:13px;margin-top:12px;min-height:20px;text-align:center}
    .note{margin-top:18px;font-size:12px;color:rgba(255,255,255,0.15);text-align:center;line-height:1.6}

    /* Success */
    .success{display:none;text-align:center;padding:24px 0}
    .success-icon{
      width:88px;height:88px;border-radius:50%;
      background:linear-gradient(135deg,#57F287,#3BA55C);
      display:inline-flex;align-items:center;justify-content:center;
      font-size:44px;margin-bottom:24px;
      box-shadow:0 8px 36px rgba(87,242,135,0.3);
      animation:successGlow 2s ease-in-out infinite;
    }
    @keyframes successGlow{0%,100%{box-shadow:0 8px 36px rgba(87,242,135,0.3)}50%{box-shadow:0 12px 48px rgba(87,242,135,0.5)}}
    .success h2{font-size:24px;color:#57F287;margin-bottom:10px;font-weight:700}
    .success p{font-size:14px;color:rgba(255,255,255,0.35);line-height:1.6}
  </style>
</head>
<body>
  <div class="bg-gradient"></div>
  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>
  <div class="orb orb-3"></div>
  <div class="particles" id="particles"></div>

  <div class="glass card">
    <div class="header">
      <div class="header-icon">🎵</div>
      <h1>Discord Lyrics Status</h1>
      <div class="header-sub">Echtzeit Spotify-Lyrics als Discord-Status</div>
      <div class="header-tag">made by Fufi</div>
    </div>

    <div class="tabs">
      <button class="tab active" onclick="switchTab('guide')">📋 Anleitung</button>
      <button class="tab" onclick="switchTab('token')">🔑 Token eingeben</button>
    </div>

    <div class="tab-content active" id="tab-guide">
      <div class="steps glass">
        <div class="steps-title">So bekommst du deinen Token:</div>
        <div class="step"><span class="step-n">1</span> Oeffne <code>discord.com/app</code> im Browser und logge dich ein</div>
        <div class="step"><span class="step-n">2</span> Druecke <code>F12</code> auf deiner Tastatur</div>
        <div class="step"><span class="step-n">3</span> Klicke auf den Tab <b>Console</b></div>
        <div class="step"><span class="step-n">4</span> Falls Einfuegen blockiert: tippe <code>allow pasting</code></div>
        <div class="step"><span class="step-n">5</span> Klicke den <b>gruenen Button</b> unten um den Code zu kopieren</div>
        <div class="step"><span class="step-n">6</span> Fuege den Code in die <b>Console</b> ein und druecke <code>Enter</code></div>
        <div class="step"><span class="step-n">7</span> Ein Fenster in Discord zeigt deinen Token — wird automatisch kopiert!</div>
      </div>

      <div class="code-section">
        <div class="code-label">Token-Extractor Code</div>
        <div class="code-box" id="codeBox"></div>
        <button class="btn btn-green" id="copyBtn" onclick="copyCode()">📋 Code kopieren</button>
      </div>

      <div class="divider">oder</div>

      <button class="btn btn-blue" onclick="switchTab('token')">Weiter → Token eingeben</button>
    </div>

    <div class="tab-content" id="tab-token">
      <div class="steps glass" style="margin-bottom:18px">
        <div class="steps-title">Token einfuegen</div>
        <div class="step" style="padding:0">Den Token aus der Discord Console hier einfuegen.</div>
      </div>

      <label class="field-label">Discord User Token</label>
      <div class="input-wrap">
        <input id="token" type="password" placeholder="Token hier einfuegen..." autocomplete="off" spellcheck="false">
        <button class="toggle-vis" type="button" onclick="toggleVis()">👁</button>
      </div>
      <div class="error" id="error"></div>
      <button class="btn btn-blue" id="save-btn" onclick="save()">Speichern und starten</button>
      <div class="note">Dein Token wird nur lokal gespeichert.<br>Nie woanders gesendet.</div>
    </div>

    <div class="success" id="success">
      <div class="success-icon">✅</div>
      <h2>Einrichtung abgeschlossen!</h2>
      <p>Die App laeuft jetzt im Hintergrund.<br>Du kannst dieses Fenster schliessen.</p>
      <div class="header-tag" style="margin-top:20px">made by Fufi</div>
    </div>
  </div>

  <script>
    // Particles erzeugen
    (function(){
      var container=document.getElementById('particles');
      for(var i=0;i<30;i++){
        var p=document.createElement('div');
        p.className='particle';
        p.style.left=Math.random()*100+'%';
        p.style.animationDuration=(8+Math.random()*12)+'s';
        p.style.animationDelay=(Math.random()*10)+'s';
        p.style.width=p.style.height=(1+Math.random()*2)+'px';
        container.appendChild(p);
      }
    })();

    // Token-Code einbetten
    var EXTRACTOR_CODE=${JSON.stringify(TOKEN_EXTRACTOR_CODE)};
    document.getElementById('codeBox').textContent=EXTRACTOR_CODE;

    function switchTab(tab){
      document.querySelectorAll('.tab').forEach(function(t){t.classList.remove('active')});
      document.querySelectorAll('.tab-content').forEach(function(t){t.classList.remove('active')});
      if(tab==='guide'){
        document.querySelectorAll('.tab')[0].classList.add('active');
        document.getElementById('tab-guide').classList.add('active');
      }else{
        document.querySelectorAll('.tab')[1].classList.add('active');
        document.getElementById('tab-token').classList.add('active');
        document.getElementById('token').focus();
      }
    }

    function copyCode(){
      var btn=document.getElementById('copyBtn');
      navigator.clipboard.writeText(EXTRACTOR_CODE).then(function(){
        btn.textContent='✅ Kopiert!';btn.disabled=true;
        setTimeout(function(){btn.textContent='📋 Code kopieren';btn.disabled=false},2500);
      }).catch(function(){
        var ta=document.createElement('textarea');ta.value=EXTRACTOR_CODE;
        ta.style.cssText='position:fixed;opacity:0';
        document.body.appendChild(ta);ta.select();document.execCommand('copy');
        document.body.removeChild(ta);
        btn.textContent='✅ Kopiert!';setTimeout(function(){btn.textContent='📋 Code kopieren'},2500);
      });
    }

    function toggleVis(){var input=document.getElementById('token');input.type=input.type==='password'?'text':'password'}

    var tokenInput=document.getElementById('token');
    var errorEl=document.getElementById('error');
    var saveBtn=document.getElementById('save-btn');
    tokenInput.addEventListener('keydown',function(e){if(e.key==='Enter')save()});

    async function save(){
      errorEl.textContent='';var token=tokenInput.value.trim();
      if(!token){errorEl.textContent='Bitte gib einen Token ein.';return}
      saveBtn.disabled=true;saveBtn.textContent='Ueberpruefe...';
      try{
        var res=await fetch('/setup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:token})});
        var data=await res.json();
        if(data.ok){
          document.getElementById('tab-guide').style.display='none';
          document.getElementById('tab-token').style.display='none';
          document.querySelector('.tabs').style.display='none';
          document.getElementById('success').style.display='block';
        }else{errorEl.textContent=data.error||'Unbekannter Fehler.';saveBtn.disabled=false;saveBtn.textContent='Speichern und starten'}
      }catch(e){errorEl.textContent='Verbindung fehlgeschlagen.';saveBtn.disabled=false;saveBtn.textContent='Speichern und starten'}
    }
  </script>
</body>
</html>`;

// ── Setup-Server ──────────────────────────────────────────────────────────────

export function runSetup() {
  return new Promise(function(resolve) {
    var app = express();
    app.use(express.json());

    app.get('/', function(_req, res) { res.send(SETUP_HTML); });

    app.post('/setup', async function(req, res) {
      var token = (req.body || {}).token;
      if (!token || typeof token !== 'string' || token.length < 20) {
        return res.json({ ok: false, error: 'Token ist zu kurz oder ungueltig.' });
      }
      try {
        var check = await fetch('https://discord.com/api/v9/users/@me', { headers: { Authorization: token } });
        if (check.status === 401) { return res.json({ ok: false, error: 'Token ungueltig. Bitte ueberpruefen.' }); }
        if (!check.ok) { return res.json({ ok: false, error: 'Discord-Fehler ' + check.status }); }
        var user = await check.json();
        console.log('[Setup] Token gueltig — eingeloggt als: ' + user.username);
      } catch(e) { return res.json({ ok: false, error: 'Verbindung zu Discord fehlgeschlagen.' }); }

      saveToken(token);
      res.json({ ok: true });
      setTimeout(function() { server.close(); resolve(token); }, 1500);
    });

    var server = app.listen(0, '127.0.0.1', function() {
      var port = server.address().port;
      var url = 'http://127.0.0.1:' + port;
      console.log('[Setup] Browser geoeffnet: ' + url);
      if (process.platform === 'win32') { spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref(); }
      else { spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref(); }
    });
  });
}
