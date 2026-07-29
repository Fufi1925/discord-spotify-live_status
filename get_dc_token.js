// ============================================
// Discord Token Extractor — made by Fufi
// In Discord Console einfügen (F12 → Console)
// Erstellt ein Discord-UI mit Lade-Animation
// ============================================

(function(){

// ─── Check if already running ───
if (document.getElementById('dce-root')) {
    document.getElementById('dce-root').remove();
}

// ─── Styles ───
var style = document.createElement('style');
style.textContent = [
    '#dce-root *{margin:0;padding:0;box-sizing:border-box}',
    '#dce-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:999998;animation:dceFadeIn .3s ease}',
    '@keyframes dceFadeIn{from{opacity:0}to{opacity:1}}',
    '#dce-panel{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:460px;z-index:999999;background:#1e1f22;border-radius:16px;overflow:hidden;box-shadow:0 24px 80px rgba(0,0,0,0.6);animation:dcePanelIn .4s cubic-bezier(.16,1,.3,1)}',
    '@keyframes dcePanelIn{from{transform:translate(-50%,-50%) scale(.92);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}',
    '#dce-header{background:#2b2d31;padding:18px 22px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.06)}',
    '#dce-header-left{display:flex;align-items:center;gap:12px}',
    '#dce-icon{width:36px;height:36px;background:linear-gradient(135deg,#5865F2,#EB459E);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px}',
    '#dce-title{color:#fff;font-size:16px;font-weight:700}',
    '#dce-subtitle{color:#949BA4;font-size:11px;margin-top:1px}',
    '#dce-close{width:32px;height:32px;background:transparent;border:none;color:#949BA4;font-size:18px;cursor:pointer;border-radius:8px;display:flex;align-items:center;justify-content:center;transition:all .15s}',
    '#dce-close:hover{background:#ed4245;color:#fff}',
    '#dce-body{padding:22px}',
    // Loading screen
    '#dce-loading{text-align:center;padding:40px 0}',
    '#dce-loading-icon{font-size:48px;margin-bottom:20px;animation:dceSpin 1.5s linear infinite}',
    '@keyframes dceSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
    '#dce-loading-text{color:#dbdee1;font-size:15px;font-weight:600;margin-bottom:6px}',
    '#dce-loading-sub{color:#949BA4;font-size:12px}',
    // Progress bar
    '#dce-progress{margin-top:24px;background:#2b2d31;border-radius:8px;height:6px;overflow:hidden}',
    '#dce-progress-bar{height:100%;background:linear-gradient(90deg,#5865F2,#EB459E);border-radius:8px;transition:width 0.5s ease;width:0%}',
    // Method list
    '#dce-methods{margin-top:24px;text-align:left}',
    '.dce-method{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:8px;margin-bottom:4px;font-size:13px;transition:all .2s}',
    '.dce-method-icon{width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;flex-shrink:0}',
    '.dce-method-icon.pending{background:#2b2d31;color:#949BA4}',
    '.dce-method-icon.running{background:#fee75c33;color:#FEE75C;animation:dcePulse 1s infinite}',
    '.dce-method-icon.success{background:#57f28733;color:#57F287}',
    '.dce-method-icon.failed{background:#ed424533;color:#ED4245}',
    '@keyframes dcePulse{0%,100%{opacity:1}50%{opacity:.4}}',
    '.dce-method-name{color:#dbdee1;flex:1}',
    '.dce-method-status{font-size:11px;font-weight:600}',
    '.dce-method-status.pending{color:#949BA4}',
    '.dce-method-status.running{color:#FEE75C}',
    '.dce-method-status.success{color:#57F287}',
    '.dce-method-status.failed{color:#ED4245}',
    // Result
    '#dce-result{display:none;margin-top:20px}',
    '#dce-result.show{display:block;animation:dceFadeIn .3s ease}',
    '#dce-user-info{display:flex;align-items:center;gap:14px;padding:16px;background:#2b2d31;border-radius:12px;margin-bottom:16px}',
    '#dce-avatar{width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#5865F2,#EB459E);display:flex;align-items:center;justify-content:center;font-size:20px;color:#fff;flex-shrink:0}',
    '#dce-user-name{color:#fff;font-size:15px;font-weight:600}',
    '#dce-user-id{color:#949BA4;font-size:11px}',
    '#dce-token-box{background:#111214;border:1px solid #57F287;border-radius:10px;padding:14px;margin-bottom:14px}',
    '#dce-token-label{color:#57F287;font-size:12px;font-weight:600;margin-bottom:8px}',
    '#dce-token-value{color:#57F287;font-size:11px;font-family:Consolas,monospace;word-break:break-all;user-select:all;line-height:1.5}',
    '.dce-btn-row{display:flex;gap:8px}',
    '.dce-btn{flex:1;padding:10px;border:none;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s}',
    '.dce-btn-copy{background:#5865F2;color:#fff}',
    '.dce-btn-copy:hover{background:#4752C4}',
    '.dce-btn-close{background:#ed4245;color:#fff}',
    '.dce-btn-close:hover{background:#c03537}',
    // Console
    '#dce-console{margin-top:16px;background:#111214;border-radius:10px;padding:12px;max-height:120px;overflow-y:auto;font-family:Consolas,monospace;font-size:10px;line-height:1.6}',
    '#dce-console::-webkit-scrollbar{width:4px}',
    '#dce-console::-webkit-scrollbar-thumb{background:#3f4147;border-radius:2px}',
    '.dce-log{margin-bottom:1px}',
    '.dce-log-info{color:#5865F2}',
    '.dce-log-success{color:#57F287}',
    '.dce-log-warning{color:#FEE75C}',
    '.dce-log-error{color:#ED4245}',
    '.dce-log-dim{color:#6d6f78}',
].join('\n');
document.head.appendChild(style);

// ─── Create Overlay + Panel ───
var overlay = document.createElement('div');
overlay.id = 'dce-overlay';

var panel = document.createElement('div');
panel.id = 'dce-panel';
panel.innerHTML = [
    '<div id="dce-header">',
    '  <div id="dce-header-left">',
    '    <div id="dce-icon">🔑</div>',
    '    <div>',
    '      <div id="dce-title">Token Extractor</div>',
    '      <div id="dce-subtitle">made by Fufi</div>',
    '    </div>',
    '  </div>',
    '  <button id="dce-close" onclick="document.getElementById(\'dce-overlay\').remove();document.getElementById(\'dce-panel\').remove()">✕</button>',
    '</div>',
    '<div id="dce-body">',
    // Loading screen
    '  <div id="dce-loading">',
    '    <div id="dce-loading-icon">⚙️</div>',
    '    <div id="dce-loading-text">Token wird gesucht...</div>',
    '    <div id="dce-loading-sub">Bitte warte einen Moment</div>',
    '    <div id="dce-progress"><div id="dce-progress-bar"></div></div>',
    '    <div id="dce-methods">',
    '      <div class="dce-method" id="dce-m-row-1"><div class="dce-method-icon pending" id="dce-m-icon-1">1</div><div class="dce-method-name">Webpack Module</div><div class="dce-method-status pending" id="dce-m-status-1">Warte...</div></div>',
    '      <div class="dce-method" id="dce-m-row-2"><div class="dce-method-icon pending" id="dce-m-icon-2">2</div><div class="dce-method-name">LocalStorage</div><div class="dce-method-status pending" id="dce-m-status-2">Warte...</div></div>',
    '      <div class="dce-method" id="dce-m-row-3"><div class="dce-method-icon pending" id="dce-m-icon-3">3</div><div class="dce-method-name">Deep Scan</div><div class="dce-method-status pending" id="dce-m-status-3">Warte...</div></div>',
    '      <div class="dce-method" id="dce-m-row-4"><div class="dce-method-icon pending" id="dce-m-icon-4">4</div><div class="dce-method-name">Request Interceptor</div><div class="dce-method-status pending" id="dce-m-status-4">Warte...</div></div>',
    '    </div>',
    '  </div>',
    // Result (hidden)
    '  <div id="dce-result">',
    '    <div id="dce-user-info">',
    '      <div id="dce-avatar">?</div>',
    '      <div><div id="dce-user-name">-</div><div id="dce-user-id">-</div></div>',
    '    </div>',
    '    <div id="dce-token-box">',
    '      <div id="dce-token-label">✅ Dein Token:</div>',
    '      <div id="dce-token-value">-</div>',
    '    </div>',
    '    <div class="dce-btn-row">',
    '      <button class="dce-btn dce-btn-copy" onclick="dceCopyToken()">📋 Token kopieren</button>',
    '      <button class="dce-btn dce-btn-close" onclick="document.getElementById(\'dce-overlay\').remove();document.getElementById(\'dce-panel\').remove()">Schliessen</button>',
    '    </div>',
    '    <div id="dce-console"></div>',
    '  </div>',
    '</div>',
].join('\n');

document.body.appendChild(overlay);
document.body.appendChild(panel);

// ─── Console Logging ───
window.dceLog = function(msg, type) {
    type = type || 'info';
    var con = document.getElementById('dce-console');
    if (!con) return;
    var div = document.createElement('div');
    div.className = 'dce-log dce-log-' + type;
    var time = new Date().toLocaleTimeString('de-DE');
    div.textContent = '[' + time + '] ' + msg;
    con.appendChild(div);
    con.scrollTop = con.scrollHeight;
};

// ─── Copy Token ───
window.dceCopyToken = function() {
    var val = document.getElementById('dce-token-value');
    if (!val) return;
    var token = val.textContent;
    navigator.clipboard.writeText(token).then(function() {
        dceLog('✅ Token kopiert!', 'success');
    }).catch(function() {
        var ta = document.createElement('textarea');
        ta.value = token;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        dceLog('✅ Token kopiert!', 'success');
    });
};

// ─── Progress ───
function setProgress(pct) {
    var bar = document.getElementById('dce-progress-bar');
    if (bar) bar.style.width = pct + '%';
}

function setLoadingText(text, sub) {
    var t = document.getElementById('dce-loading-text');
    var s = document.getElementById('dce-loading-sub');
    if (t) t.textContent = text;
    if (s) s.textContent = sub || '';
}

function setMethodState(id, state, statusText) {
    var icon = document.getElementById('dce-m-icon-' + id);
    var status = document.getElementById('dce-m-status-' + id);
    if (icon) icon.className = 'dce-method-icon ' + state;
    if (status) {
        status.className = 'dce-method-status ' + state;
        status.textContent = statusText;
    }
}

function showResult(token) {
    var loading = document.getElementById('dce-loading');
    var result = document.getElementById('dce-result');
    var val = document.getElementById('dce-token-value');
    if (loading) loading.style.display = 'none';
    if (result) result.classList.add('show');
    if (val) val.textContent = token;

    // Auto-copy
    try {
        navigator.clipboard.writeText(token);
        dceLog('✅ Token automatisch in Zwischenablage kopiert!', 'success');
    } catch(e) {}

    // Fetch user info
    fetch('https://discord.com/api/v9/users/@me', {
        headers: { 'Authorization': token }
    }).then(function(r) { return r.json(); }).then(function(data) {
        if (data.username) {
            var name = data.username + '#' + data.discriminator;
            var nameEl = document.getElementById('dce-user-name');
            var idEl = document.getElementById('dce-user-id');
            var avatarEl = document.getElementById('dce-avatar');
            if (nameEl) nameEl.textContent = name;
            if (idEl) idEl.textContent = 'ID: ' + data.id;
            if (avatarEl) avatarEl.textContent = data.username[0].toUpperCase();
            dceLog('👤 User: ' + name, 'success');
        }
    }).catch(function(e) {});
}

// ─── Token Extraction Methods ───
var foundToken = null;

function tryWebpack() {
    setMethodState(1, 'running', 'Suche...');
    dceLog('🔍 Methode 1: Webpack Module...', 'info');
    try {
        var c = window.webpackChunkdiscord_app || [];
        for (var i = 0; i < c.length; i++) {
            try {
                var ms = c[i][1];
                for (var k in ms) {
                    var ex = {};
                    try { ms[k](ex, ex); } catch(e) {}
                    for (var x in ex) {
                        var o = ex[x];
                        if (o && typeof o === 'object') {
                            var paths = [o, o && o.default, o && o.Z, o && o.default && o.default.Z];
                            for (var p = 0; p < paths.length; p++) {
                                if (paths[p] && typeof paths[p].getToken === 'function') {
                                    try {
                                        var r = paths[p].getToken();
                                        if (r && typeof r === 'string' && r.length > 50) {
                                            foundToken = r;
                                            setMethodState(1, 'success', 'Gefunden!');
                                            dceLog('✅ Token via Webpack gefunden!', 'success');
                                            return true;
                                        }
                                    } catch(e) {}
                                }
                            }
                        }
                    }
                }
            } catch(e) {}
        }
    } catch(e) {}
    setMethodState(1, 'failed', 'Nichts');
    dceLog('❌ Webpack: Nichts gefunden', 'warning');
    return false;
}

function tryLS() {
    setMethodState(2, 'running', 'Suche...');
    dceLog('🔍 Methode 2: LocalStorage...', 'info');
    try {
        var l = localStorage.getItem('token');
        if (l) {
            var c = l.replace(/"/g, '');
            if (c.length > 50) {
                foundToken = c;
                setMethodState(2, 'success', 'Gefunden!');
                dceLog('✅ Token via LocalStorage gefunden!', 'success');
                return true;
            }
        }
    } catch(e) {}
    setMethodState(2, 'failed', 'Nichts');
    dceLog('❌ LocalStorage: Nichts gefunden', 'warning');
    return false;
}

function tryDeepScan() {
    setMethodState(3, 'running', 'Suche...');
    dceLog('🔍 Methode 3: Deep Scan...', 'info');
    try {
        var c = window.webpackChunkdiscord_app || [];
        var allModules = [];
        for (var i = 0; i < c.length; i++) {
            try {
                var ms = c[i][1];
                for (var k in ms) {
                    var ex = {};
                    try { ms[k](ex, ex); } catch(e) {}
                    allModules.push(ex);
                }
            } catch(e) {}
        }
        dceLog('  ' + allModules.length + ' Module gescannt', 'dim');

        for (var i = 0; i < allModules.length; i++) {
            var exp = allModules[i];
            for (var k in exp) {
                try {
                    var obj = exp[k];
                    if (obj && typeof obj === 'object') {
                        var stack = [{o: obj, depth: 0}];
                        while (stack.length > 0) {
                            var item = stack.pop();
                            if (item.depth > 3) continue;
                            for (var pk in item.o) {
                                try {
                                    var child = item.o[pk];
                                    if (child && typeof child === 'object') {
                                        if (typeof child.getToken === 'function') {
                                            var r = child.getToken();
                                            if (r && typeof r === 'string' && r.length > 50) {
                                                foundToken = r;
                                                setMethodState(3, 'success', 'Gefunden!');
                                                dceLog('✅ Token via Deep Scan gefunden!', 'success');
                                                return true;
                                            }
                                        }
                                        stack.push({o: child, depth: item.depth + 1});
                                    }
                                } catch(e) {}
                            }
                        }
                    }
                } catch(e) {}
            }
        }
    } catch(e) {}
    setMethodState(3, 'failed', 'Nichts');
    dceLog('❌ Deep Scan: Nichts gefunden', 'warning');
    return false;
}

function startInterceptor() {
    setMethodState(4, 'running', 'Warte...');
    dceLog('🔍 Methode 4: Request Interceptor...', 'info');
    setLoadingText('Warte auf Discord-Request...', 'Klicke irgendwo in Discord!');
    setProgress(75);

    // Fetch Interceptor
    var origFetch = window.fetch;
    window.fetch = async function() {
        var args = arguments;
        var response = await origFetch.apply(this, args);
        if (!foundToken) {
            try {
                var h = args[1] && args[1].headers;
                if (h) {
                    var au = h['Authorization'] || h['authorization'];
                    if (au && typeof au === 'string' && au.length > 50) {
                        foundToken = au;
                        setMethodState(4, 'success', 'Gefunden!');
                        dceLog('✅ Token via Fetch Interceptor gefunden!', 'success');
                        window.fetch = origFetch;
                        setProgress(100);
                        showResult(au);
                    }
                }
            } catch(e) {}
        }
        return response;
    };

    // XHR Interceptor
    var origSetHeader = XMLHttpRequest.prototype.setRequestHeader;
    XMLHttpRequest.prototype.setRequestHeader = function(name, value) {
        if (!foundToken && name.toLowerCase() === 'authorization' && value && typeof value === 'string' && value.length > 50) {
            foundToken = value;
            setMethodState(4, 'success', 'Gefunden!');
            dceLog('✅ Token via XHR Interceptor gefunden!', 'success');
            setProgress(100);
            showResult(value);
        }
        return origSetHeader.apply(this, arguments);
    };

    // WebSocket Interceptor
    var origWS = WebSocket.prototype.send;
    WebSocket.prototype.send = function(data) {
        if (!foundToken && typeof data === 'string') {
            try {
                var parsed = JSON.parse(data);
                if (parsed.d && parsed.d.token) {
                    var t = parsed.d.token;
                    if (typeof t === 'string' && t.length > 50) {
                        foundToken = t;
                        setMethodState(4, 'success', 'Gefunden!');
                        dceLog('✅ Token via WebSocket gefunden!', 'success');
                        setProgress(100);
                        showResult(t);
                    }
                }
            } catch(e) {}
        }
        return origWS.apply(this, arguments);
    };

    dceLog('👂 Interceptor aktiv – warte auf Requests...', 'info');
}

// ─── Run with sequential loading ───
setProgress(5);
setLoadingText('Token wird gesucht...', 'Bitte warte einen Moment');

setTimeout(function() {
    setProgress(15);
    if (tryWebpack()) {
        setProgress(100);
        showResult(foundToken);
        return;
    }
    setProgress(30);

    setTimeout(function() {
        if (tryLS()) {
            setProgress(100);
            showResult(foundToken);
            return;
        }
        setProgress(50);

        setTimeout(function() {
            if (tryDeepScan()) {
                setProgress(100);
                showResult(foundToken);
                return;
            }
            setProgress(70);

            setTimeout(function() {
                startInterceptor();
            }, 500);
        }, 600);
    }, 500);
}, 400);

})();
