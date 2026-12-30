/* ==========================================================================
   K-Level: Korean Deck — app logic
   Zero dependencies. Everything runs in the browser.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.KLEVEL_DATA;
  var CFG = Object.assign(
    {
      checkoutUrl: '',
      waitlistEndpoint: '',
      contactEmail: 'hello@klevel.example',
      founderPrice: '$19',
      siteUrl: 'https://godkal.github.io/k-level-korean-deck/'
    },
    window.KLEVEL_CONFIG || {}
  );

  if (!DATA) { return; }

  var STORAGE_KEY = 'klevel_state_v1';
  var CARD_TOTAL = DATA.cards.length;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ------------------------------------------------------------- state */
  function defaultState() {
    return {
      v: 1,
      cards: {},
      xp: 0,
      streak: 0,
      lastActive: null,
      badge: null,
      placement: null,
      roman: true,
      reservations: []
    };
  }

  var state = loadState();

  function loadState() {
    var base = defaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { return base; }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') { return base; }
      var merged = Object.assign(base, parsed);
      if (!merged.cards || typeof merged.cards !== 'object') { merged.cards = {}; }
      if (!Array.isArray(merged.reservations)) { merged.reservations = []; }
      merged.xp = Number(merged.xp) || 0;
      merged.streak = Number(merged.streak) || 0;
      if (typeof merged.roman !== 'boolean') { merged.roman = true; }
      if (merged.badge !== 'Bronze' && merged.badge !== 'Silver' && merged.badge !== 'Gold') { merged.badge = null; }
      return merged;
    } catch (e) {
      return base;
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  var ui = {
    leagueTab: state.badge || 'Bronze',
    activeCard: null,
    checkoutView: 'form',
    lastReservation: null
  };
  var cardSession = null;
  var test = null;

  /* ------------------------------------------------------- date helpers */
  function dateStr(d) {
    d = d || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
  function dayNum(s) {
    var p = String(s).split('-').map(Number);
    return Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000);
  }
  function touchStreak() {
    var today = dateStr();
    if (state.lastActive === today) { return false; }
    var diff = state.lastActive ? dayNum(today) - dayNum(state.lastActive) : NaN;
    if (diff === 1) { state.streak = (Number(state.streak) || 0) + 1; }
    else { state.streak = 1; }
    state.lastActive = today;
    return true;
  }

  /* ------------------------------------------------------------- helpers */
  function cardById(id) {
    for (var i = 0; i < DATA.cards.length; i++) { if (DATA.cards[i].id === id) { return DATA.cards[i]; } }
    return null;
  }
  function unlockedCount() {
    return DATA.cards.filter(function (c) { return state.cards[c.id] && state.cards[c.id].unlocked; }).length;
  }
  function masteredCount() {
    return DATA.cards.filter(function (c) { return state.cards[c.id] && state.cards[c.id].mastered; }).length;
  }

  function toast(msg, ms) {
    var region = $('#toastRegion');
    if (!region) { return; }
    while (region.children.length >= 3) { region.removeChild(region.firstChild); }
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-out');
      setTimeout(function () { if (el.parentNode) { el.parentNode.removeChild(el); } }, 320);
    }, ms || 2600);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  /* --------------------------------------------------------- config text */
  function applyConfig() {
    $$('[data-price]').forEach(function (el) { el.textContent = CFG.founderPrice || '$19'; });
    $$('[data-contact]').forEach(function (el) {
      el.textContent = CFG.contactEmail;
      if (el.tagName === 'A') { el.setAttribute('href', 'mailto:' + CFG.contactEmail); }
    });
  }

  /* --------------------------------------------------------------- stats */
  function renderStats() {
    var grid = $('#statsGrid');
    if (!grid) { return; }
    var n = unlockedCount();
    var m = masteredCount();
    var badge = state.badge;
    var badgeSub = badge ? DATA.badges[badge].topik.replace(' (unofficial estimate)', '') : 'Take the check to set it';
    var streakWord = state.streak === 1 ? ' day' : ' days';
    grid.innerHTML =
      '<div class="stat-tile">' +
        '<div class="stat-label">Cards collected</div>' +
        '<div class="stat-value">' + n + '/' + CARD_TOTAL + '</div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + Math.round((n / CARD_TOTAL) * 100) + '%"></div></div>' +
        '<div class="stat-sub">' + m + ' mastered on the first try</div>' +
      '</div>' +
      '<div class="stat-tile">' +
        '<div class="stat-label">Total XP</div>' +
        '<div class="stat-value">' + state.xp + '</div>' +
        '<div class="stat-sub">Earned by learning only</div>' +
      '</div>' +
      '<div class="stat-tile">' +
        '<div class="stat-label">Daily streak</div>' +
        '<div class="stat-value">' + state.streak + '<span style="font-size:14px;font-weight:800">' + streakWord + '</span></div>' +
        '<div class="stat-sub">' + (state.streak > 0 ? 'Keep it alive today' : 'Unlock a card to start') + '</div>' +
      '</div>' +
      '<div class="stat-tile">' +
        '<div class="stat-label">League badge</div>' +
        '<div class="stat-value">' + (badge || '—') + '</div>' +
        '<div class="stat-sub">' + esc(badgeSub) + '</div>' +
      '</div>';
  }

  /* ---------------------------------------------------------------- deck */
  function renderRomanToggle() {
    var t = $('#romanToggle');
    if (!t) { return; }
    t.setAttribute('aria-checked', state.roman ? 'true' : 'false');
  }

  function renderDeck() {
    var grid = $('#deckGrid');
    if (!grid) { return; }
    grid.innerHTML = DATA.cards.map(function (c) {
      var cs = state.cards[c.id];
      var unlocked = !!(cs && cs.unlocked);
      var mastered = !!(cs && cs.mastered);
      var cls = 'deck-card rarity-' + c.rarity +
        (unlocked ? ' is-unlocked' : ' is-locked') +
        (mastered ? ' is-mastered' : '') +
        (state.roman ? ' show-rom' : '');
      var status = mastered ? '★ Mastered' : (unlocked ? '✓ In your deck' : 'Tap to unlock');
      var aria = unlocked
        ? 'Card ' + c.id + ' ' + c.korean + ' — unlocked' + (mastered ? ', mastered' : '') + '. Open card.'
        : 'Card ' + c.id + ' ' + c.korean + ' — locked. Open the lesson to unlock.';
      return '<button class="' + cls + '" type="button" data-card="' + c.id + '" aria-label="' + esc(aria) + '">' +
        '<span class="dc-watermark" aria-hidden="true">' + c.id + '</span>' +
        '<span class="dc-top"><span class="dc-num">No. ' + c.id + '</span><span class="dc-rarity">' + c.rarity + '</span></span>' +
        '<span class="dc-center"><span class="dc-ko" lang="ko">' + esc(c.korean) + '</span><span class="dc-rom">' + esc(c.romanization) + '</span></span>' +
        '<span class="dc-bottom"><span class="dc-gloss">' + esc(c.gloss) + '</span><span class="dc-status">' + status + '</span></span>' +
      '</button>';
    }).join('');

    var s2 = $('#season2Grid');
    if (s2) {
      s2.innerHTML = DATA.season2.map(function (item) {
        return '<button class="s2-card" type="button" data-s2="' + esc(item.korean) + '" aria-label="Season 2 teaser: ' + esc(item.korean) + ' — coming soon">' +
          '<span class="dc-top"><span class="dc-num">Next season</span><span class="s2-lock">Locked</span></span>' +
          '<span class="s2-ko" lang="ko">' + esc(item.korean) + '</span>' +
          '<span class="s2-foot"><span>' + esc(item.gloss) + '</span><span aria-hidden="true">→</span></span>' +
        '</button>';
      }).join('');
    }
    renderRomanToggle();
  }

  /* ----------------------------------------------------------- placement */
  function resultHTML(score, badge) {
    var info = DATA.badges[badge];
    if (!info) { return ''; }
    return '<div class="test-result">' +
      '<div class="result-top">' +
        '<div class="medal" style="background:linear-gradient(150deg,' + info.color + ',' + info.colorDeep + ')" aria-hidden="true">' + badge.charAt(0) + '</div>' +
        '<div>' +
          '<span class="pill pill-dark">Your starting badge</span>' +
          '<h3>' + badge + ' League</h3>' +
          '<p class="result-topik">' + esc(info.topik) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="result-score-row"><span class="pill pill-mint">' + score + ' / ' + DATA.placement.length + ' correct</span><span class="pill pill-soft">Saved on this device</span></div>' +
      '<p class="result-blurb">' + esc(info.blurb) + '</p>' +
      '<div class="result-actions">' +
        '<a class="btn btn-coral" href="#deck">Open the Season 1 deck</a>' +
        '<button class="btn btn-outline" type="button" id="testRetake">Retake test</button>' +
      '</div>' +
      '<p class="tiny-note">Unofficial TOPIK guide for orientation only — K-Level is not affiliated with NIIED or TOPIK.</p>' +
    '</div>';
  }

  function renderTest() {
    var panel = $('#testPanel');
    if (!panel) { return; }

    if (!test) {
      if (state.placement && DATA.badges[state.placement.badge]) {
        panel.innerHTML = resultHTML(state.placement.score, state.placement.badge);
        return;
      }
      panel.innerHTML =
        '<div class="test-intro">' +
          '<span class="pill pill-coral">5 questions · about 60 seconds</span>' +
          '<h3>Ready for your K-Level check?</h3>' +
          '<p>Answer five quick questions about everyday Korean. No sign-up, no timer — and you can retake it any time.</p>' +
          '<button class="btn btn-coral btn-lg" type="button" id="testStart">Start the check</button>' +
        '</div>';
      return;
    }

    if (test.idx < DATA.placement.length) {
      var q = DATA.placement[test.idx];
      var total = DATA.placement.length;
      var dots = DATA.placement.map(function (_, i) {
        return '<span class="tdot' + (i < test.idx ? ' is-done' : (i === test.idx ? ' is-now' : '')) + '"></span>';
      }).join('');
      panel.innerHTML =
        '<div class="test-progress"><span>Question ' + (test.idx + 1) + ' of ' + total + '</span><span class="test-dots" aria-hidden="true">' + dots + '</span></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + Math.round((test.idx / total) * 100) + '%"></div></div>' +
        '<h3 class="test-q">' + esc(q.question) + '</h3>' +
        '<div class="test-options">' +
          q.options.map(function (opt, i) {
            return '<button class="option" type="button" data-opt="' + i + '"><span class="opt-letter">' + 'ABCD'.charAt(i) + '</span><span>' + esc(opt) + '</span></button>';
          }).join('') +
        '</div>';
      return;
    }

    /* finished */
    var score = 0;
    for (var i = 0; i < DATA.placement.length; i++) {
      if (test.answers[i] === DATA.placement[i].answer) { score += 1; }
    }
    var badge = score >= 5 ? 'Gold' : (score >= 3 ? 'Silver' : 'Bronze');
    var firstTime = !state.placement || !state.placement.badge;
    state.placement = { score: score, badge: badge, date: new Date().toISOString() };
    state.badge = badge;
    if (firstTime) {
      state.xp += 30;
      toast('+30 XP · K-Level check complete');
    }
    touchStreak();
    ui.leagueTab = badge;
    saveState();
    test = null;
    renderAll();
    if (!firstTime) { toast('Starting badge updated: ' + badge); }
  }

  /* -------------------------------------------------------------- league */
  function leagueResetText() {
    var nowMs = Date.now();
    var kstMs = nowMs + 9 * 3600 * 1000; /* KST wall clock treated as UTC */
    var k = new Date(kstMs);
    var day = k.getUTCDay(); /* 0 Sun .. 6 Sat */
    var addDays = (1 - day + 7) % 7; /* next Monday */
    var pastMidnight = k.getUTCHours() > 0 || k.getUTCMinutes() > 0 || k.getUTCSeconds() > 0;
    if (addDays === 0 && pastMidnight) { addDays = 7; }
    var msToMidnight = (k.getUTCHours() * 3600 + k.getUTCMinutes() * 60 + k.getUTCSeconds()) * 1000;
    var diff = addDays * 86400000 - msToMidnight;
    if (diff < 0) { diff += 7 * 86400000; }
    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var parts = [];
    if (d > 0) { parts.push(d + 'd'); }
    parts.push(h + 'h');
    parts.push(m + 'm');
    return 'in ' + parts.join(' ');
  }

  function updateLeagueReset() {
    var el = $('#leagueReset');
    if (!el) { return; }
    try { el.textContent = 'Monday 00:00 KST · ' + leagueResetText(); }
    catch (e) { el.textContent = 'Monday 00:00 KST'; }
  }

  var AVATAR_COLORS = ['#FF5A47', '#17C79A', '#E3A516', '#6C63FF', '#2DA8D8', '#E86FA4', '#8A6FE8', '#3CA66B', '#D9772E', '#5B8DEF', '#B95BB0', '#3A9E9E'];

  function renderLeague() {
    var tabs = $('#leagueTabs');
    var list = $('#leagueList');
    var meta = $('#leagueMeta');
    if (!tabs || !list || !meta) { return; }

    tabs.innerHTML = ['Bronze', 'Silver', 'Gold'].map(function (l) {
      return '<button class="ltab" type="button" role="tab" data-league="' + l + '" aria-selected="' + (ui.leagueTab === l ? 'true' : 'false') + '">' +
        '<span class="ltab-dot" aria-hidden="true"></span>' + l + '</button>';
    }).join('');

    var league = DATA.leagues[ui.leagueTab] || DATA.leagues.Bronze;
    var rows = league.players.map(function (p, i) { return { name: p[0], xp: p[1], you: false, i: i }; });
    rows.push({ name: 'You', xp: state.xp, you: true, i: -1 });
    rows.sort(function (a, b) {
      if (b.xp !== a.xp) { return b.xp - a.xp; }
      return (a.you ? 1 : 0) - (b.you ? 1 : 0);
    });

    var total = rows.length;
    var promoteN = 4;
    var dropN = 2;
    var userRank = 0;
    var html = '';
    rows.forEach(function (r, idx) {
      var rank = idx + 1;
      if (r.you) { userRank = rank; }

      if (rank === promoteN + 1) {
        var pTxt = league.promoteTo ? ('Top ' + promoteN + ' promote to ' + league.promoteTo) : ('Top ' + promoteN + ' — Gold champion zone');
        html += '<li class="league-divider" aria-hidden="true">' + esc(pTxt) + '</li>';
      }
      if (rank === total - dropN + 1) {
        var dTxt = league.demoteTo ? ('Bottom ' + dropN + ' drop to ' + league.demoteTo) : ('Bottom ' + dropN + ' — keep practicing');
        html += '<li class="league-divider is-drop" aria-hidden="true">' + esc(dTxt) + '</li>';
      }

      var inPromo = rank <= promoteN;
      var inDrop = rank > total - dropN;
      var initial = r.you ? 'Y' : r.name.charAt(0).toUpperCase();
      var color = r.you ? 'var(--coral)' : AVATAR_COLORS[r.i % AVATAR_COLORS.length];
      html += '<li class="league-row' + (inPromo ? ' is-promo' : '') + (inDrop ? ' is-drop' : '') + (r.you ? ' is-you' : '') + '"' + (r.you ? ' aria-current="true"' : '') + '>' +
        '<span class="lr-rank">' + rank + '</span>' +
        '<span class="lr-avatar" style="background:' + color + '" aria-hidden="true">' + esc(initial) + '</span>' +
        '<span class="lr-name">' + (r.you ? 'You <span class="lr-tag">This device</span>' : esc(r.name.replace(/_/g, '_'))) + '</span>' +
        '<span class="lr-xp">' + r.xp + ' XP</span>' +
      '</li>';
    });
    list.innerHTML = html;

    meta.innerHTML =
      '<span>You\'re <strong>#' + userRank + '</strong> of ' + total + ' in ' + ui.leagueTab + ' · <strong>' + state.xp + ' XP</strong></span>' +
      '<span>' + (state.badge ? 'Placement league: ' + state.badge : 'Take the K-Level check to set your league') + '</span>';
  }

  /* ---------------------------------------------------------------- share */
  var SHARE_W = 1080;
  var SHARE_H = 1350;

  function rr(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function fitText(ctx, text, x, y, maxWidth, weight, size, family, minSize) {
    var s = size;
    var floor = minSize || 20;
    ctx.font = weight + ' ' + s + 'px ' + family;
    while (ctx.measureText(text).width > maxWidth && s > floor) {
      s -= 2;
      ctx.font = weight + ' ' + s + 'px ' + family;
    }
    ctx.fillText(text, x, y);
  }

  function captionText() {
    var n = unlockedCount();
    var badgePart = state.badge ? (state.badge + ' League') : 'starting my Korean deck';
    return 'I\'m ' + badgePart + ' on K-Level: Korean Deck — ' + n + '/' + CARD_TOTAL +
      ' everyday Korean cards collected, ' + state.streak + '-day streak. Understand real Korean without subtitles. ' + CFG.siteUrl;
  }

  function drawShareCard() {
    var canvas = document.getElementById('shareCanvas');
    if (!canvas) { return; }
    var ctx = null;
    try { ctx = canvas.getContext('2d'); } catch (e) { ctx = null; }
    if (!ctx) { return; }

    var W = SHARE_W;
    var H = SHARE_H;
    if (canvas.width !== W) { canvas.width = W; }
    if (canvas.height !== H) { canvas.height = H; }

    var F = '"Inter", "Noto Sans KR", -apple-system, "Segoe UI", sans-serif';
    var FK = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", "Inter", sans-serif';

    var unlocked = DATA.cards.filter(function (c) { return state.cards[c.id] && state.cards[c.id].unlocked; });
    var n = unlocked.length;
    var m = unlocked.filter(function (c) { return state.cards[c.id].mastered; }).length;
    var badge = state.badge;
    var badgeInfo = badge ? DATA.badges[badge] : null;
    var featured = n > 0 ? unlocked[unlocked.length - 1] : DATA.cards[0];

    /* paper backdrop + decorative circles */
    ctx.fillStyle = '#EFE4D0';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,90,71,0.30)';
    ctx.beginPath(); ctx.arc(1030, 40, 220, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(23,199,154,0.30)';
    ctx.beginPath(); ctx.arc(30, 1330, 230, 0, Math.PI * 2); ctx.fill();

    /* main indigo panel */
    rr(ctx, 44, 44, W - 88, H - 88, 58);
    ctx.fillStyle = '#16152B';
    ctx.fill();
    rr(ctx, 66, 66, W - 132, H - 132, 44);
    ctx.strokeStyle = 'rgba(251,246,236,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    /* header */
    rr(ctx, 104, 102, 58, 58, 16);
    ctx.fillStyle = '#FF5A47';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 36px ' + F;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('K', 133, 133);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#FBF6EC';
    ctx.font = '900 30px ' + F;
    ctx.fillText('K·LEVEL', 178, 131);
    ctx.fillStyle = '#A8A4C8';
    ctx.font = '700 16px ' + F;
    ctx.fillText('KOREAN DECK', 178, 154);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#A8A4C8';
    ctx.font = '800 18px ' + F;
    ctx.fillText('SEASON 1 · RESULT CARD', 976, 131);
    var dateTxt = '';
    try { dateTxt = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { dateTxt = ''; }
    ctx.fillStyle = '#6E6A93';
    ctx.font = '700 17px ' + F;
    ctx.fillText(dateTxt, 976, 156);
    ctx.textAlign = 'left';

    /* headline */
    ctx.fillStyle = '#17C79A';
    ctx.font = '900 21px ' + F;
    ctx.fillText('MY K-LEVEL RESULT', 104, 268);

    var title = badge ? (badge + ' League') : 'Rookie Collector';
    ctx.fillStyle = badgeInfo ? badgeInfo.color : '#FBF6EC';
    fitText(ctx, title, 104, 368, 872, 900, 96, F, 52);

    var sub = badgeInfo ? badgeInfo.topik : 'Take the 5-question K-Level check to earn your badge.';
    ctx.fillStyle = '#B8B4D6';
    fitText(ctx, sub, 104, 426, 872, 600, 27, F, 18);

    /* stat boxes */
    var stats = [
      [n + '/' + CARD_TOTAL, 'CARDS COLLECTED'],
      [String(state.xp), 'TOTAL XP'],
      [String(state.streak), 'DAY STREAK'],
      [String(m), 'MASTERED']
    ];
    stats.forEach(function (pair, i) {
      var x = 104 + i * 222;
      rr(ctx, x, 474, 204, 158, 26);
      ctx.fillStyle = '#222146';
      ctx.fill();
      ctx.strokeStyle = 'rgba(251,246,236,0.10)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#FBF6EC';
      fitText(ctx, pair[0], x + 20, 474 + 86, 170, 900, 52, F, 28);
      ctx.fillStyle = '#9E9AC2';
      fitText(ctx, pair[1], x + 20, 474 + 126, 170, 800, 15, F, 10);
    });

    /* featured card */
    rr(ctx, 104, 682, 872, 332, 34);
    ctx.fillStyle = '#FBF6EC';
    ctx.fill();

    var rc = {
      Starter: ['#D9F5EE', '#0A6E56'],
      Nuance: ['#FFE1DC', '#B42B1B'],
      Culture: ['#FBEBC8', '#7A5A08']
    }[featured.rarity] || ['#D9F5EE', '#0A6E56'];

    rr(ctx, 104 + 872 - 36 - 160, 712, 160, 44, 22);
    ctx.fillStyle = rc[0];
    ctx.fill();
    ctx.fillStyle = rc[1];
    ctx.font = '900 18px ' + F;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(featured.rarity.toUpperCase(), 104 + 872 - 36 - 80, 735);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#6C6788';
    ctx.font = '800 18px ' + F;
    ctx.fillText('FEATURED CARD · NO. ' + featured.id, 144, 742);

    ctx.fillStyle = '#16152B';
    fitText(ctx, featured.korean, 144, 868, 700, 900, 104, FK, 44);
    ctx.fillStyle = '#6C6788';
    fitText(ctx, featured.romanization, 148, 920, 780, 700, 30, F, 18);
    ctx.fillStyle = '#34324F';
    fitText(ctx, featured.gloss, 148, 976, 780, 800, 30, F, 18);

    /* tagline */
    ctx.fillStyle = '#FBF6EC';
    fitText(ctx, 'Collect every card. Climb the weekly league.', 104, 1110, 872, 900, 42, F, 26);
    ctx.fillStyle = '#17C79A';
    fitText(ctx, 'No loot boxes · Cards unlock by completing lessons', 104, 1162, 872, 700, 25, F, 15);

    /* footer */
    ctx.strokeStyle = 'rgba(251,246,236,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(104, 1208);
    ctx.lineTo(976, 1208);
    ctx.stroke();

    var site = String(CFG.siteUrl || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    ctx.fillStyle = '#B8B4D6';
    ctx.font = '700 23px ' + F;
    ctx.fillText(site, 104, 1260);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#8D89B2';
    ctx.font = '700 19px ' + F;
    ctx.fillText('Ages 14+ · Not affiliated with TOPIK', 976, 1260);
    ctx.textAlign = 'left';
  }

  var shareScheduled = false;
  function scheduleShareCard() {
    if (shareScheduled) { return; }
    shareScheduled = true;
    var run = function () { shareScheduled = false; drawShareCard(); };
    if (typeof requestAnimationFrame === 'function') { requestAnimationFrame(run); } else { setTimeout(run, 16); }
  }

  function renderShare() {
    var preview = $('#shareCaptionPreview');
    if (preview) { preview.textContent = captionText(); }
    scheduleShareCard();
  }

  function warmShareFonts() {
    if (!document.fonts || !document.fonts.load) { return Promise.resolve(); }
    try {
      return Promise.all([
        document.fonts.load('900 96px Inter'),
        document.fonts.load('700 30px Inter'),
        document.fonts.load('900 104px "Noto Sans KR"', '진짜?'),
        document.fonts.load('700 22px "Noto Sans KR"', '진짜?')
      ]).catch(function () {});
    } catch (e) { return Promise.resolve(); }
  }

  function downloadShareCard() {
    var canvas = document.getElementById('shareCanvas');
    if (!canvas) { return; }
    drawShareCard();
    var name = 'k-level-result-' + dateStr() + '.png';
    var done = function (ok) {
      if (ok) { toast('Result card PNG downloaded'); }
      else { toast('Could not generate the PNG — take a screenshot of the preview instead.', 3400); }
    };
    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) { done(false); return; }
        try {
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = name;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          done(true);
        } catch (e) { done(false); }
      }, 'image/png');
    } else {
      try {
        var a2 = document.createElement('a');
        a2.href = canvas.toDataURL('image/png');
        a2.download = name;
        document.body.appendChild(a2);
        a2.click();
        document.body.removeChild(a2);
        done(true);
      } catch (e) { done(false); }
    }
  }

  /* ------------------------------------------------------------- speech */
  var speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  var voices = [];
  var voicesLoaded = false;

  function refreshVoices() {
    if (!speechSupported) { return; }
    try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; }
    voicesLoaded = true;
    updateListenNotes();
  }
  function findKoVoice() {
    for (var i = 0; i < voices.length; i++) {
      if (/^ko([-_]|$)/i.test(voices[i].lang || '')) { return voices[i]; }
    }
    for (var j = 0; j < voices.length; j++) {
      if (/korean/i.test(voices[j].name || '')) { return voices[j]; }
    }
    return null;
  }
  function listenNoteInfo() {
    if (!speechSupported) {
      return { text: 'Audio isn\'t supported in this browser (Web Speech API unavailable). No problem — read the romanization out loud instead.', warn: true };
    }
    if (findKoVoice()) {
      return { text: 'Listen plays with your device\'s built-in Korean voice (ko-KR), slightly slowed for learners.', warn: false };
    }
    if (voicesLoaded) {
      return { text: 'No Korean voice is available in this browser right now. Listen will still try — or read the romanization out loud instead.', warn: true };
    }
    return { text: 'Listen uses your browser\'s Korean voice (ko-KR). If nothing plays, your device may not have a Korean voice — use the romanization instead.', warn: false };
  }
  function updateListenNotes() {
    var el = $('#listenNote');
    if (!el) { return; }
    var info = listenNoteInfo();
    el.textContent = info.text;
    el.classList.toggle('is-warn', info.warn);
  }

  function speak(text, btnEl) {
    if (!speechSupported) {
      updateListenNotes();
      toast('Audio isn\'t available in this browser — try the romanization.');
      return;
    }
    try {
      var synth = window.speechSynthesis;
      synth.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      u.rate = 0.9;
      u.pitch = 1;
      var v = findKoVoice();
      if (v) { u.voice = v; }
      if (btnEl) {
        btnEl.classList.add('is-playing');
        var clear = function () { btnEl.classList.remove('is-playing'); };
        u.onend = clear;
        u.onerror = function () { clear(); updateListenNotes(); };
        setTimeout(clear, 4000);
      }
      synth.speak(u);
    } catch (e) {
      updateListenNotes();
    }
  }

  /* ---------------------------------------------------------- card modal */
  function quizBoxHTML(c, session) {
    var unlockedAtOpen = session.unlockedAtOpen;
    var solvedClass = session.solved ? ' is-solved' : '';
    var title = unlockedAtOpen ? 'Practice check' : '1-question check';
    var cs = state.cards[c.id];
    var hint = unlockedAtOpen
      ? (cs && cs.mastered ? 'Already mastered — keep it sharp.' : 'Try again any time. No extra XP.')
      : 'First-try correct earns the Mastered seal (+20 bonus XP).';

    var opts = c.quiz.options.map(function (o, i) {
      var wrong = session.selectedWrong.indexOf(i) !== -1;
      var right = session.solved && i === c.quiz.answer;
      var cls = 'qopt';
      if (wrong) { cls += ' is-wrong'; }
      if (right) { cls += ' is-right'; }
      if (session.solved && !right && !wrong) { cls += ' is-muted'; }
      var dis = (session.solved || wrong) ? ' disabled' : '';
      return '<button class="' + cls + '" type="button" data-qopt="' + i + '"' + dis + '>' +
        '<span class="q-letter">' + 'ABCD'.charAt(i) + '</span><span>' + esc(o) + '</span></button>';
    }).join('');

    var fb = session.feedback
      ? '<p class="quiz-feedback ' + session.feedbackKind + '" aria-live="polite">' + esc(session.feedback) + '</p>'
      : '<p class="quiz-feedback" aria-live="polite"></p>';

    return '<div class="quiz-box' + solvedClass + '">' +
      '<div class="quiz-top"><span class="pill pill-dark">' + title + '</span><span class="quiz-hint">' + hint + '</span></div>' +
      '<h4 class="quiz-q">' + esc(c.quiz.question) + '</h4>' +
      '<div class="quiz-options">' + opts + '</div>' +
      fb +
    '</div>';
  }

  function renderCardModal() {
    var c = cardById(ui.activeCard);
    var body = $('#cardModalBody');
    if (!c || !body || !cardSession) { return; }

    var cs = state.cards[c.id];
    var unlocked = !!(cs && cs.unlocked);
    var mastered = !!(cs && cs.mastered);

    var statePill = mastered
      ? '<span class="pill pill-coral">★ Mastered</span>'
      : (unlocked ? '<span class="pill pill-mint">✓ In your deck</span>' : '<span class="pill pill-soft">Locked · finish the check</span>');

    var rarityClass = 'pill-' + (c.rarity === 'Starter' ? 'mint' : (c.rarity === 'Nuance' ? 'coral' : 'gold'));

    var levelsHTML = '';
    if (c.levels && c.levels.length) {
      levelsHTML = '<div class="cm-levels"><h4>3 ways to say it</h4><ul>' +
        c.levels.map(function (l) {
          return '<li class="cm-level"><span class="lv-label">' + esc(l.label) + '</span>' +
            '<span><span class="lv-ko" lang="ko">' + esc(l.ko) + '</span> <span class="lv-en">' + esc(l.en) + '</span></span></li>';
        }).join('') +
        '</ul></div>';
    }

    var dialogueHTML = c.dialogue.map(function (d) {
      return '<button class="dialogue" type="button" data-speak="' + esc(d.ko) + '" aria-label="Listen to ' + esc(d.speaker) + '\'s line">' +
        '<span class="dl-speaker">' + esc(d.speaker) + '</span>' +
        '<span class="dl-ko" lang="ko">' + esc(d.ko) + '</span>' +
        '<span class="dl-en">' + esc(d.en) + '</span>' +
        '<span class="dl-play" aria-hidden="true">▶</span>' +
      '</button>';
    }).join('');

    var quizArea;
    if (cardSession.justUnlocked) {
      quizArea = '<div class="unlock-banner" id="unlockBanner">' +
        '<span class="ub-ic" aria-hidden="true">✓</span>' +
        '<div><strong>Card unlocked!</strong>' +
        '<span class="ub-sub">' + (cardSession.firstTry
          ? '+40 XP · first-try mastery bonus included ★'
          : '+20 XP · card added to your deck. Practice check is above — review any time.') + '</span></div>' +
      '</div>';
    } else {
      quizArea = quizBoxHTML(c, cardSession);
    }

    var noteInfo = listenNoteInfo();

    body.innerHTML =
      '<div class="cm-head">' +
        '<span class="pill ' + rarityClass + '">No. ' + c.id + ' · ' + c.rarity + '</span>' +
        statePill +
      '</div>' +
      '<div class="cm-title-row">' +
        '<div>' +
          '<h2 class="cm-ko" id="cardModalTitle" lang="ko">' + esc(c.korean) + '</h2>' +
          '<p class="cm-rom' + (state.roman ? '' : ' is-hidden') + '" id="cmRom">' + esc(c.romanization) + '</p>' +
        '</div>' +
        '<button class="listen-btn" type="button" data-speak="' + esc(c.korean) + '" aria-label="Listen to ' + esc(c.korean) + '">' +
          '<span class="listen-ic" aria-hidden="true">▶</span> Listen' +
        '</button>' +
      '</div>' +
      '<p class="cm-listen-note' + (noteInfo.warn ? ' is-warn' : '') + '" id="listenNote">' + esc(noteInfo.text) + '</p>' +
      '<div class="cm-trans">' +
        '<div class="trans-box"><span class="trans-label">Literal</span><p>' + esc(c.literal) + '</p></div>' +
        '<div class="trans-box trans-real"><span class="trans-label">Real meaning</span><p>' + esc(c.meaning) + '</p></div>' +
      '</div>' +
      levelsHTML +
      '<div class="cm-dialogue">' +
        '<div class="cm-sub-head"><h4>Original dialogue · tap a line to listen</h4><span class="cm-context">' + esc(c.context) + '</span></div>' +
        dialogueHTML +
      '</div>' +
      '<p class="cm-tip"><strong>Real-life tip</strong>' + esc(c.tip) + '</p>' +
      quizArea;
  }

  function openCardModal(id) {
    var c = cardById(id);
    if (!c) { return; }
    ui.activeCard = id;
    var cs = state.cards[id];
    var alreadyUnlocked = !!(cs && cs.unlocked);
    cardSession = {
      unlockedAtOpen: alreadyUnlocked,
      attempted: false,
      selectedWrong: [],
      solved: alreadyUnlocked,
      justUnlocked: false,
      firstTry: false,
      feedback: '',
      feedbackKind: ''
    };
    renderCardModal();
    openModal($('#cardModal'));
  }

  function answerQuiz(optIdx) {
    if (!cardSession || cardSession.solved) { return; }
    var c = cardById(ui.activeCard);
    if (!c) { return; }
    if (cardSession.selectedWrong.indexOf(optIdx) !== -1) { return; }

    if (optIdx !== c.quiz.answer) {
      cardSession.attempted = true;
      cardSession.selectedWrong.push(optIdx);
      cardSession.feedback = cardSession.unlockedAtOpen
        ? 'Not quite — re-read the dialogue and try again.'
        : 'Not quite — re-read the dialogue and try another answer. (The Mastered bonus is only for a first-try answer.)';
      cardSession.feedbackKind = 'is-bad';
      renderCardModal();
      return;
    }

    if (cardSession.unlockedAtOpen) {
      cardSession.solved = true;
      cardSession.feedback = 'Correct! ' + c.quiz.explain;
      cardSession.feedbackKind = 'is-good';
      renderCardModal();
      return;
    }

    /* Deterministic unlock — the card is earned, never gambled. */
    var firstTry = !cardSession.attempted;
    state.cards[c.id] = {
      unlocked: true,
      mastered: firstTry,
      unlockedAt: new Date().toISOString()
    };
    var gained = firstTry ? 40 : 20;
    state.xp = (Number(state.xp) || 0) + gained;
    touchStreak();
    saveState();

    cardSession.solved = true;
    cardSession.justUnlocked = true;
    cardSession.firstTry = firstTry;
    cardSession.feedback = '';
    cardSession.feedbackKind = '';

    renderAll();
    renderCardModal();
    toast('+' + gained + ' XP · ' + c.korean + ' unlocked');
    launchConfetti();
  }

  /* deterministic confetti burst (fixed offsets — no randomness) */
  var BURST_OFFSETS = [
    [-240, -190, -200], [210, -210, 180], [-180, 150, 140], [190, 170, -150],
    [-70, -260, 90], [80, -250, -110], [-290, -40, -80], [280, -30, 70],
    [-130, 240, -260], [140, 250, 240], [-30, 270, 50], [40, 260, -40],
    [-320, 60, 120], [310, 80, -120], [-110, -120, 30], [120, -130, -30]
  ];
  var BURST_COLORS = ['#FF5A47', '#17C79A', '#F5C542', '#FBF6EC', '#6C63FF'];

  function launchConfetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    BURST_OFFSETS.forEach(function (o, i) {
      var p = document.createElement('span');
      p.className = 'burst-piece';
      p.style.background = BURST_COLORS[i % BURST_COLORS.length];
      p.style.setProperty('--dx', o[0] + 'px');
      p.style.setProperty('--dy', o[1] + 'px');
      p.style.setProperty('--rot', o[2] + 'deg');
      if (i % 3 === 0) { p.style.width = '8px'; p.style.height = '8px'; p.style.borderRadius = '50%'; }
      document.body.appendChild(p);
      setTimeout(function () { if (p.parentNode) { p.parentNode.removeChild(p); } }, 1050);
    });
  }

  /* --------------------------------------------------------- modal basics */
  var lastFocused = null;
  var openModalEl = null;

  function openModal(el) {
    if (!el) { return; }
    lastFocused = document.activeElement;
    openModalEl = el;
    el.hidden = false;
    document.body.classList.add('modal-open');
    var sheet = $('.modal-sheet', el);
    if (sheet) {
      setTimeout(function () {
        try { sheet.focus({ preventScroll: true }); } catch (e) { sheet.focus(); }
      }, 30);
    }
  }

  function closeModal(el) {
    var m = el || openModalEl;
    if (!m) { return; }
    m.hidden = true;
    if (openModalEl === m) { openModalEl = null; }
    if (!openModalEl) { document.body.classList.remove('modal-open'); }
    if (m.id === 'cardModal') { ui.activeCard = null; cardSession = null; }
    if (m.id === 'checkoutModal') { ui.checkoutView = 'form'; }
    if (lastFocused && typeof lastFocused.focus === 'function') {
      try { lastFocused.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  /* ------------------------------------------------------------- checkout */
  function goCheckout() {
    var url = String(CFG.checkoutUrl || '').trim();
    if (url && /^https?:\/\//i.test(url)) {
      var w = window.open(url, '_blank', 'noopener');
      if (!w) { window.location.href = url; }
      return;
    }
    ui.checkoutView = state.reservations.length ? 'success' : 'form';
    ui.lastReservation = state.reservations.length ? state.reservations[state.reservations.length - 1] : null;
    renderCheckoutModal();
    openModal($('#checkoutModal'));
  }

  function newCode() {
    var alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    var pick = function (n) {
      var arr = new Uint32Array(n);
      try { crypto.getRandomValues(arr); }
      catch (e) { for (var k = 0; k < n; k++) { arr[k] = Math.floor(Math.random() * 1e9); } }
      var out = '';
      for (var i = 0; i < n; i++) { out += alphabet.charAt(arr[i] % alphabet.length); }
      return out;
    };
    return 'KLV-' + pick(4) + '-' + pick(4);
  }

  function renderCheckoutModal() {
    var body = $('#checkoutModalBody');
    if (!body) { return; }
    var price = CFG.founderPrice || '$19';
    var endpoint = String(CFG.waitlistEndpoint || '').trim();
    var hasEndpoint = /^https?:\/\//i.test(endpoint);
    var latest = ui.lastReservation || state.reservations[state.reservations.length - 1];

    if (ui.checkoutView === 'success' && latest) {
      var d = new Date(latest.createdAt);
      var dateTxt = isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      var sentNote;
      if (latest.sent) {
        sentNote = 'Reservation sent ✓ — we\'ll email your secure payment link when checkout opens. No charge today.';
      } else if (hasEndpoint) {
        sentNote = 'The reservation server couldn\'t be reached right now, so your code is saved on this device only. Copy it and keep it safe.';
      } else {
        sentNote = 'No mailing list is connected to this page yet, so your code is saved on this device only. Copy it and keep it safe — it\'s your Founder\'s Pass reservation.';
      }
      body.innerHTML =
        '<div class="co-success">' +
          '<span class="ub-ic" aria-hidden="true">✓</span>' +
          '<h3 id="checkoutModalTitle">Founder\'s Pass reserved!</h3>' +
          '<p>No payment has been taken. Quote this code when checkout opens to claim your Founder\'s Pass at ' + esc(price) + ' lifetime.</p>' +
          '<div class="code-box"><code id="resCode">' + esc(latest.code) + '</code>' +
            '<button class="btn btn-ink btn-sm" type="button" id="copyCode">Copy code</button></div>' +
          '<p class="co-sent">' + esc(sentNote) + (dateTxt ? ' · Saved ' + esc(dateTxt) : '') + '</p>' +
          '<button class="btn btn-outline btn-block" type="button" id="newReservation">Make another reservation</button>' +
          '<p class="co-fine">14+ only · One-time payment · Limited to the first 100 founders</p>' +
        '</div>';
      return;
    }

    body.innerHTML =
      '<div class="co-head">' +
        '<span class="pill pill-coral">Early access · Checkout opening soon</span>' +
        '<h2 id="checkoutModalTitle">Founder\'s Pass — ' + esc(price) + ' <span>lifetime</span></h2>' +
      '</div>' +
      '<p class="co-lead">Founder\'s Pass checkout isn\'t connected to a payment provider on this page yet. Reserve your place below — <strong>you won\'t be charged anything today</strong>, and no card details are requested.</p>' +
      '<ul class="co-list">' +
        '<li>All 12 Season 1 cards + Season 2–5 decks as they release</li>' +
        '<li>Founder badge and exclusive card frame</li>' +
        '<li>One-time payment — founder price locked for life</li>' +
        '<li>Limited to the first 100 founders</li>' +
      '</ul>' +
      '<form class="co-form" id="reserveForm" novalidate>' +
        '<label for="coEmail">Email <span>' + (hasEndpoint ? '(optional — for your payment link)' : '(optional — stays on this device)') + '</span></label>' +
        '<input id="coEmail" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="you@example.com" />' +
        '<p class="co-field-note">' + (hasEndpoint
          ? 'We\'ll email your secure payment link when checkout opens. No charge today. 14+ only.'
          : 'This page isn\'t connected to a mailing list yet, so your email stays on this device only — nothing is sent. Save your reservation code; quote it when checkout opens.') + '</p>' +
        '<button class="btn btn-coral btn-block btn-lg" type="submit">Reserve my Founder\'s Pass — no charge today</button>' +
      '</form>' +
      '<p class="co-fine">14+ only. No payment is taken on this page. Your reservation is saved in this browser.</p>';
  }

  function submitReservation() {
    var form = $('#reserveForm');
    if (!form) { return; }
    var input = $('#coEmail');
    var email = input ? String(input.value || '').trim() : '';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast('That email doesn\'t look right — fix it or leave it blank.');
      if (input) { input.focus(); }
      return;
    }
    var btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving your reservation…'; }

    var reservation = {
      code: newCode(),
      email: email,
      plan: 'founder-pass',
      createdAt: new Date().toISOString(),
      sent: false
    };

    var endpoint = String(CFG.waitlistEndpoint || '').trim();
    var finish = function (sent) {
      reservation.sent = !!sent;
      state.reservations.push(reservation);
      saveState();
      ui.lastReservation = reservation;
      ui.checkoutView = 'success';
      renderCheckoutModal();
      toast('Founder\'s Pass reserved — no charge taken');
    };

    if (/^https?:\/\//i.test(endpoint)) {
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email: reservation.email, code: reservation.code, plan: reservation.plan, createdAt: reservation.createdAt }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        if (timer) { clearTimeout(timer); }
        finish(res && res.ok);
      }).catch(function () {
        if (timer) { clearTimeout(timer); }
        finish(false);
      });
    } else {
      setTimeout(function () { finish(false); }, 220);
    }
  }

  /* ------------------------------------------------------------ navigation */
  function onScroll() {
    var nav = $('.site-nav');
    if (nav) { nav.classList.toggle('is-scrolled', window.scrollY > 8); }
    var sticky = $('#stickyCta');
    var hero = $('.hero');
    if (sticky && hero) {
      var threshold = hero.offsetTop + hero.offsetHeight - 120;
      sticky.classList.toggle('is-hidden', window.scrollY < threshold);
    }
  }

  /* -------------------------------------------------------------- render */
  function renderAll() {
    renderTest();
    renderStats();
    renderDeck();
    renderLeague();
    renderShare();
    updateLeagueReset();
  }

  /* ---------------------------------------------------------------- events */
  function bindEvents() {
    /* deck + season 2 */
    var deckGrid = $('#deckGrid');
    if (deckGrid) {
      deckGrid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-card]');
        if (btn) { openCardModal(btn.getAttribute('data-card')); }
      });
    }
    var s2Grid = $('#season2Grid');
    if (s2Grid) {
      s2Grid.addEventListener('click', function (e) {
        if (e.target.closest('[data-s2]')) {
          toast('Season 2 is in production — Founder\'s Pass includes it when it drops.');
        }
      });
    }

    /* romanization toggle */
    var roman = $('#romanToggle');
    if (roman) {
      roman.addEventListener('click', function () {
        state.roman = !state.roman;
        saveState();
        renderDeck();
        renderStats();
        if (ui.activeCard) {
          var rom = $('#cmRom');
          if (rom) { rom.classList.toggle('is-hidden', !state.roman); }
        }
      });
    }

    /* reset */
    var reset = $('#resetProgress');
    if (reset) {
      reset.addEventListener('click', function () {
        var ok = window.confirm('Reset your K-Level progress on this device?\n\nThis clears your unlocked cards, XP, streak, placement badge and reservations stored in this browser.');
        if (!ok) { return; }
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
        state = defaultState();
        test = null;
        ui.leagueTab = 'Bronze';
        ui.lastReservation = null;
        saveState();
        renderAll();
        toast('Progress reset');
      });
    }

    /* placement test delegation */
    var testPanel = $('#testPanel');
    if (testPanel) {
      testPanel.addEventListener('click', function (e) {
        if (e.target.closest('#testStart')) {
          test = { idx: 0, answers: [], locked: false };
          renderTest();
          return;
        }
        if (e.target.closest('#testRetake')) {
          test = { idx: 0, answers: [], locked: false };
          renderTest();
          return;
        }
        var opt = e.target.closest('[data-opt]');
        if (opt && test && !test.locked && test.idx < DATA.placement.length) {
          test.locked = true;
          var i = Number(opt.getAttribute('data-opt'));
          opt.classList.add('is-picked');
          test.answers[test.idx] = i;
          var nextIdx = test.idx + 1;
          setTimeout(function () {
            if (!test) { return; }
            test.idx = nextIdx;
            test.locked = false;
            renderTest();
          }, 200);
        }
      });
    }

    /* league tabs */
    var leagueTabs = $('#leagueTabs');
    if (leagueTabs) {
      leagueTabs.addEventListener('click', function (e) {
        var tab = e.target.closest('.ltab');
        if (!tab) { return; }
        var l = tab.getAttribute('data-league');
        if (DATA.leagues[l]) { ui.leagueTab = l; renderLeague(); }
      });
    }

    /* share */
    var dl = $('#downloadCard');
    if (dl) { dl.addEventListener('click', downloadShareCard); }
    var cc = $('#copyCaption');
    if (cc) {
      cc.addEventListener('click', function () {
        copyText(captionText()).then(function (ok) {
          if (ok) {
            toast('Caption copied — paste it with your PNG');
            var old = cc.textContent;
            cc.textContent = 'Copied ✓';
            setTimeout(function () { cc.textContent = old; }, 1800);
          } else {
            toast('Couldn\'t copy automatically — select the caption text above.', 3000);
          }
        });
      });
    }

    /* global click delegation: checkout, speak, quiz options, modal close */
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-checkout]')) {
        e.preventDefault();
        goCheckout();
        return;
      }
      var closer = e.target.closest('[data-close-modal]');
      if (closer) {
        var m = closer.closest('.modal');
        if (m) { closeModal(m); }
        return;
      }
      var sp = e.target.closest('[data-speak]');
      if (sp) {
        speak(sp.getAttribute('data-speak'), sp);
        return;
      }
      var qopt = e.target.closest('[data-qopt]');
      if (qopt && openModalEl && openModalEl.id === 'cardModal') {
        answerQuiz(Number(qopt.getAttribute('data-qopt')));
        return;
      }
    });

    /* checkout modal: submit + copy code + new reservation */
    var checkoutModal = $('#checkoutModal');
    if (checkoutModal) {
      checkoutModal.addEventListener('submit', function (e) {
        if (e.target && e.target.id === 'reserveForm') {
          e.preventDefault();
          submitReservation();
        }
      });
      checkoutModal.addEventListener('click', function (e) {
        if (e.target.closest('#copyCode')) {
          var latest = ui.lastReservation || state.reservations[state.reservations.length - 1];
          if (!latest) { return; }
          var btn = e.target.closest('#copyCode');
          copyText(latest.code).then(function (ok) {
            if (ok) {
              btn.textContent = 'Copied ✓';
              setTimeout(function () { btn.textContent = 'Copy code'; }, 1800);
              toast('Reservation code copied');
            } else {
              toast('Select the code and copy it manually.', 2600);
            }
          });
        }
        if (e.target.closest('#newReservation')) {
          ui.checkoutView = 'form';
          ui.lastReservation = null;
          renderCheckoutModal();
        }
      });
    }

    /* keyboard: Escape closes; Tab is trapped inside the open modal */
    document.addEventListener('keydown', function (e) {
      if (!openModalEl) { return; }
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal(openModalEl);
        return;
      }
      if (e.key === 'Tab') {
        var sheet = $('.modal-sheet', openModalEl);
        if (!sheet) { return; }
        var focusables = $$('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])', sheet)
          .filter(function (el) { return el.offsetParent !== null; });
        if (!focusables.length) { return; }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        var active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || active === sheet || !sheet.contains(active)) { e.preventDefault(); last.focus(); }
        } else if (active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    /* scroll listeners */
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    /* speech voices */
    if (speechSupported) {
      refreshVoices();
      try {
        if (typeof window.speechSynthesis.addEventListener === 'function') {
          window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
        } else {
          window.speechSynthesis.onvoiceschanged = refreshVoices;
        }
      } catch (e) { /* ignore */ }
      setTimeout(refreshVoices, 600);
    }

    /* close FAQ/answer any stale modal state on hash change is unnecessary */
  }

  /* ------------------------------------------------------------------ init */
  function init() {
    applyConfig();
    bindEvents();
    renderAll();
    onScroll();
    setInterval(updateLeagueReset, 60000);

    warmShareFonts().then(function () { scheduleShareCard(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { scheduleShareCard(); }).catch(function () {});
    }
    window.addEventListener('load', function () { scheduleShareCard(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
