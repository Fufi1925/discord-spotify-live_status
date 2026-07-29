import express from 'express';
import { spawn } from 'child_process';
import { saveToken } from './config.js';

// ── Token-Extractor-Code direkt eingebettet ───────────────────────────────────
// Wird beim Build in die .exe eingebunden
const TOKEN_EXTRACTOR_CODE = `(function(){if(document.getElementById('dce-root')){document.getElementById('dce-root').remove()}const style=document.createElement('style');style.textContent=\`#dce-root *{margin:0;padding:0;box-sizing:border-box}#dce-root{position:fixed;bottom:24px;right:24px;width:420px;z-index:999999;font-family:'gg sans','Noto Sans','Helvetica Neue',Helvetica,Arial,sans-serif;pointer-events:auto;animation:dceSlideIn .3s ease-out}@keyframes dceSlideIn{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}#dce-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:999998;animation:dceFadeIn .2s ease}@keyframes dceFadeIn{from{opacity:0}to{opacity:1}}#dce-panel{background:#313338;border-radius:12px;overflow:hidden;box-shadow:0 8px 32px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.05);position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:480px;z-index:999999}#dce-header{background:#1E1F22;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #3F4147}#dce-header-left{display:flex;align-items:center;gap:10px}#dce-icon{width:32px;height:32px;background:#5865F2;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px}#dce-title{color:#F2F3F5;font-size:16px;font-weight:600}#dce-subtitle{color:#949BA4;font-size:12px;margin-top:2px}#dce-close{width:32px;height:32px;background:transparent;border:none;color:#949BA4;font-size:20px;cursor:pointer;border-radius:6px;display:flex;align-items:center;justify-content:center}#dce-close:hover{background:#3F4147;color:#F2F3F5}#dce-body{padding:20px}.dce-status{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#1E1F22;border-radius:8px;margin-bottom:16px}.dce-status-dot{width:10px;height:10px;border-radius:50%;background:#949BA4;flex-shrink:0}.dce-status-dot.searching{background:#FEE75C;box-shadow:0 0 8px #FEE75C;animation:dcePulse 1s infinite}.dce-status-dot.found{background:#57F287;box-shadow:0 0 8px #57F287}.dce-status-dot.error{background:#ED4245;box-shadow:0 0 8px #ED4245}@keyframes dcePulse{0%,100%{opacity:1}50%{opacity:.3}}.dce-status-text{color:#DBDEE1;font-size:13px}#dce-console{background:#1E1F22;border-radius:8px;padding:12px;height:200px;overflow-y:auto;font-family:'Consolas','Courier New',monospace;font-size:11px;line-height:1.7;margin-bottom:16px}#dce-console::-webkit-scrollbar{width:6px}#dce-console::-webkit-scrollbar-thumb{background:#3F4147;border-radius:3px}.dce-log{margin-bottom:2px}.dce-log-info{color:#5865F2}.dce-log-success{color:#57F287}.dce-log-warning{color:#FEE75C}.dce-log-error{color:#ED4245}.dce-log-dim{color:#6D6F78}#dce-token-area{display:none;background:#1E1F22;border:1px solid #57F287;border-radius:8px;padding:14px;margin-bottom:16px;animation:dceFadeIn .3s ease}#dce-token-area.show{display:block}.dce-token-label{color:#57F287;font-size:13px;font-weight:600;margin-bottom:8px}.dce-token-value{background:#111214;border:1px solid #3F4147;border-radius:6px;padding:10px;font-family:'Consolas',monospace;font-size:11px;color:#57F287;word-break:break-all;user-select:all;margin-bottom:10px}.dce-btn-row{display:flex;gap:8px}.dce-btn{padding:8px 16px;border:none;border-radius:6px;font-size:13px;font-weight:500;cursor:pointer;transition:all .15s}.dce-btn-primary{background:#5865F2;color:#fff}.dce-btn-primary:hover{background:#4752C4}.dce-btn-success{background:#57F287;color:#0d0d1a}.dce-btn-success:hover{background:#3DD66E}.dce-btn-danger{background:#ED4245;color:#fff}.dce-btn-danger:hover{background:#C03537}.dce-btn-full{flex:1;text-align:center}.dce-method-bar{display:flex;gap:6px;margin-bottom:12px}.dce-method{flex:1;text-align:center;padding:6px 8px;border-radius:6px;font-size:11px;background:#1E1F22;color:#949BA4;border:1px solid #3F4147}.dce-method.active{border-color:#57F287;color:#57F287}.dce-method.trying{border-color:#FEE75C;color:#FEE75C}.dce-method.failed{border-color:#ED4245;color:#ED4245;opacity:.5}.dce-user-info{display:none;align-items:center;gap:10px;padding:12px;background:#1E1F22;border-radius:8px;margin-bottom:12px}.dce-user-info.show{display:flex}.dce-avatar{width:40px;height:40px;border-radius:50%;background:#5865F2;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff;flex-shrink:0}.dce-user-name{color:#F2F3F5;font-size:14px;font-weight:600}.dce-user-id{color:#949BA4;font-size:11px}\`;document.head.appendChild(style);const overlay=document.createElement('div');overlay.id='dce-overlay';overlay.onclick=()=>{document.getElementById('dce-overlay').remove();document.getElementById('dce-panel').remove()};const panel=document.createElement('div');panel.id='dce-panel';panel.innerHTML=\`<div id="dce-header"><div id="dce-header-left"><div id="dce-icon">🔑</div><div><div id="dce-title">Token Extractor</div><div id="dce-subtitle">made by Fufi</div></div></div><button id="dce-close" onclick="document.getElementById('dce-overlay').remove();document.getElementById('dce-panel').remove()">✕</button></div><div id="dce-body"><div class="dce-status"><div class="dce-status-dot searching" id="dceStatusDot"></div><div class="dce-status-text" id="dceStatusText">Suche nach Token...</div></div><div class="dce-method-bar"><div class="dce-method trying" id="dce-m1">Webpack</div><div class="dce-method" id="dce-m2">Storage</div><div class="dce-method" id="dce-m3">Deep Scan</div><div class="dce-method" id="dce-m4">Interceptor</div></div><div id="dce-console"></div><div class="dce-user-info" id="dceUserInfo"><div class="dce-avatar" id="dceAvatar">?</div><div><div class="dce-user-name" id="dceUserName">-</div><div class="dce-user-id" id="dceUserId">-</div></div></div><div id="dce-token-area"><div class="dce-token-label">✅ Dein Token:</div><div class="dce-token-value" id="dceTokenValue">-</div><div class="dce-btn-row"><button class="dce-btn dce-btn-primary dce-btn-full" onclick="(function(){var t=document.getElementById('dceTokenValue').textContent;navigator.clipboard.writeText(t).then(function(){dceLog('Token kopiert!','success')}).catch(function(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');document.body.removeChild(a);dceLog('Token kopiert!','success')})})()">📋 Token kopieren</button><button class="dce-btn dce-btn-danger dce-btn-full" onclick="document.getElementById('dce-overlay').remove();document.getElementById('dce-panel').remove()">Schliessen</button></div></div></div>\`;document.body.appendChild(overlay);document.body.appendChild(panel);window.dceLog=function(msg,type='info'){const con=document.getElementById('dce-console');if(!con)return;const div=document.createElement('div');div.className='dce-log dce-log-'+type;const time=new Date().toLocaleTimeString('de-DE');div.textContent='['+time+'] '+msg;con.appendChild(div);con.scrollTop=con.scrollHeight};function setStatus(text,type){const dot=document.getElementById('dceStatusDot');const txt=document.getElementById('dceStatusText');if(dot)dot.className='dce-status-dot '+type;if(txt)txt.textContent=text}function setMethod(id,state){const el=document.getElementById('dce-m'+id);if(el)el.className='dce-method '+state}function showToken(token){const area=document.getElementById('dce-token-area');const val=document.getElementById('dceTokenValue');if(area)area.classList.add('show');if(val)val.textContent=token;setStatus('Token gefunden! ✅','found');try{navigator.clipboard.writeText(token);dceLog('✅ Token automatisch in Zwischenablage kopiert!','success')}catch(e){}fetch('https://discord.com/api/v9/users/@me',{headers:{'Authorization':token}}).then(r=>r.json()).then(data=>{const nameEl=document.getElementById('dceUserName');const idEl=document.getElementById('dceUserId');const avatarEl=document.getElementById('dceAvatar');const infoEl=document.getElementById('dceUserInfo');if(data.username){const name=data.username+'#'+data.discriminator;if(nameEl)nameEl.textContent=name;if(idEl)idEl.textContent='ID: '+data.id;if(avatarEl)avatarEl.textContent=data.username[0].toUpperCase();if(infoEl)infoEl.classList.add('show');dceLog('👤 User: '+name,'success')}}).catch(e=>{})}var foundToken=null;function tryWebpack(){setMethod(1,'trying');dceLog('🔍 Methode 1: Webpack Module...','info');try{var c=window.webpackChunkdiscord_app||[];for(var i=0;i<c.length;i++){try{var ms=c[i][1];for(var k in ms){var ex={};try{ms[k](ex,ex)}catch(e){}for(var x in ex){var o=ex[x];if(o&&typeof o==='object'){var paths=[o,o&&o.default,o&&o.Z,o&&o.default&&o.default.Z];for(var p=0;p<paths.length;p++){if(paths[p]&&typeof paths[p].getToken==='function'){try{var r=paths[p].getToken();if(r&&typeof r==='string'&&r.length>50){foundToken=r;setMethod(1,'active');dceLog('✅ Token via Webpack gefunden!','success');showToken(r);return true}}catch(e){}}}}}}}catch(e){}}}catch(e){}setMethod(1,'failed');dceLog('❌ Webpack: Nichts gefunden','warning');return false}function tryLS(){setMethod(2,'trying');dceLog('🔍 Methode 2: LocalStorage...','info');try{var l=localStorage.getItem('token');if(l){var c=l.replace(/"/g,'');if(c.length>50){foundToken=c;setMethod(2,'active');dceLog('✅ Token via LocalStorage gefunden!','success');showToken(c);return true}}}catch(e){}setMethod(2,'failed');dceLog('❌ LocalStorage: Nichts gefunden','warning');return false}function tryDeepScan(){setMethod(3,'trying');dceLog('🔍 Methode 3: Deep Scan...','info');try{var c=window.webpackChunkdiscord_app||[];var allModules=[];for(var i=0;i<c.length;i++){try{var ms=c[i][1];for(var k in ms){var ex={};try{ms[k](ex,ex)}catch(e){}allModules.push(ex)}}catch(e){}}dceLog('  '+allModules.length+' Module gescannt','dim');for(var i=0;i<allModules.length;i++){var exp=allModules[i];for(var k in exp){try{var obj=exp[k];if(obj&&typeof obj==='object'){var stack=[{o:obj,depth:0}];while(stack.length>0){var item=stack.pop();if(item.depth>3)continue;for(var pk in item.o){try{var child=item.o[pk];if(child&&typeof child==='object'){if(typeof child.getToken==='function'){var r=child.getToken();if(r&&typeof r==='string'&&r.length>50){foundToken=r;setMethod(3,'active');dceLog('✅ Token via Deep Scan gefunden!','success');showToken(r);return true}}stack.push({o:child,depth:item.depth+1})}}catch(e){}}}}catch(e){}}}}catch(e){}setMethod(3,'failed');dceLog('❌ Deep Scan: Nichts gefunden','warning');return false}function startInterceptor(){setMethod(4,'trying');dceLog('🔍 Methode 4: Request Interceptor...','info');dceLog('⏳ Klicke jetzt irgendwo in Discord!','warning');setStatus('Warte auf Discord-Request...','searching');var origFetch=window.fetch;window.fetch=async function(){var args=arguments;var response=await origFetch.apply(this,args);if(!foundToken){try{var h=args[1]&&args[1].headers;if(h){var au=h['Authorization']||h['authorization'];if(au&&typeof au==='string'&&au.length>50){foundToken=au;setMethod(4,'active');dceLog('✅ Token via Fetch Interceptor gefunden!','success');showToken(au);window.fetch=origFetch}}}catch(e){}}return response};var origSetHeader=XMLHttpRequest.prototype.setRequestHeader;XMLHttpRequest.prototype.setRequestHeader=function(name,value){if(!foundToken&&name.toLowerCase()==='authorization'&&value&&typeof value==='string'&&value.length>50){foundToken=value;setMethod(4,'active');dceLog('✅ Token via XHR Interceptor gefunden!','success');showToken(value)}return origSetHeader.apply(this,arguments)};var origWS=WebSocket.prototype.send;WebSocket.prototype.send=function(data){if(!foundToken&&typeof data==='string'){try{var parsed=JSON.parse(data);if(parsed.d&&parsed.d.token){var t=parsed.d.token;if(typeof t==='string'&&t.length>50){foundToken=t;setMethod(4,'active');dceLog('✅ Token via WebSocket gefunden!','success');showToken(t)}}}catch(e){}}return origWS.apply(this,arguments)};dceLog('👂 Interceptor aktiv – warte auf Requests...','info')}dceLog('🚀 Token Extractor gestartet','info');dceLog('Discord-Version: '+(document.querySelector('[class*="app"]')?'Web':'Unbekannt'),'dim');if(tryWebpack())return;if(tryLS())return;if(tryDeepScan())return;startInterceptor()})();`;

// ── Setup-UI HTML ─────────────────────────────────────────────────────────────

const SETUP_HTML = /* html */ `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Discord Lyrics Status — Setup</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #1e1f22; color: #dbdee1;
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      padding: 20px;
    }
    .card {
      background: #2b2d31; border-radius: 16px; padding: 36px 40px;
      width: 100%; max-width: 560px; box-shadow: 0 8px 32px rgba(0,0,0,.4);
    }
    .logo { font-size: 32px; margin-bottom: 12px; }
    h1 { font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 4px; }
    .subtitle { font-size: 14px; color: #949ba4; margin-bottom: 4px; }
    .madeby { font-size: 11px; color: #5865f2; margin-bottom: 28px; }

    /* Tabs */
    .tabs {
      display: flex; gap: 0; margin-bottom: 20px;
      border-radius: 8px; overflow: hidden; border: 1px solid #3f4248;
    }
    .tab {
      flex: 1; padding: 10px 16px; text-align: center;
      background: #1e1f22; color: #949ba4; font-size: 13px; font-weight: 600;
      cursor: pointer; transition: all .15s; border: none; outline: none;
    }
    .tab:hover { background: #2b2d31; color: #dbdee1; }
    .tab.active { background: #5865f2; color: #fff; }

    /* Tab-Inhalte */
    .tab-content { display: none; }
    .tab-content.active { display: block; }

    /* Anleitung */
    .steps {
      background: #1e1f22; border-radius: 10px; padding: 18px 20px;
      margin-bottom: 20px; font-size: 13px; color: #b5bac1; line-height: 2;
    }
    .steps strong { color: #dbdee1; display: block; margin-bottom: 4px; }
    .steps .step-num {
      display: inline-flex; align-items: center; justify-content: center;
      width: 20px; height: 20px; border-radius: 50%; background: #5865f2;
      color: #fff; font-size: 11px; font-weight: 700; margin-right: 6px;
      flex-shrink: 0;
    }
    code {
      background: #111214; color: #00b0f4;
      padding: 1px 6px; border-radius: 4px; font-size: 12px;
    }

    /* Code-Box */
    .code-section {
      margin-bottom: 20px;
    }
    .code-label {
      font-size: 11px; font-weight: 700; letter-spacing: .8px;
      text-transform: uppercase; color: #b5bac1; margin-bottom: 8px;
    }
    .code-box {
      background: #111214; border: 1px solid #3f4248; border-radius: 8px;
      padding: 12px; max-height: 140px; overflow-y: auto;
      font-family: 'Consolas', 'Courier New', monospace; font-size: 10px;
      color: #7ee787; word-break: break-all; user-select: all;
      line-height: 1.5; margin-bottom: 8px;
    }
    .code-box::-webkit-scrollbar { width: 6px; }
    .code-box::-webkit-scrollbar-thumb { background: #3f4147; border-radius: 3px; }
    .copy-btn {
      width: 100%; padding: 10px; background: #57F287; border: none;
      border-radius: 8px; color: #0d0d1a; font-size: 14px; font-weight: 700;
      cursor: pointer; transition: background .15s;
    }
    .copy-btn:hover { background: #3dd66e; }
    .copy-btn:disabled { opacity: .5; cursor: not-allowed; }

    /* Token-Eingabe */
    label {
      display: block; font-size: 11px; font-weight: 700; letter-spacing: .8px;
      text-transform: uppercase; color: #b5bac1; margin-bottom: 8px;
    }
    .input-wrap { position: relative; }
    input[type=password], input[type=text] {
      width: 100%; padding: 11px 40px 11px 14px;
      background: #1e1f22; border: 1.5px solid #3f4248; border-radius: 8px;
      color: #dbdee1; font-size: 14px; outline: none; transition: border .15s;
    }
    input:focus { border-color: #5865f2; }
    .toggle-vis {
      position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
      background: none; border: none; color: #949ba4; cursor: pointer; font-size: 16px;
      line-height: 1; padding: 0;
    }
    .toggle-vis:hover { color: #dbdee1; }

    .error { color: #f23f42; font-size: 13px; margin-top: 10px; min-height: 18px; }

    button.save {
      margin-top: 18px; width: 100%; padding: 13px;
      background: #5865f2; border: none; border-radius: 8px;
      color: #fff; font-size: 15px; font-weight: 700; cursor: pointer;
      transition: background .15s, opacity .15s;
    }
    button.save:hover { background: #4752c4; }
    button.save:disabled { opacity: .5; cursor: not-allowed; }

    .note {
      margin-top: 14px; font-size: 12px; color: #6d6f78; text-align: center;
    }

    /* Erfolg */
    .success {
      display: none; text-align: center; padding: 10px 0;
    }
    .success-icon { font-size: 52px; margin-bottom: 16px; }
    .success h2 { font-size: 20px; color: #23a55a; margin-bottom: 8px; }
    .success p { font-size: 14px; color: #949ba4; line-height: 1.6; }

    .divider {
      display: flex; align-items: center; gap: 12px;
      margin: 20px 0; color: #6d6f78; font-size: 12px;
    }
    .divider::before, .divider::after {
      content: ''; flex: 1; height: 1px; background: #3f4248;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">🎵</div>
    <h1>Discord Lyrics Status</h1>
    <p class="subtitle">Ersteinrichtung — Token benoetigt</p>
    <p class="madeby">made by Fufi</p>

    <!-- Tabs -->
    <div class="tabs">
      <button class="tab active" onclick="switchTab('guide')">📋 Anleitung</button>
      <button class="tab" onclick="switchTab('token')">🔑 Token eingeben</button>
    </div>

    <!-- Tab: Anleitung -->
    <div class="tab-content active" id="tab-guide">
      <div class="steps">
        <strong>So bekommst du deinen Token:</strong>
        <span class="step-num">1</span> Oeffne <code>discord.com/app</code> im Browser und logge dich ein<br>
        <span class="step-num">2</span> Druecke <code>F12</code> auf deiner Tastatur<br>
        <span class="step-num">3</span> Klicke auf den Tab <strong>Console</strong><br>
        <span class="step-num">4</span> Falls Einfuegen blockiert ist, tippe zuerst: <code>allow pasting</code><br>
        <span class="step-num">5</span> Klicke den gruenen Button unten um den Code zu kopieren<br>
        <span class="step-num">6</span> Fuege den Code in die Console ein und druecke <code>Enter</code><br>
        <span class="step-num">7</span> Ein Fenster erscheint in Discord mit deinem Token! Er wird automatisch kopiert
      </div>

      <div class="code-section">
        <div class="code-label">Token-Extractor Code (kopieren und in Discord Console einfuegen):</div>
        <div class="code-box" id="codeBox"></div>
        <button class="copy-btn" id="copyBtn" onclick="copyCode()">📋 Code kopieren</button>
      </div>

      <div class="divider">oder</div>

      <button class="save" onclick="switchTab('token')">Weiter zum Token eingeben →</button>
    </div>

    <!-- Tab: Token eingeben -->
    <div class="tab-content" id="tab-token">
      <div class="steps" style="margin-bottom:16px">
        <strong>Token einfuegen:</strong>
        Den Token aus der Discord Console (oder vom Token-Extractor) hier einfuegen.
      </div>

      <label for="token">Discord User Token</label>
      <div class="input-wrap">
        <input id="token" type="password" placeholder="Token hier einfuegen..." autocomplete="off" spellcheck="false">
        <button class="toggle-vis" type="button" onclick="toggleVis()" title="Token anzeigen/verbergen">👁</button>
      </div>
      <div class="error" id="error"></div>
      <button class="save" id="save-btn" onclick="save()">Speichern und starten</button>
      <p class="note">Dein Token wird nur lokal auf deinem PC gespeichert und nie woanders gesendet.</p>
    </div>

    <!-- Erfolg -->
    <div class="success" id="success">
      <div class="success-icon">✅</div>
      <h2>Einrichtung abgeschlossen!</h2>
      <p>Die App laeuft jetzt im Hintergrund.<br>Du kannst dieses Fenster schliessen.</p>
      <p class="madeby" style="margin-top:16px">made by Fufi</p>
    </div>
  </div>

  <script>
    // Token-Extractor Code einbetten
    const EXTRACTOR_CODE = ${JSON.stringify(TOKEN_EXTRACTOR_CODE)};
    document.getElementById('codeBox').textContent = EXTRACTOR_CODE;

    // Tab-Wechsel
    function switchTab(tab) {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      if (tab === 'guide') {
        document.querySelectorAll('.tab')[0].classList.add('active');
        document.getElementById('tab-guide').classList.add('active');
      } else {
        document.querySelectorAll('.tab')[1].classList.add('active');
        document.getElementById('tab-token').classList.add('active');
        document.getElementById('token').focus();
      }
    }

    // Code kopieren
    function copyCode() {
      const btn = document.getElementById('copyBtn');
      navigator.clipboard.writeText(EXTRACTOR_CODE).then(() => {
        btn.textContent = '✅ Kopiert!';
        btn.disabled = true;
        setTimeout(() => { btn.textContent = '📋 Code kopieren'; btn.disabled = false; }, 2000);
      }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = EXTRACTOR_CODE;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        btn.textContent = '✅ Kopiert!';
        setTimeout(() => { btn.textContent = '📋 Code kopieren'; }, 2000);
      });
    }

    // Token anzeigen/verbergen
    function toggleVis() {
      const input = document.getElementById('token');
      input.type = input.type === 'password' ? 'text' : 'password';
    }

    const tokenInput = document.getElementById('token');
    const errorEl = document.getElementById('error');
    const saveBtn = document.getElementById('save-btn');

    tokenInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') save();
    });

    // Token speichern
    async function save() {
      errorEl.textContent = '';
      const token = tokenInput.value.trim();
      if (!token) { errorEl.textContent = 'Bitte gib einen Token ein.'; return; }

      saveBtn.disabled = true;
      saveBtn.textContent = 'Ueberpruefe...';

      try {
        const res = await fetch('/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();

        if (data.ok) {
          document.getElementById('tab-guide').style.display = 'none';
          document.getElementById('tab-token').style.display = 'none';
          document.querySelector('.tabs').style.display = 'none';
          document.getElementById('success').style.display = 'block';
        } else {
          errorEl.textContent = data.error || 'Unbekannter Fehler.';
          saveBtn.disabled = false;
          saveBtn.textContent = 'Speichern und starten';
        }
      } catch {
        errorEl.textContent = 'Verbindung zum Server fehlgeschlagen. Bitte versuche es erneut.';
        saveBtn.disabled = false;
        saveBtn.textContent = 'Speichern und starten';
      }
    }
  </script>
</body>
</html>`;

// ── Setup-Server ──────────────────────────────────────────────────────────────

/**
 * Oeffnet eine lokale Browser-Setup-Seite und wartet, bis der User einen gueltigen Token speichert.
 */
export function runSetup() {
  return new Promise((resolve) => {
    const app = express();
    app.use(express.json());

    app.get('/', (_req, res) => res.send(SETUP_HTML));

    app.post('/setup', async (req, res) => {
      const { token } = req.body ?? {};

      if (!token || typeof token !== 'string' || token.length < 20) {
        return res.json({ ok: false, error: 'Token ist zu kurz oder ungueltig.' });
      }

      try {
        const check = await fetch('https://discord.com/api/v9/users/@me', {
          headers: { Authorization: token },
        });
        if (check.status === 401) {
          return res.json({ ok: false, error: 'Token ungueltig (Discord hat abgelehnt). Bitte ueberpruefen.' });
        }
        if (!check.ok) {
          return res.json({ ok: false, error: `Discord-Fehler ${check.status}. Bitte versuche es spaeter.` });
        }
        const user = await check.json();
        console.log(`[Setup] Token gueltig — eingeloggt als: ${user.username}`);
      } catch {
        return res.json({ ok: false, error: 'Verbindung zu Discord fehlgeschlagen. Internet pruefen.' });
      }

      saveToken(token);
      res.json({ ok: true });

      setTimeout(() => {
        server.close();
        resolve(token);
      }, 1500);
    });

    let server;
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      const url = `http://127.0.0.1:${port}`;
      console.log(`[Setup] Browser geoeffnet: ${url}`);

      if (process.platform === 'win32') {
        spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
      } else {
        spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
      }
    });
  });
}
