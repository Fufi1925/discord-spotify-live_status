// ============================================
// Discord Token Extractor — made by Fufi
// In Discord Console einfügen (F12 → Console)
// Erstellt ein Discord-Quest-ähnliches UI
// ============================================

(function(){

// ─── Check if already running ───
if (document.getElementById('dce-root')) {
    document.getElementById('dce-root').remove();
}

// ─── Styles ───
const style = document.createElement('style');
style.textContent = `
    #dce-root * { margin:0; padding:0; box-sizing:border-box; }
    #dce-root {
        position: fixed;
        bottom: 24px;
        right: 24px;
        width: 420px;
        z-index: 999999;
        font-family: 'gg sans', 'Noto Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
        pointer-events: auto;
        animation: dceSlideIn 0.3s ease-out;
    }
    @keyframes dceSlideIn {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
    #dce-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.6);
        z-index: 999998;
        animation: dceFadeIn 0.2s ease;
    }
    @keyframes dceFadeIn { from { opacity:0; } to { opacity:1; } }
    #dce-panel {
        background: #313338;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05);
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 480px;
        z-index: 999999;
    }
    #dce-header {
        background: #1E1F22;
        padding: 16px 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid #3F4147;
    }
    #dce-header-left {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    #dce-icon {
        width: 32px;
        height: 32px;
        background: #5865F2;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
    }
    #dce-title {
        color: #F2F3F5;
        font-size: 16px;
        font-weight: 600;
    }
    #dce-subtitle {
        color: #949BA4;
        font-size: 12px;
        margin-top: 2px;
    }
    #dce-close {
        width: 32px;
        height: 32px;
        background: transparent;
        border: none;
        color: #949BA4;
        font-size: 20px;
        cursor: pointer;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    #dce-close:hover { background: #3F4147; color: #F2F3F5; }
    #dce-body {
        padding: 20px;
    }
    .dce-status {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 16px;
        background: #1E1F22;
        border-radius: 8px;
        margin-bottom: 16px;
    }
    .dce-status-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #949BA4;
        flex-shrink: 0;
    }
    .dce-status-dot.searching {
        background: #FEE75C;
        box-shadow: 0 0 8px #FEE75C;
        animation: dcePulse 1s infinite;
    }
    .dce-status-dot.found {
        background: #57F287;
        box-shadow: 0 0 8px #57F287;
    }
    .dce-status-dot.error {
        background: #ED4245;
        box-shadow: 0 0 8px #ED4245;
    }
    @keyframes dcePulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
    .dce-status-text {
        color: #DBDEE1;
        font-size: 13px;
    }
    #dce-console {
        background: #1E1F22;
        border-radius: 8px;
        padding: 12px;
        height: 200px;
        overflow-y: auto;
        font-family: 'Consolas', 'Courier New', monospace;
        font-size: 11px;
        line-height: 1.7;
        margin-bottom: 16px;
    }
    #dce-console::-webkit-scrollbar { width: 6px; }
    #dce-console::-webkit-scrollbar-thumb { background: #3F4147; border-radius: 3px; }
    .dce-log { margin-bottom: 2px; }
    .dce-log-info { color: #5865F2; }
    .dce-log-success { color: #57F287; }
    .dce-log-warning { color: #FEE75C; }
    .dce-log-error { color: #ED4245; }
    .dce-log-dim { color: #6D6F78; }
    #dce-token-area {
        display: none;
        background: #1E1F22;
        border: 1px solid #57F287;
        border-radius: 8px;
        padding: 14px;
        margin-bottom: 16px;
        animation: dceFadeIn 0.3s ease;
    }
    #dce-token-area.show { display: block; }
    .dce-token-label {
        color: #57F287;
        font-size: 13px;
        font-weight: 600;
        margin-bottom: 8px;
    }
    .dce-token-value {
        background: #111214;
        border: 1px solid #3F4147;
        border-radius: 6px;
        padding: 10px;
        font-family: 'Consolas', monospace;
        font-size: 11px;
        color: #57F287;
        word-break: break-all;
        user-select: all;
        margin-bottom: 10px;
    }
    .dce-btn-row {
        display: flex;
        gap: 8px;
    }
    .dce-btn {
        padding: 8px 16px;
        border: none;
        border-radius: 6px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.15s;
    }
    .dce-btn-primary {
        background: #5865F2;
        color: white;
    }
    .dce-btn-primary:hover { background: #4752C4; }
    .dce-btn-success {
        background: #57F287;
        color: #0d0d1a;
    }
    .dce-btn-success:hover { background: #3DD66E; }
    .dce-btn-danger {
        background: #ED4245;
        color: white;
    }
    .dce-btn-danger:hover { background: #C03537; }
    .dce-btn-full { flex: 1; text-align: center; }
    .dce-method-bar {
        display: flex;
        gap: 6px;
        margin-bottom: 12px;
    }
    .dce-method {
        flex: 1;
        text-align: center;
        padding: 6px 8px;
        border-radius: 6px;
        font-size: 11px;
        background: #1E1F22;
        color: #949BA4;
        border: 1px solid #3F4147;
    }
    .dce-method.active { border-color: #57F287; color: #57F287; }
    .dce-method.trying { border-color: #FEE75C; color: #FEE75C; }
    .dce-method.failed { border-color: #ED4245; color: #ED4245; opacity: 0.5; }
    .dce-user-info {
        display: none;
        align-items: center;
        gap: 10px;
        padding: 12px;
        background: #1E1F22;
        border-radius: 8px;
        margin-bottom: 12px;
    }
    .dce-user-info.show { display: flex; }
    .dce-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: #5865F2;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        color: white;
        flex-shrink: 0;
    }
    .dce-user-name {
        color: #F2F3F5;
        font-size: 14px;
        font-weight: 600;
    }
    .dce-user-id {
        color: #949BA4;
        font-size: 11px;
    }
`;
document.head.appendChild(style);

// ─── Create Overlay + Panel ───
const overlay = document.createElement('div');
overlay.id = 'dce-overlay';
overlay.onclick = () => cleanup();

const panel = document.createElement('div');
panel.id = 'dce-panel';
panel.innerHTML = `
    <div id="dce-header">
        <div id="dce-header-left">
            <div id="dce-icon">🔑</div>
            <div>
                <div id="dce-title">Token Extractor</div>
                <div id="dce-subtitle">Discord Account Token</div>
            </div>
        </div>
        <button id="dce-close" onclick="document.getElementById('dce-overlay').remove();document.getElementById('dce-panel').remove();">✕</button>
    </div>
    <div id="dce-body">
        <div class="dce-status">
            <div class="dce-status-dot searching" id="dceStatusDot"></div>
            <div class="dce-status-text" id="dceStatusText">Suche nach Token...</div>
        </div>
        <div class="dce-method-bar">
            <div class="dce-method trying" id="dce-m1">Webpack</div>
            <div class="dce-method" id="dce-m2">Storage</div>
            <div class="dce-method" id="dce-m3">Deep Scan</div>
            <div class="dce-method" id="dce-m4">Interceptor</div>
        </div>
        <div id="dce-console"></div>
        <div class="dce-user-info" id="dceUserInfo">
            <div class="dce-avatar" id="dceAvatar">?</div>
            <div>
                <div class="dce-user-name" id="dceUserName">-</div>
                <div class="dce-user-id" id="dceUserId">-</div>
            </div>
        </div>
        <div id="dce-token-area">
            <div class="dce-token-label">✅ Dein Token:</div>
            <div class="dce-token-value" id="dceTokenValue">-</div>
            <div class="dce-btn-row">
                <button class="dce-btn dce-btn-primary dce-btn-full" onclick="(function(){var t=document.getElementById('dceTokenValue').textContent;navigator.clipboard.writeText(t).then(function(){dceLog('Token kopiert!','success')}).catch(function(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');document.body.removeChild(a);dceLog('Token kopiert!','success')})})()">📋 Token kopieren</button>
                <button class="dce-btn dce-btn-danger dce-btn-full" onclick="document.getElementById('dce-overlay').remove();document.getElementById('dce-panel').remove();">Schließen</button>
            </div>
        </div>
    </div>
`;

document.body.appendChild(overlay);
document.body.appendChild(panel);

// ─── Console Logging ───
window.dceLog = function(msg, type = 'info') {
    const con = document.getElementById('dce-console');
    if (!con) return;
    const div = document.createElement('div');
    div.className = 'dce-log dce-log-' + type;
    const time = new Date().toLocaleTimeString('de-DE');
    div.textContent = '[' + time + '] ' + msg;
    con.appendChild(div);
    con.scrollTop = con.scrollHeight;
};

function setStatus(text, type) {
    const dot = document.getElementById('dceStatusDot');
    const txt = document.getElementById('dceStatusText');
    if (dot) dot.className = 'dce-status-dot ' + type;
    if (txt) txt.textContent = text;
}

function setMethod(id, state) {
    const el = document.getElementById('dce-m' + id);
    if (el) el.className = 'dce-method ' + state;
}

function showToken(token) {
    const area = document.getElementById('dce-token-area');
    const val = document.getElementById('dceTokenValue');
    if (area) area.classList.add('show');
    if (val) val.textContent = token;
    setStatus('Token gefunden! ✅', 'found');

    // Auto-copy
    try {
        navigator.clipboard.writeText(token);
        dceLog('✅ Token automatisch in Zwischenablage kopiert!', 'success');
    } catch(e) {}

    // Fetch user info
    fetch('https://discord.com/api/v9/users/@me', {
        headers: { 'Authorization': token }
    }).then(r => r.json()).then(data => {
        const nameEl = document.getElementById('dceUserName');
        const idEl = document.getElementById('dceUserId');
        const avatarEl = document.getElementById('dceAvatar');
        const infoEl = document.getElementById('dceUserInfo');
        if (data.username) {
            const name = data.username + '#' + data.discriminator;
            if (nameEl) nameEl.textContent = name;
            if (idEl) idEl.textContent = 'ID: ' + data.id;
            if (avatarEl) avatarEl.textContent = data.username[0].toUpperCase();
            if (infoEl) infoEl.classList.add('show');
            dceLog('👤 User: ' + name, 'success');
        }
    }).catch(e => {});
}

// ─── Token Extraction ───
var foundToken = null;

function tryWebpack() {
    setMethod(1, 'trying');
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
                                            setMethod(1, 'active');
                                            dceLog('✅ Token via Webpack gefunden!', 'success');
                                            showToken(r);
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
    setMethod(1, 'failed');
    dceLog('❌ Webpack: Nichts gefunden', 'warning');
    return false;
}

function tryLS() {
    setMethod(2, 'trying');
    dceLog('🔍 Methode 2: LocalStorage...', 'info');
    try {
        var l = localStorage.getItem('token');
        if (l) {
            var c = l.replace(/"/g, '');
            if (c.length > 50) {
                foundToken = c;
                setMethod(2, 'active');
                dceLog('✅ Token via LocalStorage gefunden!', 'success');
                showToken(c);
                return true;
            }
        }
    } catch(e) {}
    setMethod(2, 'failed');
    dceLog('❌ LocalStorage: Nichts gefunden', 'warning');
    return false;
}

function tryDeepScan() {
    setMethod(3, 'trying');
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
                        // Rekursiv bis Tiefe 3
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
                                                setMethod(3, 'active');
                                                dceLog('✅ Token via Deep Scan gefunden!', 'success');
                                                showToken(r);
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
    setMethod(3, 'failed');
    dceLog('❌ Deep Scan: Nichts gefunden', 'warning');
    return false;
}

function startInterceptor() {
    setMethod(4, 'trying');
    dceLog('🔍 Methode 4: Request Interceptor...', 'info');
    dceLog('⏳ Klicke jetzt irgendwo in Discord!', 'warning');
    setStatus('Warte auf Discord-Request...', 'searching');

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
                        setMethod(4, 'active');
                        dceLog('✅ Token via Fetch Interceptor gefunden!', 'success');
                        showToken(au);
                        window.fetch = origFetch;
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
            setMethod(4, 'active');
            dceLog('✅ Token via XHR Interceptor gefunden!', 'success');
            showToken(value);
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
                        setMethod(4, 'active');
                        dceLog('✅ Token via WebSocket gefunden!', 'success');
                        showToken(t);
                    }
                }
            } catch(e) {}
        }
        return origWS.apply(this, arguments);
    };

    dceLog('👂 Interceptor aktiv – warte auf Requests...', 'info');
}

// ─── Run ───
dceLog('🚀 Token Extractor gestartet', 'info');
dceLog('Discord-Version: ' + (document.querySelector('[class*="app"]') ? 'Web' : 'Unbekannt'), 'dim');

if (tryWebpack()) return;
if (tryLS()) return;
if (tryDeepScan()) return;
startInterceptor();

})();
