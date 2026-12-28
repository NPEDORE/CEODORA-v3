/* =====================================================================
 * CEODORA v3.0 — Production App Engine (Zero Demo / Real 3D Office)
 * - WebGL 3D Living Office (Three.js) with Pets, Koi Pond & Dormitory
 * - Day / Night Shift synced with REAL API-Saver mode (19 -> 5 staff)
 * - Multi-Provider Free AI Router (Gemini / Groq / OpenRouter / Custom)
 * - Real Reports + Multi-Chart HTML Export + Official Verified Links
 * - Zero fake demo news / zero fabricated simulation reports
 * ===================================================================== */
(function () {
  'use strict';

  const D = window.CEODORA_DATA;
  const C = window.CEODORA_CHARTS;
  const O3 = window.CEODORA_OFFICE3D;

  const STORAGE_KEY = 'ceodora_v3_state';
  const LEGACY_KEYS = ['ceodora_v2_state', 'ceodora_v1_state'];
  const CACHE_KEY = 'ceodora_v1_market_cache';
  const MAX_STORAGE_BYTES = 5 * 1024 * 1024;
  const NIGHT_CREW = D.NIGHT_CREW || ['01', '04', '07', '09', '12'];

  function $(id) { return document.getElementById(id); }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function fmtTime(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' +
      d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  }

  function fmtMoney(v) { return Math.round(Number(v) || 0).toLocaleString('vi-VN') + ' đ'; }
  function fmtCompactVnd(v) {
    const n = Number(v) || 0;
    if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(2) + ' tỷ';
    if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1) + ' tr';
    return Math.round(n).toLocaleString('vi-VN') + ' đ';
  }

  // ===== REAL OFFICIAL LINKS =====
  function findStockInfo(ticker) {
    const tk = String(ticker || '').toUpperCase();
    return D.INTERNAL_STOCKS_RAW.find(function (s) { return s[0] === tk; }) || null;
  }

  function buildOfficialLinks(ticker, extraUrls) {
    const tk = String(ticker || 'VNINDEX').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'VNINDEX';
    const info = findStockInfo(tk);
    const exchange = info ? info[2] : 'HOSE';
    const links = [];
    if (Array.isArray(extraUrls)) {
      extraUrls.forEach(function (u) {
        if (u && u.url && /^https?:\/\//i.test(u.url)) {
          links.push({ label: u.title || u.url, url: u.url, tier: 1, tag: 'Google Search' });
        }
      });
    }
    if (exchange === 'HNX' || exchange === 'UPCOM') {
      links.push({ label: 'Sở GDCK Hà Nội (HNX)', url: 'https://hnx.vn/', tier: 1, tag: 'Cấp 1' });
    } else {
      links.push({ label: 'Sở GDCK TP.HCM (HOSE)', url: 'https://www.hsx.vn/', tier: 1, tag: 'Cấp 1' });
    }
    links.push({ label: 'UBCKNN (SSC)', url: 'https://ssc.gov.vn/', tier: 1, tag: 'Cấp 1' });
    if (tk !== 'VNINDEX' && tk !== 'TTVN') {
      links.push({ label: 'Vietstock • ' + tk, url: 'https://finance.vietstock.vn/' + encodeURIComponent(tk) + '.htm', tier: 2, tag: 'Dữ liệu' });
      links.push({ label: 'CafeF • ' + tk, url: 'https://cafef.vn/du-lieu/tim-kiem.chn?q=' + encodeURIComponent(tk), tier: 2, tag: 'Tin/BCTC' });
      links.push({ label: 'FireAnt • ' + tk, url: 'https://fireant.vn/ma-chung-khoan/' + encodeURIComponent(tk), tier: 2, tag: 'Biểu đồ' });
      links.push({ label: 'Google News • ' + tk, url: 'https://news.google.com/search?q=' + encodeURIComponent(tk + ' cổ phiếu chứng khoán') + '&hl=vi&gl=VN&ceid=VN:vi', tier: 3, tag: 'Tin mới' });
    } else {
      links.push({ label: 'SSI iBoard', url: 'https://iboard.ssi.com.vn/', tier: 2, tag: 'Bảng giá' });
      links.push({ label: 'Google News • VN-Index', url: 'https://news.google.com/search?q=' + encodeURIComponent('VN-Index chứng khoán Việt Nam') + '&hl=vi&gl=VN&ceid=VN:vi', tier: 3, tag: 'Tin mới' });
    }
    return links;
  }

  function renderSourceLinksHtml(links) {
    if (!Array.isArray(links) || !links.length) return '';
    return '<div class="source-link-row">' + links.map(function (l) {
      const cls = l.tier === 1 ? 'tier1' : (l.tier === 2 ? 'tier2' : '');
      return '<a class="src-pill ' + cls + '" href="' + escHtml(l.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<span>' + escHtml(l.tag) + ':</span> <strong>' + escHtml(l.label) + '</strong> ↗</a>';
    }).join('') + '</div>';
  }

  // ===== DOWNLOADABLE HTML REPORT FILE (WITH CHARTS & VERIFIED LINKS) =====
  function svgBarChart(title, labels, values, colors) {
    const W = 620, H = 220, padL = 44, padR = 20, padT = 32, padB = 34;
    const maxV = Math.max(1, Math.max.apply(null, values.map(function (v) { return Math.abs(Number(v) || 0); })));
    const cw = W - padL - padR, ch = H - padT - padB;
    const bw = Math.min(64, (cw / Math.max(1, labels.length)) * 0.58);
    const step = cw / Math.max(1, labels.length);
    const bars = labels.map(function (lbl, i) {
      const val = Number(values[i]) || 0;
      const bh = (Math.abs(val) / maxV) * (ch - 14);
      const x = padL + i * step + (step - bw) / 2;
      const y = padT + ch - bh;
      const col = (colors && colors[i]) || ['#4f46e5', '#0284c7', '#10b981', '#f59e0b', '#e11d48'][i % 5];
      return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="7" fill="' + col + '"/>' +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">' + val + '</text>' +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11" fill="#475569">' + escHtml(lbl) + '</text>';
    }).join('');
    return '<div style="margin:14px 0;padding:14px;border:1px solid #e2e8f0;border-radius:12px;background:#fff">' +
      '<div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:6px">' + escHtml(title) + '</div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block">' +
      '<line x1="' + padL + '" y1="' + (padT + ch) + '" x2="' + (W - padR) + '" y2="' + (padT + ch) + '" stroke="#cbd5e1" stroke-width="1.2"/>' +
      bars + '</svg></div>';
  }

  function downloadDossierHtml(dos) {
    if (!dos) return;
    const links = Array.isArray(dos.links) && dos.links.length ? dos.links : buildOfficialLinks(dos.ticker);
    const charts = Array.isArray(dos.charts) ? dos.charts : [];
    const chartsHtml = charts.map(function (ch) { return svgBarChart(ch.title, ch.labels, ch.values, ch.colors); }).join('');
    const sectionsHtml = (dos.sections || []).map(function (s) {
      return '<div style="border-left:4px solid #4f46e5;background:#f8fafc;border-radius:0 10px 10px 0;padding:12px 16px;margin-bottom:10px">' +
        '<h3 style="margin:0 0 6px;font-size:14.5px;color:#0f172a">' + escHtml(s.h) + '</h3>' +
        '<p style="margin:0;color:#334155;line-height:1.6;white-space:pre-line">' + escHtml(s.p) + '</p></div>';
    }).join('');
    const linksHtml = links.map(function (l) {
      return '<li style="margin:5px 0"><a href="' + escHtml(l.url) + '" target="_blank" style="color:#4f46e5;font-weight:600;text-decoration:none">[' + escHtml(l.tag) + '] ' + escHtml(l.label) + ' ↗</a> <span style="color:#64748b;font-size:12px">(' + escHtml(l.url) + ')</span></li>';
    }).join('');
    const html = '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>CEODORA Báo cáo - ' + escHtml(dos.ticker) + '</title></head>' +
      '<body style="font-family:Segoe UI,Arial,sans-serif;background:#f4f6fb;color:#0f172a;margin:0;padding:24px">' +
      '<div style="max-width:860px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:28px;box-shadow:0 8px 24px rgba(15,23,42,.08)">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #e2e8f0;padding-bottom:14px;margin-bottom:18px">' +
      '<div><div style="font-size:11px;font-weight:800;color:#4f46e5;letter-spacing:.06em">CEODORA v3.0 • BÁO CÁO ĐIỀU HÀNH</div>' +
      '<h1 style="margin:6px 0 4px;font-size:21px">' + escHtml(dos.title) + '</h1>' +
      '<div style="font-size:12.5px;color:#64748b">Mã: <strong>' + escHtml(dos.ticker) + '</strong> • Nguồn AI: ' + escHtml(dos.source || '—') + ' • Lập lúc: ' + escHtml(fmtTime(dos.ts)) + '</div></div>' +
      '<button onclick="window.print()" style="padding:8px 14px;border-radius:8px;border:1px solid #4f46e5;background:#4f46e5;color:#fff;font-weight:700;cursor:pointer">🖨 In / PDF</button></div>' +
      (chartsHtml ? '<h2 style="font-size:16px;margin:14px 0 8px">I. Biểu đồ Phân tích</h2>' + chartsHtml : '') +
      '<h2 style="font-size:16px;margin:18px 0 10px">II. Nội dung Báo cáo</h2>' + sectionsHtml +
      '<h2 style="font-size:16px;margin:18px 0 8px">III. Liên kết Nguồn Chính thống &amp; Tra cứu Trực tiếp</h2><ul style="padding-left:20px">' + linksHtml + '</ul>' +
      '</div></body></html>';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    a.download = 'CEODORA-BaoCao-' + dos.ticker + '-' + todayStr() + '.html';
    a.click();
    toast('Đã tải file Báo cáo (' + a.download + ')!', 'ok');
  }

  function downloadDossierJson(dos) {
    if (!dos) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dos, null, 2)], { type: 'application/json;charset=utf-8' }));
    a.download = 'CEODORA-HoSo-' + dos.ticker + '-' + todayStr() + '.json';
    a.click();
  }

  // ===== DEFAULT STATE (Clean — NO fake news / NO demo messages) =====
  function defaultState() {
    const firstId = 'mtg_' + Date.now();
    return {
      version: '3.0.0',
      theme: 'light',
      activeTab: 'overview',
      watchlist: ['FPT', 'VCB', 'HPG', 'MBB', 'MWG', 'SSI'],
      news: [],
      dossiers: [],
      activeDossierId: null,
      notifs: [],
      agents: D.AGENTS_DEFAULT.map(function (a) { return Object.assign({}, a); }),
      sessions: [{
        id: firstId,
        title: 'Phiên họp mới',
        mode: 'A',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [{
          id: 'm_init_1',
          role: 'ai',
          agentId: '07',
          agentName: 'Thảo My (Thư ký Điều hành & Hồ sơ)',
          ts: Date.now(),
          text: 'Chào Chủ tịch! Văn phòng 3D CEODORA v3.0 đã sẵn sàng. Hãy vào tab Cài đặt để thêm ít nhất 1 API Key miễn phí (Google Gemini / Groq / OpenRouter) hoặc API tùy chỉnh, sau đó bạn có thể chat hoặc bấm micro nói trực tiếp trong Phòng Họp. Khi bật chế độ Tối, 14 nhân viên không cần thiết sẽ về khu nghỉ đêm ngủ và chỉ giữ 5/19 nhân viên trực ca đêm để tiết kiệm API.'
        }]
      }],
      activeSessionId: firstId,
      capital: { ticker: 'FPT', deposit: 200000000, refPrice: 100000, allocPct: 60, slPct: 7, tpPct: 15 },
      settings: {
        apiKey: '',
        model: 'gemini-4-hydrogen',
        grounding: true,
        groqKey: '',
        groqModel: 'llama-3.3-70b-versatile',
        orKey: '',
        orModel: 'meta-llama/llama-3.3-70b-instruct:free',
        customEnabled: false,
        customName: 'API Tùy chỉnh',
        customUrl: '',
        customKey: '',
        customModel: '',
        ttsEnabled: true,
        chimeEnabled: true,
        autoNewsMin: 0,
        limits: {
          geminiRpd: 1500,
          geminiTokensDay: 1000000,
          groundingRpd: 500,
          groqRpd: 1000,
          orRpd: 50,
          customRpd: 1000,
          newsSyncRpd: 120
        }
      },
      usage: {
        date: todayStr(),
        geminiCalls: 0,
        tokensEst: 0,
        groundingCalls: 0,
        groqCalls: 0,
        orCalls: 0,
        customCalls: 0,
        newsSyncCalls: 0,
        last429: 0,
        lastErr: '',
        lastLatencyMs: 0
      }
    };
  }

  let state = defaultState();
  let office = null;
  let activeNewsCat = 'all';
  let activeAgentTier = 'all';
  let editingSopId = null;
  let autoNewsTimer = null;
  let autoNewsTick = null;
  let autoNewsNextAt = 0;
  let officePaused = false;
  let recognition = null;
  let isRecording = false;
  let msgChartCounter = 0;

  function isNightShift() { return state.theme === 'dark'; }

  let phoneW = 390, phoneH = 760, phoneLandscape = false;
  function updateLiveClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    if ($('clock-time')) $('clock-time').textContent = hh + ':' + mm + ':' + ss;
    if ($('clock-date')) $('clock-date').textContent = now.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
    const mkt = $('clock-mkt');
    if (mkt) {
      const dow = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
      const openMorn = dow >= 1 && dow <= 5 && mins >= 540 && mins <= 690;
      const openAft = dow >= 1 && dow <= 5 && mins >= 780 && mins <= 900;
      const lunch = dow >= 1 && dow <= 5 && mins > 690 && mins < 780;
      if (openMorn) { mkt.textContent = 'HOSE Sáng'; mkt.className = 'clock-mkt'; }
      else if (openAft) { mkt.textContent = 'HOSE Chiều'; mkt.className = 'clock-mkt'; }
      else if (lunch) { mkt.textContent = 'Nghỉ trưa'; mkt.className = 'clock-mkt off'; }
      else { mkt.textContent = 'Ngoài giờ'; mkt.className = 'clock-mkt off'; }
    }
  }
  setInterval(updateLiveClock, 1000);

  function applyPhoneFrameSize() {
    const ifr = $('phone-iframe'); if (!ifr) return;
    const w = phoneLandscape ? Math.min(760, phoneH) : phoneW;
    const h = phoneLandscape ? phoneW : phoneH;
    ifr.style.width = w + 'px'; ifr.style.height = h + 'px';
    if ($('phone-notch')) $('phone-notch').style.display = phoneLandscape ? 'none' : 'block';
  }

  function loadState() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (let i = 0; i < LEGACY_KEYS.length; i++) {
          const lr = localStorage.getItem(LEGACY_KEYS[i]);
          if (lr) { raw = lr; break; }
        }
      }
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = defaultState();
        state = Object.assign({}, def, parsed);
        state.settings = Object.assign({}, def.settings, parsed.settings || {});
        state.settings.limits = Object.assign({}, def.settings.limits, (parsed.settings && parsed.settings.limits) || {});
        state.usage = Object.assign({}, def.usage, parsed.usage || {});
        ['geminiCalls', 'tokensEst', 'groundingCalls', 'groqCalls', 'orCalls', 'customCalls', 'newsSyncCalls'].forEach(function (k) { state.usage[k] = Number(state.usage[k]) || 0; });
        ['geminiRpd', 'geminiTokensDay', 'groundingRpd', 'groqRpd', 'orRpd', 'customRpd', 'newsSyncRpd'].forEach(function (k) { state.settings.limits[k] = Math.max(1, Number(state.settings.limits[k]) || def.settings.limits[k] || 100); });
        if (!Array.isArray(state.agents) || state.agents.length < 19) state.agents = def.agents;
        if (!Array.isArray(state.notifs)) state.notifs = [];
        if (!Array.isArray(state.sessions) || !state.sessions.length) state.sessions = def.sessions;
        // Drop legacy fake demo news/dossiers when migrating to clean v3.0
        if (!parsed.version || !String(parsed.version).startsWith('3.')) {
          state.news = [];
          state.dossiers = [];
          state.activeDossierId = null;
          state.notifs = [];
          state.theme = 'light';
        }
        state.version = '3.0.0';
      }
    } catch (e) { state = defaultState(); }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { toast('Bộ nhớ gần đầy, hãy dọn log cũ trong Cài đặt.', 'warn'); }
  }

  function applyTheme() {
    const night = isNightShift();
    document.documentElement.classList.toggle('dark', night);
    if ($('theme-icon')) $('theme-icon').textContent = night ? '☀️' : '🌙';
    if ($('btn-office-shift')) $('btn-office-shift').textContent = night ? '☀️ Bật Ca ngày (19/19)' : '🌙 Bật Ca đêm (Tiết kiệm API)';
    if (office && office.setNightMode) office.setNightMode(night);
    setupAutoNewsTimer();
  }

  function toast(msg, kind) {
    const stack = $('toast-stack'); if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.innerHTML = '<span>' + escHtml(msg) + '</span>';
    stack.appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; el.style.transition = 'opacity 0.25s ease'; setTimeout(function () { el.remove(); }, 280); }, 4200);
  }

  function playChime() {
    if (!state.settings.chimeEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ac = new AC(), now = ac.currentTime;
      [659.25, 880].forEach(function (freq, idx) {
        const osc = ac.createOscillator(), gain = ac.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
        osc.connect(gain); gain.connect(ac.destination);
        osc.start(now + idx * 0.14); osc.stop(now + idx * 0.14 + 0.36);
      });
    } catch (e) {}
  }

  function sendPhoneNotification(title, body) {
    playChime();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try { new Notification(title, { body: body, icon: './icon.svg' }); } catch (e) {}
    }
  }

  function pushChairmanNotif(title, body, ticker, dossierId) {
    state.notifs.unshift({ id: 'ntf_' + Date.now(), title: title, body: body, ticker: ticker || '', dossierId: dossierId || null, read: false, ts: Date.now() });
    if (state.notifs.length > 40) state.notifs = state.notifs.slice(0, 40);
    saveState(); updateBadges();
    toast('🔔 ' + title + ' — ' + body, 'gold');
    sendPhoneNotification(title, body);
  }

  function updateBadges() {
    const unread = state.notifs.filter(function (n) { return !n.read; }).length;
    if ($('bell-count')) { $('bell-count').textContent = String(unread); $('bell-count').classList.toggle('hidden', unread === 0); }
    if ($('badge-news')) {
      const hi = state.news.filter(function (n) { return n.impact === 'high' && !n.read; }).length;
      $('badge-news').textContent = String(hi); $('badge-news').classList.toggle('hidden', hi === 0);
    }
    if ($('badge-dossiers')) { $('badge-dossiers').textContent = String(state.dossiers.length); $('badge-dossiers').classList.toggle('hidden', state.dossiers.length === 0); }
  }

  function speakText(text, agentId) {
    if (!state.settings.ttsEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || '').replace(/[\[\]*#`_]/g, '').slice(0, 480));
      u.lang = 'vi-VN';
      const ag = state.agents.find(function (a) { return a.id === agentId; });
      u.pitch = (ag && ag.pitch) || 1; u.rate = (ag && ag.rate) || 1.02;
      const vi = window.speechSynthesis.getVoices().find(function (v) { return /vi/i.test(v.lang); });
      if (vi) u.voice = vi;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function toggleMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const btn = $('btn-mic'), st = $('voice-status');
    if (!SR) return toast('Trình duyệt chưa hỗ trợ Micro (khuyên dùng Chrome/Edge).', 'warn');
    if (isRecording && recognition) return recognition.stop();
    recognition = new SR(); recognition.lang = 'vi-VN'; recognition.interimResults = true; recognition.continuous = false;
    isRecording = true; if (btn) btn.classList.add('recording'); if (st) st.textContent = '🔴 Đang nghe giọng nói Tiếng Việt...';
    recognition.onresult = function (ev) { let tr = ''; for (let i = 0; i < ev.results.length; i++) tr += ev.results[i][0].transcript; if ($('chat-input')) $('chat-input').value = tr; };
    recognition.onend = function () { isRecording = false; if (btn) btn.classList.remove('recording'); if (st) st.textContent = '✅ Đã thu âm xong.'; };
    recognition.onerror = function (ev) { isRecording = false; if (btn) btn.classList.remove('recording'); if (st) st.textContent = 'Lỗi micro: ' + (ev.error || 'không rõ'); };
    try { recognition.start(); } catch (e) { isRecording = false; if (btn) btn.classList.remove('recording'); }
  }

  // ===== MULTI-PROVIDER AI ROUTER =====
  function ensureTodayUsage() {
    if (state.usage.date !== todayStr()) {
      state.usage.date = todayStr();
      state.usage.geminiCalls = 0; state.usage.tokensEst = 0; state.usage.groundingCalls = 0;
      state.usage.groqCalls = 0; state.usage.orCalls = 0; state.usage.customCalls = 0;
      state.usage.newsSyncCalls = 0; state.usage.lastErr = '';
    }
  }

  function hasAnyAiKey() {
    return !!(state.settings.apiKey || state.settings.groqKey || state.settings.orKey || (state.settings.customEnabled && state.settings.customUrl));
  }

  async function callGemini(promptText, opts) {
    opts = opts || {};
    const key = String(state.settings.apiKey || '').trim(); if (!key) throw new Error('NO_KEY');
    ensureTodayUsage();
    const modelId = String(opts.model || state.settings.model || 'gemini-4-hydrogen').trim();
    const useGrounding = opts.grounding != null ? !!opts.grounding : !!state.settings.grounding;
    const maxTok = opts.maxTokens || (isNightShift() ? 1024 : 2048);
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelId) + ':generateContent?key=' + encodeURIComponent(key);
    const body = { contents: [{ role: 'user', parts: [{ text: promptText }] }], generationConfig: { temperature: 0.35, maxOutputTokens: maxTok } };
    if (useGrounding) body.tools = [{ google_search: {} }];
    const t0 = Date.now();
    const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    state.usage.lastLatencyMs = Date.now() - t0; state.usage.geminiCalls += 1;
    if (useGrounding) state.usage.groundingCalls += 1;
    if (opts.isNewsSync) state.usage.newsSyncCalls += 1;
    if (!resp.ok) { if (resp.status === 429) state.usage.last429 = Date.now(); state.usage.lastErr = 'Gemini HTTP ' + resp.status; saveState(); throw new Error('Gemini HTTP ' + resp.status); }
    const data = await resp.json();
    const cand = data && data.candidates && data.candidates[0];
    const parts = cand && cand.content && Array.isArray(cand.content.parts) ? cand.content.parts : [];
    const text = parts.filter(function (p) { return p && !p.thought && typeof p.text === 'string'; }).map(function (p) { return p.text; }).join('\n').trim();
    const chunks = (cand && cand.groundingMetadata && Array.isArray(cand.groundingMetadata.groundingChunks)) ? cand.groundingMetadata.groundingChunks : [];
    const urls = chunks.map(function (c) { return c && c.web ? { title: c.web.title, url: c.web.uri } : null; }).filter(Boolean);
    const tokEst = (data.usageMetadata && data.usageMetadata.totalTokenCount) || Math.ceil((promptText.length + text.length) / 3.5);
    state.usage.tokensEst += tokEst; state.usage.lastErr = ''; saveState();
    return { text: text, modelUsed: 'Gemini • ' + modelId, tokens: tokEst, urls: urls };
  }

  async function callOpenAiCompat(endpoint, key, modelId, promptText, extraHeaders, providerKey) {
    ensureTodayUsage();
    const headers = Object.assign({ 'Content-Type': 'application/json' }, extraHeaders || {});
    if (key) headers['Authorization'] = 'Bearer ' + key;
    const t0 = Date.now();
    const resp = await fetch(endpoint, {
      method: 'POST', headers: headers,
      body: JSON.stringify({ model: modelId, messages: [{ role: 'user', content: promptText }], temperature: 0.35, max_tokens: isNightShift() ? 1024 : 2048 })
    });
    state.usage.lastLatencyMs = Date.now() - t0;
    if (providerKey === 'groq') state.usage.groqCalls += 1;
    if (providerKey === 'or') state.usage.orCalls += 1;
    if (providerKey === 'custom') state.usage.customCalls += 1;
    if (!resp.ok) { state.usage.lastErr = providerKey.toUpperCase() + ' HTTP ' + resp.status; saveState(); throw new Error(providerKey.toUpperCase() + ' HTTP ' + resp.status); }
    const data = await resp.json();
    const text = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
    const tokEst = (data.usage && data.usage.total_tokens) || Math.ceil((promptText.length + text.length) / 3.5);
    state.usage.tokensEst += tokEst; state.usage.lastErr = ''; saveState();
    return { text: String(text).trim(), modelUsed: providerKey.toUpperCase() + ' • ' + modelId, tokens: tokEst, urls: [] };
  }

  async function callAnyAi(promptText, opts) {
    opts = opts || {};
    const errs = [];
    if (state.settings.apiKey) { try { return await callGemini(promptText, opts); } catch (e) { errs.push(e.message); } }
    if (state.settings.groqKey) { try { return await callOpenAiCompat('https://api.groq.com/openai/v1/chat/completions', state.settings.groqKey, state.settings.groqModel || 'llama-3.3-70b-versatile', promptText, null, 'groq'); } catch (e) { errs.push(e.message); } }
    if (state.settings.orKey) { try { return await callOpenAiCompat('https://openrouter.ai/api/v1/chat/completions', state.settings.orKey, state.settings.orModel || 'meta-llama/llama-3.3-70b-instruct:free', promptText, { 'X-Title': 'CEODORA v3.0' }, 'or'); } catch (e) { errs.push(e.message); } }
    if (state.settings.customEnabled && state.settings.customUrl && state.settings.customModel) { try { return await callOpenAiCompat(state.settings.customUrl, state.settings.customKey, state.settings.customModel, promptText, null, 'custom'); } catch (e) { errs.push(e.message); } }
    if (!errs.length) throw new Error('NO_KEY');
    throw new Error(errs.join(' | '));
  }

  function getQuotaSnapshot() {
    ensureTodayUsage();
    const lim = state.settings.limits, u = state.usage;
    let lsBytes = 0;
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); lsBytes += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch (e) {}
    function mk(id, name, icon, desc, used, limit, unit, note, status, connected) {
      const safeUsed = Math.max(0, Number(used) || 0);
      const safe = Math.max(1, Number(limit) || 1);
      if (!connected) {
        return { id: id, name: name, icon: icon, desc: desc, used: 0, limit: safe, unit: unit, pctUsed: 0, pctRemain: null, note: note, status: status, connected: false };
      }
      const pctUsed = Math.min(100, Math.round((safeUsed / safe) * 100));
      return { id: id, name: name, icon: icon, desc: desc, used: safeUsed, limit: safe, unit: unit, pctUsed: pctUsed, pctRemain: Math.max(0, 100 - pctUsed), note: note, status: status, connected: true };
    }
    const hasGemini = !!state.settings.apiKey;
    const hasGroq = !!state.settings.groqKey;
    const hasOr = !!state.settings.orKey;
    const hasCustom = !!(state.settings.customEnabled && state.settings.customUrl && state.settings.customModel);
    const hasAny = hasGemini || hasGroq || hasOr || hasCustom;
    const hasAutoNews = Number(state.settings.autoNewsMin) > 0 && hasAny;
    return {
      lsBytes: lsBytes,
      items: [
        mk('gemini-rpd', 'Gemini API (RPD)', '✨', 'Số lượt gọi Google AI Studio', u.geminiCalls, lim.geminiRpd, 'lượt', hasGemini ? 'Ước tính cục bộ theo hạn mức bạn nhập' : 'Chưa nhập API Key', hasGemini ? 'Đã kết nối' : 'Chưa kết nối', hasGemini),
        mk('gemini-tok', 'Token AI / ngày', '🧠', 'Tổng token thực ghi nhận hôm nay', u.tokensEst, lim.geminiTokensDay, 'tok', hasAny ? (isNightShift() ? 'Ca đêm giảm token' : 'Cộng dồn từ usage trả về') : 'Chưa có API nào hoạt động', hasAny ? 'Đang theo dõi' : 'Chưa kết nối', hasAny),
        mk('grounding', 'Google Grounding', '🌐', 'Tra cứu web thời gian thực (qua Gemini)', u.groundingCalls, lim.groundingRpd, 'lượt', hasGemini ? (state.settings.grounding ? 'Đang BẬT' : 'Đang TẮT') : 'Cần kết nối Gemini API Key', hasGemini && state.settings.grounding ? 'Đang bật' : 'Chưa bật', hasGemini && !!state.settings.grounding),
        mk('groq', 'Groq Free API', '⚡', 'Dự phòng #1 siêu tốc (0đ)', u.groqCalls, lim.groqRpd, 'lượt', hasGroq ? (state.settings.groqModel || 'llama-3.3-70b-versatile') : 'Chưa nhập Groq Key', hasGroq ? 'Đã kết nối' : 'Chưa kết nối', hasGroq),
        mk('openrouter', 'OpenRouter (:free)', '🔀', 'Dự phòng #2 đa model miễn phí', u.orCalls, lim.orRpd, 'lượt', hasOr ? (state.settings.orModel || ':free') : 'Chưa nhập OpenRouter Key', hasOr ? 'Đã kết nối' : 'Chưa kết nối', hasOr),
        mk('custom', state.settings.customName || 'API Tùy chỉnh', '🔌', 'Dự phòng #3 (Ollama / Custom)', u.customCalls, lim.customRpd, 'lượt', hasCustom ? state.settings.customModel : 'Chưa bật / chưa nhập Endpoint', hasCustom ? 'Đang bật' : 'Chưa bật', hasCustom),
        mk('news-sync', 'Auto-News Feed', '📰', 'Lượt quét tin tức tự động', u.newsSyncCalls, lim.newsSyncRpd, 'lần', hasAutoNews ? (isNightShift() ? 'Ca đêm ×2 (' + (state.settings.autoNewsMin * 2) + 'p)' : 'Mỗi ' + state.settings.autoNewsMin + 'p') : 'Đang tắt hoặc chưa có API Key', hasAutoNews ? 'Tự động' : 'Đang tắt', hasAutoNews),
        mk('local-storage', 'Bộ nhớ Local', '💾', 'Dung lượng thực trên trình duyệt', Math.round(lsBytes / 1024), Math.round(MAX_STORAGE_BYTES / 1024), 'KB', state.dossiers.length + ' hồ sơ • ' + state.sessions.length + ' họp', 'Đo thực tế', true)
      ]
    };
  }

  // ===== TAB SWITCHING =====
  function switchTab(tab) {
    state.activeTab = tab; saveState();
    document.querySelectorAll('.nav-tab').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === tab); });
    document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'panel-' + tab); });
    if (tab === 'overview') renderOverview();
    if (tab === 'meeting') renderMeeting();
    if (tab === 'news') renderNews();
    if (tab === 'secretary') renderSecretary();
    if (tab === 'capital') renderCapital();
    if (tab === 'agents') renderAgents();
    if (tab === 'settings') renderSettings();
    setTimeout(function () { C.resizeAll(); }, 80);
  }

  // ===== 3D OFFICE INIT =====
  function initOffice() {
    const wrap = $('hq-3d-wrap');
    if (!wrap) return;
    if (O3 && window.THREE) {
      try {
        office = O3.createOffice3D(wrap, {
          getAgents: function () { return state.agents; },
          onStatus: function (msg) { if ($('hq-banner-text')) $('hq-banner-text').textContent = msg; },
          onRoomClick: function (room) {
            if (room.id === 'meeting') return summonMeetingFlow($('hq-mode-select') ? $('hq-mode-select').value : 'A');
            if (room.id === 'chairman') { openModal('modal-notifs'); return renderNotifs(); }
            switchTab(room.tab || 'overview');
          },
          onAgentClick: function (actor) { showAgentInspector(actor); }
        });
        if (office && isNightShift()) office.setNightMode(true);
        else if ($('hq-banner-text')) $('hq-banner-text').textContent = '☀️ Ca ngày — Toàn bộ 19/19 nhân viên đang làm việc • Kéo chuột xoay 360° & cuộn zoom.';
        return;
      } catch (e) {
        console.error('3D init error:', e);
      }
    }
    wrap.innerHTML = '<div class="empty-state" style="padding:80px 20px">Không thể khởi tạo WebGL 3D (Three.js chưa tải được hoặc trình duyệt tắt WebGL). Hãy kiểm tra kết nối mạng và nhấn F5.</div>';
  }

  function showAgentInspector(actor) {
    const box = $('hq-inspector'); if (!box) return;
    const meta = state.agents.find(function (a) { return a.id === actor.id; }) || actor;
    const roomName = actor.sleeping ? 'Khu nghỉ ca đêm (Đang ngủ)' : ((D.ROOM_DEFS.find(function (r) { return r.id === actor.room; }) || { name: 'Hành lang' }).name);
    box.classList.remove('hidden');
    box.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">' +
        '<div style="display:flex;align-items:center;gap:8px;min-width:0">' +
          '<span class="agent-code" style="background:' + actor.color + ';width:30px;height:30px;font-size:11px">' + escHtml(actor.id) + '</span>' +
          '<div style="min-width:0"><div style="font-weight:800;font-size:13px">' + escHtml(meta.shortName || actor.shortName) + '</div><div class="muted-xs">' + escHtml(meta.role || actor.role) + '</div></div>' +
        '</div>' +
        '<button type="button" class="btn btn-sm" style="min-height:24px;padding:0 7px" data-action="close-hq-inspector">✕</button>' +
      '</div>' +
      '<div class="muted-xs" style="margin-bottom:6px">📍 Vị trí: <strong>' + escHtml(roomName) + '</strong></div>' +
      '<div class="muted" style="font-size:11.5px;margin-bottom:8px">' + escHtml(meta.summary || '') + '</div>' +
      '<div class="btn-row"><button type="button" class="btn btn-primary btn-sm" data-action="invite-agent" data-id="' + escHtml(actor.id) + '">Mời họp (@' + escHtml(actor.id) + ')</button><button type="button" class="btn btn-sm" data-action="speak-agent-intro" data-id="' + escHtml(actor.id) + '">🔊 Nghe giọng</button></div>';
  }

  function summonMeetingFlow(mode) {
    mode = mode || 'A';
    getActiveSession().mode = mode; saveState();
    if (office) office.summonMeeting(mode);
    setTimeout(function () { switchTab('meeting'); }, 850);
  }

  // ===== REAL DOSSIER BUILDER (No invented scores!) =====
  function buildDossierFromText(ticker, title, bodyText, sourceLabel, extraUrls, chartSpec) {
    const tk = String(ticker || 'VNINDEX').toUpperCase();
    const links = buildOfficialLinks(tk, extraUrls);
    const charts = [];
    if (chartSpec && Array.isArray(chartSpec.labels) && Array.isArray(chartSpec.values)) {
      charts.push(chartSpec);
    }
    return {
      id: 'dos_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      ticker: tk,
      title: title,
      source: sourceLabel,
      ts: Date.now(),
      links: links,
      charts: charts,
      sections: [
        { h: 'Báo cáo phân tích tổng hợp (Thảo My • Hội đồng AI)', p: bodyText },
        { h: 'Nguồn dữ liệu & Kiểm chứng chính thống', p: 'Nguồn AI: ' + sourceLabel + '. Luôn kiểm chứng trực tiếp tại HOSE/HNX/UBCKNN/Vietstock/CafeF ở các liên kết phía dưới trước khi ra quyết định vốn.' }
      ]
    };
  }

  // ===== RENDERERS =====
  function renderOverview() {
    const snap = getQuotaSnapshot();
    const geminiPct = snap.items[0].pctRemain;
    const cap = state.capital;
    const night = isNightShift();
    const activeCount = night ? NIGHT_CREW.length : 19;

    $('overview-kpis').innerHTML = [
      { l: 'Tổng vốn kế hoạch', v: fmtCompactVnd(cap.deposit), s: 'Giải ngân dự kiến ' + cap.allocPct + '%', bg: '#eef2ff', col: '#4f46e5', ic: '💰' },
      { l: 'Ca trực hiện tại', v: activeCount + ' / 19', s: night ? '🌙 Ca đêm tiết kiệm API' : '☀️ Ca ngày đầy đủ', bg: night ? '#1e293b' : '#ecfdf5', col: night ? '#fbbf24' : '#059669', ic: night ? '🌙' : '☀️' },
      { l: 'Hồ sơ & Tin đã lưu', v: state.dossiers.length + ' / ' + state.news.length, s: 'Báo cáo thật từ API', bg: '#fef3c7', col: '#b45309', ic: '📁' },
      { l: 'Quota Gemini', v: geminiPct === null ? '—' : (geminiPct + '%'), s: geminiPct === null ? 'Chưa kết nối API Key' : (snap.items[0].used + '/' + snap.items[0].limit + ' lượt hôm nay'), bg: geminiPct === null ? 'var(--surface-3)' : (geminiPct > 30 ? '#ecfdf5' : '#fff1f2'), col: geminiPct === null ? '#64748b' : (geminiPct > 30 ? '#059669' : '#e11d48'), ic: '⚡' }
    ].map(function (k) {
      return '<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">' + k.l + '</span><span class="kpi-icon" style="background:' + k.bg + ';color:' + k.col + '">' + k.ic + '</span></div><div class="kpi-value tabular">' + escHtml(k.v) + '</div><div class="kpi-sub">' + escHtml(k.s) + '</div></div>';
    }).join('');

    $('overview-watchlist').innerHTML = state.watchlist.map(function (sym) {
      return '<button type="button" class="chip" data-action="ask-ticker" data-sym="' + escHtml(sym) + '"><strong>' + escHtml(sym) + '</strong> <span class="muted-xs">Họp nhanh →</span></button>';
    }).join('');

    const invested = cap.deposit * (cap.allocPct / 100);
    C.renderAllocChart('chart-ov-alloc', invested, Math.max(0, cap.deposit - invested), 'Tổng vốn');

    const prev = state.news.slice(0, 3);
    $('overview-news-preview').innerHTML = prev.length
      ? '<div class="feed-list">' + prev.map(function (n) {
          return '<button type="button" class="feed-row" data-action="open-news-item" data-id="' + escHtml(n.id) + '">' +
            '<div class="feed-row-meta"><span class="badge ' + (n.impact === 'high' ? 'b-danger' : 'b-sky') + '">' + escHtml(n.ticker) + '</span><span>' + escHtml(fmtTime(n.ts)) + '</span></div>' +
            '<div class="feed-row-title">' + escHtml(n.title) + '</div></button>';
        }).join('') + '</div>'
      : '<div class="empty-state">Chưa có tin thật nào.<br>' + (hasAnyAiKey() ? '<button type="button" class="btn btn-primary btn-sm" style="margin-top:8px" data-action="fetch-live-news">🌐 Quét tin Google ngay</button>' : '<button type="button" class="btn btn-primary btn-sm" style="margin-top:8px" data-action="switch-tab" data-tab="settings">⚙️ Kết nối API Key miễn phí</button>') + '</div>';
  }

  function getActiveSession() {
    let s = state.sessions.find(function (x) { return x.id === state.activeSessionId; });
    if (!s) { s = state.sessions[0]; state.activeSessionId = s.id; }
    return s;
  }

  function renderMeeting() {
    const ses = getActiveSession(), night = isNightShift();
    const baseIds = D.MODE_AGENTS[ses.mode || 'A'] || D.MODE_AGENTS.A;
    const activeIds = night ? baseIds.filter(function (id) { return NIGHT_CREW.indexOf(id) >= 0; }) : baseIds;
    $('mtg-mode-badge').textContent = night ? ('🌙 Ca đêm • ' + activeIds.length + ' trực (tiết kiệm API)') : ('☀️ Chế độ ' + (ses.mode || 'A') + ' • ' + activeIds.length + ' vai trò');
    $('mtg-mode-chips').innerHTML = ['A', 'B', 'C'].map(function (m) {
      return '<button type="button" class="chip' + (m === ses.mode ? ' active' : '') + '" data-action="set-mtg-mode" data-mode="' + m + '">Chế độ ' + m + ' (' + D.MODE_META[m].count + ')</button>';
    }).join('');
    $('btn-tts-toggle').textContent = '🔊 Loa AI: ' + (state.settings.ttsEnabled ? 'BẬT' : 'TẮT');
    $('session-list').innerHTML = state.sessions.map(function (s) {
      return '<div class="session-item' + (s.id === ses.id ? ' active' : '') + '" data-action="pick-session" data-id="' + escHtml(s.id) + '"><span class="session-title">' + escHtml(s.title) + '</span><span class="muted-xs">' + escHtml(s.mode) + '</span></div>';
    }).join('');
    $('mention-chips').innerHTML = ['01', '02', '03', '04', '05', '07', '09', '12'].map(function (id) {
      const a = state.agents.find(function (x) { return x.id === id; });
      return a ? '<button type="button" class="chip" style="padding:3px 9px;font-size:11px" data-action="insert-mention" data-id="' + id + '">@' + id + ' ' + escHtml(a.shortName) + '</button>' : '';
    }).join('');

    const box = $('chat-box');
    box.innerHTML = ses.messages.map(function (m) {
      if (m.role === 'user') return '<div class="msg-user">' + escHtml(m.text) + '</div>';
      const col = D.AGENT_COLORS[m.agentId] || '#4f46e5';
      const chartSlot = m.chart ? '<div class="msg-chart-wrap"><div class="muted-xs" style="margin-bottom:4px;font-weight:700">' + escHtml(m.chart.title || 'Biểu đồ') + '</div><div class="chart-box-sm" id="msg-chart-' + escHtml(m.id) + '"></div></div>' : '';
      const linksSlot = (m.links && m.links.length) ? renderSourceLinksHtml(m.links) : '';
      const dlSlot = m.dossierId ? '<div class="btn-row" style="margin-top:8px"><button type="button" class="btn btn-primary btn-sm" data-action="download-dossier-html" data-id="' + escHtml(m.dossierId) + '">⬇️ Tải File Báo Cáo (.html)</button><button type="button" class="btn btn-sm" data-action="open-dossier-id" data-id="' + escHtml(m.dossierId) + '">📁 Mở Hồ sơ</button></div>' : '';
      return '<div class="msg-ai"><div class="msg-head"><span class="agent-dot-avatar" style="background:' + col + '">' + escHtml(m.agentId || 'AI') + '</span><strong>' + escHtml(m.agentName || 'Hội đồng CEODORA') + '</strong><span class="muted-xs">' + escHtml(fmtTime(m.ts)) + '</span>' + (m.modelTag ? '<span class="badge b-muted" style="margin-left:auto">' + escHtml(m.modelTag) + '</span>' : '') + '</div><div class="msg-body">' + escHtml(m.text) + '</div>' + chartSlot + linksSlot + dlSlot + '</div>';
    }).join('');
    ses.messages.forEach(function (m) { if (m.chart) setTimeout(function () { C.renderMeetingReportChart('msg-chart-' + m.id, m.chart); }, 40); });
    box.scrollTop = box.scrollHeight;
  }

  async function sendChatMessage() {
    const inp = $('chat-input'), q = String(inp ? inp.value : '').trim();
    if (!q) return;
    if (!hasAnyAiKey()) {
      toast('Chưa kết nối API AI nào — vui lòng vào Cài đặt để thêm Gemini / Groq / OpenRouter miễn phí hoặc API tùy chỉnh.', 'warn');
      switchTab('settings');
      return;
    }
    inp.value = '';
    const ses = getActiveSession();
    if (ses.messages.length <= 1) ses.title = q.slice(0, 32);
    ses.messages.push({ id: 'u_' + Date.now(), role: 'user', text: q, ts: Date.now() });
    ses.updatedAt = Date.now(); renderMeeting();

    const box = $('chat-box');
    const think = document.createElement('div'); think.className = 'chat-thinking';
    think.innerHTML = '<span class="thinking-dots"><i></i><i></i><i></i></span><span>' + (isNightShift() ? 'Tổ trực ca đêm (5/19 — tiết kiệm API) đang phân tích...' : 'Hội đồng đang suy nghĩ &amp; lập báo cáo kèm nguồn chính thống...') + '</span>';
    box.appendChild(think); box.scrollTop = box.scrollHeight;
    if (office) office.setMeetingThinking(true, 'Đang phân tích...');

    try {
      const baseIds = D.MODE_AGENTS[ses.mode] || D.MODE_AGENTS.A;
      const ids = isNightShift() ? baseIds.filter(function (id) { return NIGHT_CREW.indexOf(id) >= 0; }) : baseIds;
      const names = ids.map(function (id) { const a = state.agents.find(function (x) { return x.id === id; }); return a ? (a.id + ' ' + a.name) : id; }).join(', ');
      const prompt = 'Bạn là Hội đồng AI phân tích chứng khoán Việt Nam CEODORA gồm: ' + names + '.\nTrả lời ngắn gọn, chính xác, trung thực (nếu thiếu giá/số liệu trực tiếp bắt buộc ghi [THIẾU DỮ LIỆU], tuyệt đối không bịa số) cho câu hỏi:\n"' + q + '"\nNếu có số liệu so sánh thật hoặc thang điểm rõ ràng, kết thúc bằng 1 dòng: CHART_JSON: {"type":"bar","title":"...","labels":["..."],"values":[...]}';
      const gr = await callAnyAi(prompt, { grounding: state.settings.grounding });
      let txt = gr.text, chart = null;
      const m = txt.match(/CHART_JSON:\s*(\{[\s\S]*?\})/);
      if (m) { try { chart = JSON.parse(m[1]); txt = txt.replace(m[0], '').trim(); } catch (e) {} }
      const symMatch = D.INTERNAL_STOCKS_RAW.find(function (s) { return q.toUpperCase().indexOf(s[0]) >= 0; });
      const tk = symMatch ? symMatch[0] : 'VNINDEX';
      const dos = buildDossierFromText(tk, 'Báo cáo Phòng Họp: ' + q.slice(0, 56), txt, gr.modelUsed, gr.urls, chart);
      state.dossiers.unshift(dos); state.activeDossierId = dos.id;
      msgChartCounter += 1;
      ses.messages.push({ id: 'a_' + Date.now() + '_' + msgChartCounter, role: 'ai', agentId: '12', agentName: 'Hội đồng CEODORA (' + ids.length + ' nhân viên)', text: txt, chart: chart, links: dos.links, dossierId: dos.id, modelTag: gr.modelUsed, ts: Date.now() });
      ses.updatedAt = Date.now(); saveState(); updateBadges(); renderMeeting(); speakText(txt, '12');
    } catch (e) {
      toast('Lỗi gọi AI: ' + e.message, 'danger');
      renderMeeting();
    } finally {
      if (office) office.setMeetingThinking(false);
    }
  }

  // ===== NEWS TAB (Real API Only!) =====
  function renderNews() {
    $('news-cat-chips').innerHTML = D.NEWS_CATS.map(function (c) {
      return '<button type="button" class="chip' + (c.id === activeNewsCat ? ' active' : '') + '" data-action="set-news-cat" data-cat="' + c.id + '">' + escHtml(c.label) + '</button>';
    }).join('');
    if ($('sel-auto-news')) $('sel-auto-news').value = String(state.settings.autoNewsMin || 0);
    const list = state.news.filter(function (n) { return activeNewsCat === 'all' || n.category === activeNewsCat; });
    $('news-feed-list').innerHTML = list.length
      ? list.map(function (n) {
          return '<div class="feed-row" style="cursor:default">' +
            '<div class="feed-row-meta"><span class="badge ' + (n.impact === 'high' ? 'b-danger' : 'b-sky') + '">' + escHtml(n.ticker) + (n.impact === 'high' ? ' • KHẨN' : '') + '</span><span>' + escHtml(n.source) + '</span><span>•</span><span>' + escHtml(fmtTime(n.ts)) + '</span></div>' +
            '<div class="feed-row-title">' + escHtml(n.title) + '</div>' +
            '<div class="muted" style="margin-bottom:6px">' + escHtml(n.summary) + '</div>' +
            renderSourceLinksHtml((n.links || buildOfficialLinks(n.ticker)).slice(0, 4)) +
            '<div class="btn-row" style="margin-top:8px">' +
              '<button type="button" class="btn btn-primary btn-sm" data-action="open-news-item" data-id="' + escHtml(n.id) + '">📁 Mở Hồ sơ</button>' +
              (n.dossierId ? '<button type="button" class="btn btn-sm" data-action="download-dossier-html" data-id="' + escHtml(n.dossierId) + '">⬇️ Tải File (.html)</button>' : '') +
            '</div></div>';
        }).join('')
      : '<div class="empty-state">Chưa có tin tức nào.<br>' + (hasAnyAiKey() ? '<button type="button" class="btn btn-primary btn-sm" style="margin-top:8px" data-action="fetch-live-news">🌐 Quét tin mới từ Google</button>' : 'Hãy vào <strong>Cài đặt &amp; API</strong> thêm API Key miễn phí (Gemini / Groq / OpenRouter) để quét tin thật từ Google.') + '</div>';
  }

  async function fetchLiveGoogleNews() {
    if (!hasAnyAiKey()) {
      toast('Chưa kết nối API Key nào — hãy cấu hình trong Cài đặt trước khi quét tin Google.', 'warn');
      return switchTab('settings');
    }
    const btn = $('btn-fetch-news'); if (btn) { btn.disabled = true; btn.textContent = 'Đang quét...'; }
    try {
      const watch = state.watchlist.slice(0, 6).join(', ');
      const prompt = 'Tìm 1 tin tức chứng khoán Việt Nam mới và chính xác nhất về các mã: ' + watch + '. Trả về đúng JSON: {"ticker":"...","category":"market","impact":"high","title":"...","summary":"...","source":"..."}';
      const gr = await callAnyAi(prompt, { grounding: true, isNewsSync: true });
      const m = gr.text.match(/\{[\s\S]*\}/);
      if (!m) throw new Error('Phản hồi không phải JSON hợp lệ');
      const item = JSON.parse(m[0]);
      const links = buildOfficialLinks(item.ticker, gr.urls || []);
      const dos = buildDossierFromText(item.ticker, item.title, item.summary, item.source || gr.modelUsed, gr.urls || [], null);
      const newsRec = { id: 'nw_' + Date.now(), ticker: item.ticker, category: item.category || 'market', impact: item.impact || 'high', source: item.source || gr.modelUsed, title: item.title, summary: item.summary, links: links, dossierId: dos.id, read: false, ts: Date.now() };
      state.news.unshift(newsRec); state.dossiers.unshift(dos); state.activeDossierId = dos.id;
      saveState(); updateBadges();
      if (state.activeTab !== 'overview') switchTab('overview');
      if (office) office.triggerNewsAlert(newsRec, function () { pushChairmanNotif('Tin mới: ' + item.ticker, item.title, item.ticker, dos.id); renderOverview(); });
      else pushChairmanNotif('Tin mới: ' + item.ticker, item.title, item.ticker, dos.id);
    } catch (e) { toast('Quét Google thất bại: ' + e.message, 'danger'); }
    finally { if (btn) { btn.disabled = false; btn.textContent = '🌐 Quét tin mới từ Google'; } }
  }

  // ===== SECRETARY TAB =====
  function renderSecretary() {
    $('dossier-list').innerHTML = state.dossiers.length
      ? state.dossiers.map(function (d) {
          return '<div class="session-item' + (d.id === state.activeDossierId ? ' active' : '') + '" data-action="pick-dossier" data-id="' + escHtml(d.id) + '"><span class="badge b-gold">' + escHtml(d.ticker) + '</span><span class="session-title">' + escHtml(d.title) + '</span></div>';
        }).join('')
      : '<div class="empty-state">Chưa có hồ sơ thật nào.</div>';
    const cur = state.dossiers.find(function (d) { return d.id === state.activeDossierId; }) || state.dossiers[0];
    const det = $('dossier-detail');
    if (!cur) { det.innerHTML = '<div class="empty-state">Thảo My đang trực tuyến. Hãy nhập chỉ đạo phía trên (cần kết nối API Key trong Cài đặt) hoặc đặt câu hỏi trong Phòng Họp.</div>'; return; }
    const charts = Array.isArray(cur.charts) ? cur.charts : [];
    const links = Array.isArray(cur.links) && cur.links.length ? cur.links : buildOfficialLinks(cur.ticker);
    det.innerHTML =
      '<div class="section-head"><div><span class="badge b-gold">' + escHtml(cur.ticker) + '</span> <span class="muted-xs">' + escHtml(fmtTime(cur.ts)) + ' • ' + escHtml(cur.source) + '</span><h3 style="margin:6px 0 0;font-size:16px">' + escHtml(cur.title) + '</h3></div>' +
      '<div class="btn-row"><button type="button" class="btn btn-primary btn-sm" data-action="download-dossier-html" data-id="' + escHtml(cur.id) + '">⬇️ Tải File Báo Cáo (.html)</button><button type="button" class="btn btn-sm" data-action="download-dossier-json" data-id="' + escHtml(cur.id) + '">JSON</button><button type="button" class="btn btn-sm" data-action="speak-dossier" data-id="' + escHtml(cur.id) + '">🔊 Nghe</button></div></div>' +
      charts.map(function (ch, idx) { return '<div class="msg-chart-wrap" style="margin-bottom:10px"><div class="muted-xs" style="margin-bottom:4px;font-weight:700">' + escHtml(ch.title) + '</div><div class="chart-box-sm" id="chart-dos-' + idx + '"></div></div>'; }).join('') +
      cur.sections.map(function (s) { return '<div class="report-section"><h4>' + escHtml(s.h) + '</h4><p style="white-space:pre-line">' + escHtml(s.p) + '</p></div>'; }).join('') +
      '<div class="card-flat" style="margin-top:10px"><div class="field-label" style="margin-bottom:4px">🔗 Nguồn Chính thống &amp; Tra cứu Trực tiếp:</div>' + renderSourceLinksHtml(links) + '</div>';
    charts.forEach(function (ch, idx) { setTimeout(function () { C.renderMeetingReportChart('chart-dos-' + idx, ch); }, 40 + idx * 30); });
  }

  async function createRealDossier(query) {
    if (!hasAnyAiKey()) {
      toast('Cần kết nối ít nhất 1 API Key trong Cài đặt để Thảo My lập báo cáo thật.', 'warn');
      return switchTab('settings');
    }
    const btn = $('btn-create-dossier'); if (btn) { btn.disabled = true; btn.textContent = 'Đang lập hồ sơ...'; }
    try {
      const sym = (query.toUpperCase().match(/\b[A-Z0-9]{3}\b/) || ['VNINDEX'])[0];
      const prompt = 'Bạn là Thảo My (Thư ký Điều hành). Hãy lập báo cáo ngắn gọn, trung thực 8 mục về yêu cầu: "' + query + '". Nếu thiếu dữ liệu giá trực tiếp phải ghi [THIẾU DỮ LIỆU], không tự bịa số liệu.';
      const gr = await callAnyAi(prompt, { grounding: state.settings.grounding });
      const dos = buildDossierFromText(sym, 'Hồ sơ: ' + query, gr.text, gr.modelUsed, gr.urls || [], null);
      state.dossiers.unshift(dos); state.activeDossierId = dos.id; saveState(); updateBadges(); renderSecretary();
      toast('Thảo My đã hoàn tất Hồ sơ ' + sym + '!', 'ok');
    } catch (e) { toast('Lỗi lập hồ sơ: ' + e.message, 'danger'); }
    finally { if (btn) { btn.disabled = false; btn.textContent = 'Lập Hồ sơ 8 phần'; } }
  }

  // ===== CAPITAL CALCULATOR (Pure deterministic math) =====
  function renderCapital() {
    const cap = state.capital;
    $('cap-ticker').value = cap.ticker; $('cap-deposit').value = cap.deposit; $('cap-price').value = cap.refPrice;
    $('cap-alloc').value = cap.allocPct; $('cap-sl').value = cap.slPct; $('cap-tp').value = cap.tpPct;
    const feeRate = 0.0015, taxSell = 0.001;
    const lots = Math.floor((cap.deposit * (cap.allocPct / 100)) / Math.max(100, cap.refPrice * 100));
    const shares = lots * 100, invested = shares * cap.refPrice, buyFee = invested * feeRate;
    const cashLeft = Math.max(0, cap.deposit - invested - buyFee);
    const pBe = shares > 0 ? Math.ceil((invested + buyFee) / (shares * (1 - feeRate - taxSell))) : 0;
    $('cap-kpis').innerHTML = [
      { l: 'Khối lượng lô chẵn', v: shares.toLocaleString('vi-VN') + ' cp', s: lots + ' lô × 100 cp', ic: '📦', bg: '#eef2ff', col: '#4f46e5' },
      { l: 'Tiền mặt còn lại', v: fmtCompactVnd(cashLeft), s: Math.round((cashLeft / Math.max(1, cap.deposit)) * 100) + '% đệm phòng vệ', ic: '🛡️', bg: '#ecfdf5', col: '#059669' },
      { l: 'Điểm hòa vốn P_BE', v: fmtMoney(pBe), s: 'Gồm phí 0,15% & thuế 0,1%', ic: '⚖️', bg: '#fef3c7', col: '#b45309' },
      { l: 'Rủi ro tối đa (SL)', v: '-' + fmtCompactVnd(invested * (cap.slPct / 100)), s: 'Tỷ lệ R:R = 1 : ' + (cap.tpPct / Math.max(0.5, cap.slPct)).toFixed(2), ic: '🚨', bg: '#fff1f2', col: '#e11d48' }
    ].map(function (k) { return '<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">' + k.l + '</span><span class="kpi-icon" style="background:' + k.bg + ';color:' + k.col + '">' + k.ic + '</span></div><div class="kpi-value tabular">' + escHtml(k.v) + '</div><div class="kpi-sub">' + escHtml(k.s) + '</div></div>'; }).join('');
    C.renderScenarioChart('chart-cap-scenarios', [
      { name: 'Bear (Cắt lỗ)', nav: cashLeft + invested * (1 - cap.slPct / 100) * (1 - feeRate - taxSell) },
      { name: 'Base (Kỳ vọng)', nav: cashLeft + invested * (1 + (cap.tpPct * 0.45) / 100) * (1 - feeRate - taxSell) },
      { name: 'Bull (Chốt lời)', nav: cashLeft + invested * (1 + cap.tpPct / 100) * (1 - feeRate - taxSell) }
    ], cap.deposit);
    C.renderStressChart('chart-cap-stress', [
      { label: 'Giảm -10%', loss: -invested * 0.10 }, { label: 'Giảm -20%', loss: -invested * 0.20 }, { label: 'Giảm -30%', loss: -invested * 0.30 }
    ]);
  }

  // ===== AGENTS TAB =====
  function renderAgents() {
    $('agent-tier-chips').innerHTML = [{ id: 'all', label: 'Tất cả (19)' }, { id: 'core', label: 'Tầng Lõi (7)' }, { id: 'essential', label: 'Nhóm 1 (4)' }, { id: 'fund', label: 'Nhóm 2 (5)' }, { id: 'ops', label: 'Nhóm 3 (3)' }].map(function (t) { return '<button type="button" class="chip' + (t.id === activeAgentTier ? ' active' : '') + '" data-action="set-agent-tier" data-tier="' + t.id + '">' + escHtml(t.label) + '</button>'; }).join('');
    const q = String(($('agent-search') && $('agent-search').value) || '').trim().toLowerCase();
    const list = state.agents.filter(function (a) { return (activeAgentTier === 'all' || a.tier === activeAgentTier) && (!q || (a.name + ' ' + a.summary + ' ' + a.badge + ' ' + a.id).toLowerCase().indexOf(q) >= 0); });
    $('agents-grid').innerHTML = list.map(function (a) {
      const col = D.AGENT_COLORS[a.id] || '#4f46e5';
      const nightTag = NIGHT_CREW.indexOf(a.id) >= 0 ? '<span class="badge b-ok">Trực đêm</span>' : '<span class="badge b-muted">Nghỉ đêm</span>';
      return '<div class="agent-card"><div style="display:flex;align-items:center;gap:10px"><span class="agent-code" style="background:' + col + '">' + escHtml(a.id) + '</span><div style="min-width:0;flex:1"><div style="font-weight:800;font-size:13.5px">' + escHtml(a.shortName) + '</div><div class="muted-xs">' + escHtml(a.role) + '</div></div>' + nightTag + '</div><div class="muted" style="font-size:12px;flex:1">' + escHtml(a.summary) + '</div><div class="btn-row"><button type="button" class="btn btn-sm" data-action="edit-sop" data-id="' + a.id + '">Chỉnh SOP</button><button type="button" class="btn btn-sm" data-action="speak-agent-intro" data-id="' + a.id + '">🔊 Giọng</button><button type="button" class="btn btn-primary btn-sm" style="margin-left:auto" data-action="invite-agent" data-id="' + a.id + '">Gọi họp</button></div></div>';
    }).join('');
  }

  // ===== SETTINGS TAB =====
  function renderSettings() {
    $('set-api-key').value = state.settings.apiKey || ''; $('set-model').value = state.settings.model || 'gemini-4-hydrogen';
    $('set-key-badge').textContent = state.settings.apiKey ? 'Đã kết nối' : 'Chưa kết nối'; $('set-key-badge').className = 'badge ' + (state.settings.apiKey ? 'b-ok' : 'b-warn');
    $('btn-grounding-toggle').textContent = 'Grounding: ' + (state.settings.grounding ? 'BẬT' : 'TẮT'); $('btn-grounding-toggle').classList.toggle('btn-ok', !!state.settings.grounding);
    if ($('set-groq-key')) $('set-groq-key').value = state.settings.groqKey || '';
    if ($('set-groq-model')) $('set-groq-model').value = state.settings.groqModel || 'llama-3.3-70b-versatile';
    if ($('set-groq-badge')) { $('set-groq-badge').textContent = state.settings.groqKey ? 'Sẵn sàng' : 'Chưa nhập'; $('set-groq-badge').className = 'badge ' + (state.settings.groqKey ? 'b-ok' : 'b-muted'); }
    if ($('set-or-key')) $('set-or-key').value = state.settings.orKey || '';
    if ($('set-or-model')) $('set-or-model').value = state.settings.orModel || 'meta-llama/llama-3.3-70b-instruct:free';
    if ($('set-or-badge')) { $('set-or-badge').textContent = state.settings.orKey ? 'Sẵn sàng' : 'Chưa nhập'; $('set-or-badge').className = 'badge ' + (state.settings.orKey ? 'b-ok' : 'b-muted'); }
    if ($('set-custom-name')) $('set-custom-name').value = state.settings.customName || '';
    if ($('set-custom-model')) $('set-custom-model').value = state.settings.customModel || '';
    if ($('set-custom-url')) $('set-custom-url').value = state.settings.customUrl || '';
    if ($('set-custom-key')) $('set-custom-key').value = state.settings.customKey || '';
    if ($('set-custom-badge')) { $('set-custom-badge').textContent = state.settings.customEnabled ? 'Đang bật' : 'Chưa bật'; $('set-custom-badge').className = 'badge ' + (state.settings.customEnabled ? 'b-ok' : 'b-muted'); }
    if ($('btn-custom-toggle')) $('btn-custom-toggle').textContent = 'Bật: ' + (state.settings.customEnabled ? 'BẬT' : 'TẮT');
    $('model-preset-chips').innerHTML = D.MODELS_PRESET.map(function (m) { return '<button type="button" class="chip' + (state.settings.model === m.id ? ' active' : '') + '" data-action="pick-model" data-model="' + escHtml(m.id) + '">' + escHtml(m.label) + '</button>'; }).join('');
    const lim = state.settings.limits;
    $('lim-gemini-rpd').value = lim.geminiRpd; $('lim-gemini-tok').value = lim.geminiTokensDay; $('lim-grounding-rpd').value = lim.groundingRpd;
    if ($('lim-groq-rpd')) $('lim-groq-rpd').value = lim.groqRpd; if ($('lim-or-rpd')) $('lim-or-rpd').value = lim.orRpd; if ($('lim-custom-rpd')) $('lim-custom-rpd').value = lim.customRpd; $('lim-news-rpd').value = lim.newsSyncRpd;
    $('quota-preset-chips').innerHTML = Object.keys(D.API_LIMIT_PRESETS).map(function (k) { return '<button type="button" class="chip" data-action="apply-limit-preset" data-preset="' + k + '">' + escHtml(D.API_LIMIT_PRESETS[k].label) + '</button>'; }).join('');

    const snap = getQuotaSnapshot(), r = 28, circ = 2 * Math.PI * r;
    const notifPerm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    const notifLabel = notifPerm === 'granted' ? 'Đã cấp quyền' : (notifPerm === 'denied' ? 'Bị chặn' : (notifPerm === 'default' ? 'Chưa bật' : 'Không hỗ trợ'));
    const notifBadge = notifPerm === 'granted' ? 'b-ok' : (notifPerm === 'denied' ? 'b-danger' : 'b-warn');
    const speechOk = !!((window.SpeechRecognition || window.webkitSpeechRecognition) && ('speechSynthesis' in window));

    $('api-quota-cards').innerHTML = snap.items.map(function (it) {
      if (!it.connected) {
        return '<div class="api-card" style="opacity:.86"><div class="api-card-head"><div class="api-card-info"><span class="api-icon" style="background:var(--surface-3)">' + it.icon + '</span><div><h4 class="api-name">' + escHtml(it.name) + '</h4><p class="api-desc">' + escHtml(it.desc) + '</p></div></div><span class="badge b-muted">' + escHtml(it.status) + '</span></div>' +
          '<div class="quota-body"><div class="quota-ring"><svg viewBox="0 0 68 68"><circle cx="34" cy="34" r="' + r + '" fill="none" stroke="var(--border-strong)" stroke-width="5.5" stroke-dasharray="5 5"/></svg><div class="quota-ring-label"><span class="quota-ring-pct" style="color:var(--text-3)">—</span><span class="quota-ring-sub">Chưa đo</span></div></div>' +
          '<div class="quota-stats"><div class="quota-row"><span>Trạng thái</span><strong class="muted">Chưa kích hoạt</strong></div><div class="meter-track"><div class="meter-fill" style="width:0%;background:var(--border-strong)"></div></div><div class="muted-xs">' + escHtml(it.note) + '</div></div></div></div>';
      }
      const col = it.pctRemain > 30 ? '#10b981' : (it.pctRemain > 10 ? '#f59e0b' : '#e11d48');
      const offset = circ * (1 - it.pctRemain / 100);
      return '<div class="api-card"><div class="api-card-head"><div class="api-card-info"><span class="api-icon" style="background:var(--surface-2)">' + it.icon + '</span><div><h4 class="api-name">' + escHtml(it.name) + '</h4><p class="api-desc">' + escHtml(it.desc) + '</p></div></div><span class="badge ' + (it.pctRemain > 30 ? 'b-ok' : (it.pctRemain > 10 ? 'b-warn' : 'b-danger')) + '">' + escHtml(it.status) + '</span></div>' +
        '<div class="quota-body"><div class="quota-ring"><svg viewBox="0 0 68 68"><circle cx="34" cy="34" r="' + r + '" fill="none" stroke="var(--surface-3)" stroke-width="6.5"/><circle cx="34" cy="34" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/></svg><div class="quota-ring-label"><span class="quota-ring-pct tabular">' + it.pctRemain + '%</span><span class="quota-ring-sub">Còn lại</span></div></div>' +
        '<div class="quota-stats"><div class="quota-row"><span>Đã dùng</span><strong class="tabular">' + it.used.toLocaleString('vi-VN') + ' / ' + it.limit.toLocaleString('vi-VN') + ' ' + it.unit + ' (' + it.pctUsed + '%)</strong></div><div class="meter-track"><div class="meter-fill" style="width:' + it.pctUsed + '%;background:' + (it.pctUsed > 90 ? '#e11d48' : (it.pctUsed > 70 ? '#f59e0b' : '#4f46e5')) + '"></div></div><div class="muted-xs">' + escHtml(it.note) + '</div></div></div></div>';
    }).join('') +
      '<div class="api-card"><div class="api-card-head"><div class="api-card-info"><span class="api-icon" style="background:var(--gold-soft)">🔔</span><div><h4 class="api-name">Thông báo Điện thoại</h4><p class="api-desc">Báo khi Thư Ký trình hồ sơ mới</p></div></div><span class="badge ' + notifBadge + '">' + notifLabel + '</span></div><div class="btn-row"><button type="button" class="btn btn-gold btn-sm" data-action="test-phone-notif">🔔 Bật &amp; Thử thông báo</button><button type="button" class="btn btn-sm" data-action="toggle-chime">' + (state.settings.chimeEnabled ? '🔊 Âm báo: BẬT' : '🔇 Âm báo: TẮT') + '</button></div></div>' +
      '<div class="api-card"><div class="api-card-head"><div class="api-card-info"><span class="api-icon" style="background:var(--accent-soft)">🎤</span><div><h4 class="api-name">Micro &amp; Giọng nói</h4><p class="api-desc">Web Speech API Tiếng Việt</p></div></div><span class="badge ' + (speechOk ? 'b-ok' : 'b-warn') + '">' + (speechOk ? 'Sẵn sàng' : 'Hạn chế') + '</span></div><div class="btn-row"><button type="button" class="btn btn-sm" data-action="speak-agent-intro" data-id="07">🔊 Nghe thử Thảo My</button></div></div>';

    $('storage-summary').textContent = 'Đang dùng ' + Math.round(snap.lsBytes / 1024) + ' KB / ~5.120 KB • ' + state.sessions.length + ' cuộc họp • ' + state.news.length + ' tin • ' + state.dossiers.length + ' hồ sơ.';
    setTimeout(function () { C.renderQuotaOverviewChart('chart-quota-overview', snap.items); }, 50);
  }

  async function testProvider(kind) {
    const resMap = { gemini: 'api-test-result', groq: 'groq-test-result', or: 'or-test-result', custom: 'custom-test-result' };
    const box = $(resMap[kind]); box.classList.remove('hidden'); box.textContent = 'Đang kiểm tra kết nối...';
    try {
      let r;
      if (kind === 'gemini') { state.settings.apiKey = String($('set-api-key').value || '').trim(); state.settings.model = String($('set-model').value || 'gemini-4-hydrogen').trim(); saveState(); r = await callGemini('Trả lời 1 từ: OK', { grounding: false, maxTokens: 32 }); }
      else if (kind === 'groq') { state.settings.groqKey = String($('set-groq-key').value || '').trim(); state.settings.groqModel = String($('set-groq-model').value || 'llama-3.3-70b-versatile').trim(); saveState(); r = await callOpenAiCompat('https://api.groq.com/openai/v1/chat/completions', state.settings.groqKey, state.settings.groqModel, 'Trả lời 1 từ: OK', null, 'groq'); }
      else if (kind === 'or') { state.settings.orKey = String($('set-or-key').value || '').trim(); state.settings.orModel = String($('set-or-model').value || 'meta-llama/llama-3.3-70b-instruct:free').trim(); saveState(); r = await callOpenAiCompat('https://openrouter.ai/api/v1/chat/completions', state.settings.orKey, state.settings.orModel, 'Trả lời 1 từ: OK', { 'X-Title': 'CEODORA v3.0' }, 'or'); }
      else { state.settings.customName = String($('set-custom-name').value || 'API Tùy chỉnh').trim(); state.settings.customUrl = String($('set-custom-url').value || '').trim(); state.settings.customKey = String($('set-custom-key').value || '').trim(); state.settings.customModel = String($('set-custom-model').value || '').trim(); state.settings.customEnabled = true; saveState(); r = await callOpenAiCompat(state.settings.customUrl, state.settings.customKey, state.settings.customModel, 'Trả lời 1 từ: OK', null, 'custom'); }
      box.innerHTML = '<span class="text-ok"><strong>✓ Thành công!</strong></span> ' + escHtml(r.modelUsed) + ' → "' + escHtml(r.text.slice(0, 40)) + '" (' + r.tokens + ' token)';
      renderSettings();
    } catch (e) { box.innerHTML = '<span class="text-danger"><strong>✗ Thất bại:</strong> ' + escHtml(e.message) + '</span>'; }
  }

  function setupAutoNewsTimer() {
    if (autoNewsTimer) { clearInterval(autoNewsTimer); autoNewsTimer = null; }
    if (autoNewsTick) { clearInterval(autoNewsTick); autoNewsTick = null; }
    const baseMins = Number(state.settings.autoNewsMin) || 0, st = $('auto-news-status');
    if (!baseMins) { if (st) st.textContent = 'Auto-News đang tắt.'; return; }
    const effMins = isNightShift() ? baseMins * 2 : baseMins;
    autoNewsNextAt = Date.now() + effMins * 60000;
    autoNewsTimer = setInterval(function () { autoNewsNextAt = Date.now() + effMins * 60000; if (hasAnyAiKey()) fetchLiveGoogleNews(); }, effMins * 60000);
    autoNewsTick = setInterval(function () {
      if (!st) return;
      const rem = Math.max(0, Math.ceil((autoNewsNextAt - Date.now()) / 1000));
      st.textContent = 'Auto-News BẬT (' + (isNightShift() ? 'Ca đêm ×2 = ' : '') + effMins + 'p) • Quét tiếp sau: ' + Math.floor(rem / 60) + 'p ' + (rem % 60) + 's';
    }, 1000);
  }

  function openModal(id) { const el = $(id); if (el) el.classList.remove('hidden'); }
  function closeModal(id) { const el = $(id); if (el) el.classList.add('hidden'); }

  function renderSearch(q) {
    const kw = String(q || '').trim().toLowerCase();
    const matches = D.INTERNAL_STOCKS_RAW.filter(function (s) { return !kw || s[0].toLowerCase().indexOf(kw) >= 0 || s[1].toLowerCase().indexOf(kw) >= 0 || s[3].toLowerCase().indexOf(kw) >= 0; }).slice(0, 35);
    $('search-results').innerHTML = matches.map(function (s) {
      const starred = state.watchlist.indexOf(s[0]) >= 0;
      return '<div class="stock-row"><div style="min-width:0" data-action="ask-ticker" data-sym="' + s[0] + '"><strong>' + s[0] + '</strong> <span class="badge b-muted">' + s[2] + '</span> <span class="muted-xs">' + escHtml(s[3]) + '</span><div class="muted">' + escHtml(s[1]) + '</div></div><button type="button" class="btn btn-sm ' + (starred ? 'btn-gold' : '') + '" data-action="toggle-watch" data-sym="' + s[0] + '">' + (starred ? '★' : '☆') + '</button></div>';
    }).join('') || '<div class="empty-state">Không tìm thấy mã phù hợp.</div>';
  }

  function renderNotifs() {
    state.notifs.forEach(function (n) { n.read = true; }); saveState(); updateBadges();
    $('notifs-list').innerHTML = state.notifs.length
      ? state.notifs.map(function (n) { return '<div class="card-flat" style="margin-bottom:8px;cursor:pointer" data-action="open-notif-dossier" data-id="' + escHtml(n.dossierId || '') + '"><div style="display:flex;justify-content:space-between;gap:8px"><strong>' + escHtml(n.title) + '</strong><span class="muted-xs">' + escHtml(fmtTime(n.ts)) + '</span></div><div class="muted" style="margin-top:3px">' + escHtml(n.body) + '</div></div>'; }).join('')
      : '<div class="empty-state">Chưa có thông báo nào.</div>';
  }

  // ===== EVENTS =====
  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-action]'); if (!el) return;
    const act = el.getAttribute('data-action');
    if (act === 'switch-tab') return switchTab(el.getAttribute('data-tab'));
    if (act === 'toggle-theme') {
      state.theme = isNightShift() ? 'light' : 'dark'; saveState(); applyTheme();
      toast(isNightShift() ? '🌙 Đã bật Ca đêm: 14 nhân viên mở cửa kính ra ngoài nghỉ, giữ 5/19 trực tiết kiệm API!' : '☀️ Đã bật Ca ngày: đón đủ 19/19 nhân viên trở lại bàn làm việc!', 'ok');
      setTimeout(function () { if (state.activeTab === 'overview') renderOverview(); if (state.activeTab === 'capital') renderCapital(); if (state.activeTab === 'settings') renderSettings(); if (state.activeTab === 'meeting') renderMeeting(); }, 60);
      return;
    }
    if (act === 'open-search') { openModal('modal-search'); renderSearch(''); $('search-input').focus(); return; }
    if (act === 'open-mobile-test') {
      openModal('modal-mobile-test');
      const ifr = $('phone-iframe');
      if (ifr && !ifr.getAttribute('src')) ifr.src = './index.html?mobile=1';
      applyPhoneFrameSize();
      return;
    }
    if (act === 'set-phone-size') {
      phoneW = Number(el.getAttribute('data-w')) || 390;
      phoneH = Number(el.getAttribute('data-h')) || 760;
      phoneLandscape = false;
      document.querySelectorAll('[data-action="set-phone-size"]').forEach(function (c) { c.classList.toggle('active', c === el); });
      applyPhoneFrameSize();
      return;
    }
    if (act === 'rotate-phone') { phoneLandscape = !phoneLandscape; applyPhoneFrameSize(); return; }
    if (act === 'open-notifs') { openModal('modal-notifs'); renderNotifs(); return; }
    if (act === 'close-modal') return closeModal(el.getAttribute('data-modal'));
    if (act === 'close-hq-inspector') { $('hq-inspector').classList.add('hidden'); return; }
    if (act === 'hq-summon-meeting') return summonMeetingFlow($('hq-mode-select').value);
    if (act === 'hq-reset-cam') { if (office && office.resetCamera) office.resetCamera(); return; }
    if (act === 'hq-toggle-break') { if (office && office.toggleBreak) { const br = office.toggleBreak(); $('btn-hq-break').textContent = br ? '💼 Hết giải lao' : '☕ Giờ giải lao'; $('btn-hq-break').classList.toggle('btn-gold', br); } return; }
    if (act === 'hq-toggle-labels') { if (office && office.toggleLabels) { const vis = office.toggleLabels(); $('btn-hq-labels').textContent = vis ? '🏷 Ẩn nhãn' : '🏷 Hiện nhãn'; } return; }
    if (act === 'hq-toggle-pause') { officePaused = !officePaused; if (office) office.setPaused(officePaused); $('btn-hq-pause').textContent = officePaused ? '▶ Tiếp tục' : '⏸ Tạm dừng'; return; }
    if (act === 'mtg-end-return') { if (office) office.endMeeting(); switchTab('overview'); return; }
    if (act === 'set-mtg-mode') { const m = el.getAttribute('data-mode'); getActiveSession().mode = m; saveState(); renderMeeting(); if (office) office.summonMeeting(m); return; }
    if (act === 'new-session') { const id = 'mtg_' + Date.now(); state.sessions.unshift({ id: id, title: 'Phiên họp mới', mode: 'A', createdAt: Date.now(), updatedAt: Date.now(), messages: [{ id: 'm_' + Date.now(), role: 'ai', agentId: '07', agentName: 'Thảo My (Thư ký)', ts: Date.now(), text: 'Phiên họp mới sẵn sàng. Chủ tịch gõ hoặc bấm micro nhé!' }] }); state.activeSessionId = id; saveState(); renderMeeting(); return; }
    if (act === 'pick-session') { state.activeSessionId = el.getAttribute('data-id'); saveState(); renderMeeting(); return; }
    if (act === 'insert-mention') { const i = $('chat-input'); i.value += '@' + el.getAttribute('data-id') + ' '; i.focus(); return; }
    if (act === 'quick-ask') { $('chat-input').value = el.getAttribute('data-q'); sendChatMessage(); return; }
    if (act === 'send-chat') return sendChatMessage();
    if (act === 'toggle-mic') return toggleMic();
    if (act === 'toggle-tts') { state.settings.ttsEnabled = !state.settings.ttsEnabled; saveState(); renderMeeting(); return; }
    if (act === 'set-news-cat') { activeNewsCat = el.getAttribute('data-cat'); renderNews(); return; }
    if (act === 'fetch-live-news') return fetchLiveGoogleNews();
    if (act === 'open-news-item') {
      const item = state.news.find(function (n) { return n.id === el.getAttribute('data-id'); });
      if (item) { item.read = true; if (item.dossierId) state.activeDossierId = item.dossierId; saveState(); updateBadges(); switchTab('secretary'); }
      return;
    }
    if (act === 'open-dossier-id') { state.activeDossierId = el.getAttribute('data-id'); saveState(); switchTab('secretary'); return; }
    if (act === 'download-dossier-html') return downloadDossierHtml(state.dossiers.find(function (x) { return x.id === el.getAttribute('data-id'); }));
    if (act === 'download-dossier-json') return downloadDossierJson(state.dossiers.find(function (x) { return x.id === el.getAttribute('data-id'); }));
    if (act === 'create-dossier' || act === 'sec-quick') {
      const q = act === 'sec-quick' ? el.getAttribute('data-q') : String($('sec-input').value || '').trim();
      if (!q) return toast('Hãy nhập nội dung cần lập hồ sơ.', 'warn');
      if (act === 'create-dossier') $('sec-input').value = '';
      return createRealDossier(q);
    }
    if (act === 'pick-dossier') { state.activeDossierId = el.getAttribute('data-id'); saveState(); renderSecretary(); return; }
    if (act === 'speak-dossier') { const d = state.dossiers.find(function (x) { return x.id === el.getAttribute('data-id'); }); if (d) speakText(d.title + '. ' + (d.sections[0] ? d.sections[0].p : ''), '07'); return; }
    if (act === 'open-notif-dossier') { closeModal('modal-notifs'); const did = el.getAttribute('data-id'); if (did) state.activeDossierId = did; switchTab('secretary'); return; }
    if (act === 'clear-notifs') { state.notifs = []; saveState(); renderNotifs(); return; }
    if (act === 'reset-capital') { state.capital = defaultState().capital; saveState(); renderCapital(); return; }
    if (act === 'set-agent-tier') { activeAgentTier = el.getAttribute('data-tier'); renderAgents(); return; }
    if (act === 'edit-sop') { editingSopId = el.getAttribute('data-id'); const a = state.agents.find(function (x) { return x.id === editingSopId; }); if (a) { $('sop-modal-title').textContent = 'Chỉnh SOP — ' + a.id + ' ' + a.shortName; $('sop-textarea').value = a.sop || ''; $('sop-pitch').value = a.pitch || 1; $('sop-rate').value = a.rate || 1; openModal('modal-sop'); } return; }
    if (act === 'save-sop') { const a = state.agents.find(function (x) { return x.id === editingSopId; }); if (a) { a.sop = $('sop-textarea').value; a.pitch = Number($('sop-pitch').value) || 1; a.rate = Number($('sop-rate').value) || 1; saveState(); renderAgents(); closeModal('modal-sop'); toast('Đã lưu SOP cho ' + a.shortName, 'ok'); } return; }
    if (act === 'test-sop-voice') return speakText('Xin chào Chủ tịch, tôi đang đọc thử giọng cấu hình mới.', editingSopId);
    if (act === 'speak-agent-intro') { const a = state.agents.find(function (x) { return x.id === el.getAttribute('data-id'); }); if (a) speakText('Chào Chủ tịch, tôi là ' + a.shortName + ', phụ trách ' + a.role + '.', a.id); return; }
    if (act === 'invite-agent') { switchTab('meeting'); $('chat-input').value = '@' + el.getAttribute('data-id') + ' '; $('chat-input').focus(); return; }
    if (act === 'ask-ticker') { closeModal('modal-search'); switchTab('meeting'); $('chat-input').value = 'Phân tích nhanh mã ' + el.getAttribute('data-sym'); $('chat-input').focus(); return; }
    if (act === 'toggle-watch') { const sym = el.getAttribute('data-sym'), i = state.watchlist.indexOf(sym); if (i >= 0) state.watchlist.splice(i, 1); else state.watchlist.push(sym); saveState(); renderSearch($('search-input').value); if (state.activeTab === 'overview') renderOverview(); return; }
    if (act === 'save-api-settings') { state.settings.apiKey = String($('set-api-key').value || '').trim(); state.settings.model = String($('set-model').value || 'gemini-4-hydrogen').trim(); saveState(); renderSettings(); toast('Đã lưu Gemini API!', 'ok'); return; }
    if (act === 'save-groq') { state.settings.groqKey = String($('set-groq-key').value || '').trim(); state.settings.groqModel = String($('set-groq-model').value || 'llama-3.3-70b-versatile').trim(); saveState(); renderSettings(); toast('Đã lưu Groq Free API!', 'ok'); return; }
    if (act === 'save-or') { state.settings.orKey = String($('set-or-key').value || '').trim(); state.settings.orModel = String($('set-or-model').value || 'meta-llama/llama-3.3-70b-instruct:free').trim(); saveState(); renderSettings(); toast('Đã lưu OpenRouter (:free)!', 'ok'); return; }
    if (act === 'save-custom') { state.settings.customName = String($('set-custom-name').value || 'API Tùy chỉnh').trim(); state.settings.customModel = String($('set-custom-model').value || '').trim(); state.settings.customUrl = String($('set-custom-url').value || '').trim(); state.settings.customKey = String($('set-custom-key').value || '').trim(); saveState(); renderSettings(); toast('Đã lưu Custom API!', 'ok'); return; }
    if (act === 'toggle-custom') { state.settings.customEnabled = !state.settings.customEnabled; saveState(); renderSettings(); return; }
    if (act === 'test-api-key') return testProvider('gemini');
    if (act === 'test-groq') return testProvider('groq');
    if (act === 'test-or') return testProvider('or');
    if (act === 'test-custom') return testProvider('custom');
    if (act === 'pick-model') { state.settings.model = el.getAttribute('data-model'); $('set-model').value = state.settings.model; saveState(); renderSettings(); return; }
    if (act === 'toggle-grounding') { state.settings.grounding = !state.settings.grounding; saveState(); renderSettings(); return; }
    if (act === 'apply-limit-preset') { const p = D.API_LIMIT_PRESETS[el.getAttribute('data-preset')]; if (p) { state.settings.limits = Object.assign(state.settings.limits, { geminiRpd: p.geminiRpd, geminiTokensDay: p.geminiTokensDay, groundingRpd: p.groundingRpd, newsSyncRpd: p.newsSyncRpd }); saveState(); renderSettings(); toast('Đã áp dụng gói: ' + p.label, 'ok'); } return; }
    if (act === 'save-limits') {
      state.settings.limits = { geminiRpd: Math.max(1, Number($('lim-gemini-rpd').value) || 1500), geminiTokensDay: Math.max(1000, Number($('lim-gemini-tok').value) || 1000000), groundingRpd: Math.max(1, Number($('lim-grounding-rpd').value) || 500), groqRpd: Math.max(1, Number($('lim-groq-rpd').value) || 1000), orRpd: Math.max(1, Number($('lim-or-rpd').value) || 50), customRpd: Math.max(1, Number($('lim-custom-rpd').value) || 1000), newsSyncRpd: Math.max(1, Number($('lim-news-rpd').value) || 120) };
      saveState(); renderSettings(); toast('Đã cập nhật hạn mức Quota %!', 'ok'); return;
    }
    if (act === 'reset-daily-usage') { state.usage = { date: todayStr(), geminiCalls: 0, tokensEst: 0, groundingCalls: 0, groqCalls: 0, orCalls: 0, customCalls: 0, newsSyncCalls: 0, last429: 0, lastErr: '', lastLatencyMs: 0 }; saveState(); renderSettings(); toast('Đã đặt lại thống kê ngày.', 'ok'); return; }
    if (act === 'toggle-chime') { state.settings.chimeEnabled = !state.settings.chimeEnabled; saveState(); renderSettings(); return; }
    if (act === 'test-phone-notif') {
      if (typeof Notification === 'undefined') { playChime(); return toast('Đã phát âm báo thử.', 'warn'); }
      Notification.requestPermission().then(function (perm) { renderSettings(); if (perm === 'granted') { sendPhoneNotification('CEODORA v3.0', 'Thảo My xác nhận thông báo trình duyệt đang hoạt động!'); toast('Đã gửi thông báo thử!', 'ok'); } });
      return;
    }
    if (act === 'export-backup') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })); a.download = 'ceodora-v3-backup-' + todayStr() + '.json'; a.click(); return; }
    if (act === 'cleanup-storage') { state.news = state.news.slice(0, 20); state.sessions = state.sessions.slice(0, 6); saveState(); renderSettings(); toast('Đã dọn dẹp log cũ.', 'ok'); return; }
    if (act === 'factory-reset') { if (!confirm('Xóa toàn bộ dữ liệu CEODORA v3.0 và khôi phục gốc?')) return; localStorage.removeItem(STORAGE_KEY); state = defaultState(); saveState(); applyTheme(); updateBadges(); switchTab('overview'); toast('Đã khôi phục gốc.', 'ok'); }
  });

  document.addEventListener('input', function (e) {
    const id = e.target.id;
    if (id === 'search-input') renderSearch(e.target.value);
    if (id === 'agent-search') renderAgents();
    if (/^cap-/.test(id)) {
      state.capital.ticker = String($('cap-ticker').value || 'FPT').toUpperCase();
      state.capital.deposit = Math.max(0, Number($('cap-deposit').value) || 0);
      state.capital.refPrice = Math.max(100, Number($('cap-price').value) || 100);
      state.capital.allocPct = Math.min(100, Math.max(0, Number($('cap-alloc').value) || 0));
      state.capital.slPct = Math.max(1, Number($('cap-sl').value) || 7);
      state.capital.tpPct = Math.max(1, Number($('cap-tp').value) || 15);
      saveState(); renderCapital();
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.getAttribute('data-change') === 'set-auto-news') { state.settings.autoNewsMin = Number(e.target.value) || 0; saveState(); setupAutoNewsTimer(); }
    if (e.target.id === 'import-backup-input' && e.target.files && e.target.files[0]) {
      const r = new FileReader(); r.onload = function () { try { state = Object.assign(defaultState(), JSON.parse(String(r.result))); saveState(); applyTheme(); updateBadges(); renderSettings(); toast('Nhập JSON thành công!', 'ok'); } catch (err) { toast('File JSON lỗi.', 'danger'); } }; r.readAsText(e.target.files[0]);
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openModal('modal-search'); renderSearch(''); $('search-input').focus(); }
    if (e.key === 'Escape') document.querySelectorAll('.overlay').forEach(function (o) { o.classList.add('hidden'); });
    if (e.target.id === 'chat-input' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(); }
  });

  loadState(); applyTheme(); updateBadges(); updateLiveClock(); initOffice(); setupAutoNewsTimer(); switchTab(state.activeTab || 'overview');
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(function () {});
})();
