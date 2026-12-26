/* わけを はなそう ―― 画面（ui.js・古い Safari で動く書き方だけ）
   2つの あそびかた＝
     ひとりで   … 子が じぶんで タップ。もんだい文は 画面に 出て、よみあげも できる
     せんせいと … おとなが テスター役。もんだい文は おとなが 1かい だけ よむ（よんだら 文は かくれる）。
                  子は たって、ゆびさし（おとなが かわりに タップ）か こえで こたえ、「どうして？」に わけを はなす。
                  おとなが「はなせた／てつだって／もうすこし」を おして きろくする。そのあと せいかいかどうかが 出る */
(function (global) {
  'use strict';
  var WH = global.WH, doc = global.document, AG = global.AGAIN;   /* AG＝まちがえたとき の 共通部品（again.js） */
  var S = WH.loadState();          /* きろく */
  var G = null;                    /* いま あそんでいる 1まわり */
  var screen = 'home';

  function el(id) { return doc.getElementById(id); }
  function setText(node, t) { if (node) { node.textContent = t; } }
  function showEl(id, on) { var n = el(id); if (n) { n.style.display = on ? '' : 'none'; } }
  function show(id) {
    var ids = ['scr-home', 'scr-ready', 'scr-play', 'scr-result', 'scr-zukan', 'scr-grown'], i;
    for (i = 0; i < ids.length; i++) { el(ids[i]).style.display = (ids[i] === 'scr-' + id) ? 'block' : 'none'; }
    screen = id;
    if (id === 'home') { checkUpdate(); reloadIfIdle(); }
    global.scrollTo(0, 0);
  }
  function on(id, fn) { var n = el(id); if (n) { n.addEventListener('click', fn, false); } }
  function sizeCanvas(c, w, h) { c.style.width = w + 'px'; c.style.height = h + 'px'; c.setAttribute('width', String(w)); c.setAttribute('height', String(h)); }
  function hasCls(n, c) { return !!(n && n.className && (' ' + n.className + ' ').indexOf(' ' + c + ' ') >= 0); }
  function addCls(n, c) { if (!n || hasCls(n, c)) { return; } n.className = n.className ? n.className + ' ' + c : c; }
  function delCls(n, c) { if (!hasCls(n, c)) { return; } n.className = (' ' + n.className + ' ').replace(' ' + c + ' ', ' ').replace(/^\s+|\s+$/g, ''); }
  function sensei() { return S.mode === 'sensei'; }

  /* ================= あそびの タイルの 絵（v10・字が 読めなくても 絵で えらべる。白い 線の 絵） ================= */
  var GS = 'fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"';
  var GF = 'fill="#fff"';
  var GICON = {
    himo: '<path ' + GS + ' d="M4 22H44"/><circle ' + GS + ' cx="16" cy="19" r="4"/><circle ' + GS + ' cx="31" cy="19" r="4"/><path ' + GS + ' d="M6 38h36M10 34l-4 4 4 4M38 34l4 4-4 4"/>',
    kurabe: '<path ' + GS + ' d="M5 8h15l-2.500 32H7.500zM28 8h15l-2.500 32h-10z"/><path ' + GF + ' d="M6.600 18h11.800l-1.700 22H8.300z"/><path ' + GF + ' d="M29.900 32h11.200l-0.600 8h-10z"/>',
    shiso: '<path ' + GF + ' d="M24 30l8 12H16z"/><path ' + GS + ' stroke-width="4" d="M5 34L43 22"/><circle ' + GF + ' cx="11" cy="24" r="7"/><rect ' + GS + ' x="32" y="9" width="10" height="10" rx="2"/>',
    kazoe: '<circle ' + GF + ' cx="10" cy="14" r="5"/><circle ' + GF + ' cx="24" cy="14" r="5"/><circle ' + GF + ' cx="38" cy="14" r="5"/><circle ' + GF + ' cx="10" cy="30" r="5"/><circle ' + GF + ' cx="24" cy="30" r="5"/><circle ' + GS + ' cx="38" cy="30" r="5"/><path ' + GS + ' d="M6 43h36"/>',
    wakeru: '<circle ' + GF + ' cx="12" cy="7" r="3.500"/><circle ' + GF + ' cx="20" cy="7" r="3.500"/><circle ' + GF + ' cx="28" cy="7" r="3.500"/><circle ' + GF + ' cx="36" cy="7" r="3.500"/><path ' + GS + ' d="M20 15l-7 9M28 15l7 9M2 40h18M28 40h18"/><circle ' + GF + ' cx="7" cy="34" r="3.500"/><circle ' + GF + ' cx="15" cy="34" r="3.500"/><circle ' + GF + ' cx="33" cy="34" r="3.500"/><circle ' + GF + ' cx="41" cy="34" r="3.500"/>',
    kazuhanashi: '<path ' + GS + ' d="M8 6h32a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H22l-10 9v-9H8a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z"/><path ' + GS + ' d="M12 20h9M16.500 15.500v9M28 20h9"/>',
    nakama: '<circle ' + GF + ' cx="12" cy="13" r="7"/><circle ' + GF + ' cx="36" cy="13" r="7"/><circle ' + GF + ' cx="12" cy="36" r="7"/><path ' + GF + ' d="M36 29l7 12H29z"/><circle ' + GS + ' stroke-width="2.500" stroke-dasharray="3 4" cx="36" cy="36" r="11"/>',
    onajie: '<rect ' + GS + ' x="3" y="11" width="16" height="22" rx="3"/><rect ' + GS + ' x="29" y="11" width="16" height="22" rx="3"/><circle ' + GF + ' cx="11" cy="20" r="4"/><circle ' + GF + ' cx="37" cy="20" r="4"/><path ' + GF + ' d="M6 30l5-5 5 5zM32 30l5-5 5 5z"/><path ' + GS + ' d="M21 19h6M21 25h6"/>',
    katachi: '<rect ' + GF + ' x="4" y="18" width="18" height="22" rx="2"/><path ' + GF + ' d="M27 40h17L27 18z"/><path ' + GS + ' d="M14 6l10 6-10 6" opacity="0.8"/>',
    ana: '<rect ' + GS + ' x="5" y="5" width="38" height="38" rx="4"/><path ' + GS + ' stroke-width="2.500" d="M17.700 5v38M30.300 5v38M5 17.700h38M5 30.300h38"/><circle ' + GF + ' cx="24" cy="24" r="5"/>',
    hanashi: '<path ' + GF + ' d="M24 12C19 8 11 7 4 9v28c7-2 15-1 20 3z"/><path ' + GS + ' d="M24 12c5-4 13-5 20-3v28c-7-2-15-1-20 3z"/>',
    mix: '<circle ' + GF + ' cx="13" cy="13" r="8"/><rect ' + GF + ' x="27" y="5" width="16" height="16" rx="3"/><path ' + GF + ' d="M13 27l9 16H4z"/><path ' + GF + ' d="M35 26l2.800 6 6.500.9-4.700 4.500 1.100 6.400L35 40.800l-5.700 3 1.100-6.400-4.700-4.500 6.500-.9z"/>'
  };
  function gIcon(id) { return '<span class="gi"><svg viewBox="0 0 48 48" aria-hidden="true">' + (GICON[id] || '') + '</svg></span>'; }
  function lvDots(level) { var i, t = '<span class="lv">'; for (i = 1; i <= 3; i++) { t += '<i' + (i <= level ? ' class="on"' : '') + '></i>'; } return t + '</span>'; }
  function ku(name) { try { return global.KU && global.KU[name] ? global.KU : null; } catch (e) { return null; } }
  /* ことばの 帯（v10）＝色の しるしを かえて、1がめんに おさまるかを 見なおす */
  function msgCls(c) { el('msg').className = c; fitMsg(); }
  /* iPad よこおきで ことばが 長く、ひだりの 列が 下に はみだす ときだけ、ことばを みぎの 列（えらぶ カードの 下）へ うつす。
     うつしても 高く なる ときは もとへ もどす（並べ方だけ。字と しくみは かえない） */
  function fitMsg() {
    var p = el('scr-play'), de = doc.documentElement, h0, h1;
    try {
      if (!p || screen !== 'play') { return; }
      delCls(p, 'msg-r');
      if (!(global.innerWidth >= 900 && global.innerWidth > global.innerHeight)) { return; }
      h0 = Math.max(de.scrollHeight, doc.body.scrollHeight);
      if (h0 <= global.innerHeight) { return; }
      addCls(p, 'msg-r');
      h1 = Math.max(de.scrollHeight, doc.body.scrollHeight);
      if (h1 > h0) { delCls(p, 'msg-r'); }
    } catch (e) { /* 並べ方だけ */ }
  }
  /* こたえた あとの 小さな 粒（K27・答えの 所に 10個まで）＝あっていた カードの 1つめ（なければ ことばの 帯） */
  function sparkleRight() {
    var nodes = choiceNodes(), k, at = null;
    if (!ku('sparkle')) { return; }
    for (k = 0; k < nodes.length; k++) { if (hasCls(nodes[k], 'right')) { at = nodes[k]; break; } }
    global.KU.sparkle(at || el('msg'));
  }

  /* ================= はじめの がめん ================= */
  function renderHome() {
    var who = S.name ? S.name + ' の' : '', stage = WH.stageOf(S.cFruits), pic = WH.picById(WH.nextPicId(S));
    var next = WH.nextRankAt(S.total), need = WH.GROW[3] - S.cFruits, i, g, st, box = el('genre-list'), b, n = 0;
    setText(el('home-rank'), who + ' ' + WH.rankOf(S.total));
    setText(el('home-fruits'), next !== null ? 'つぎの くらいまで あと ' + (next - S.total) + 'こ' : 'いちばん うえの くらい！');
    setText(el('home-stage'), WH.STAGE_NAME[stage] + (stage === 3 ? '' : '・あと ' + need + 'こ'));
    if (ku('meter')) { global.KU.meter(el('home-meter'), S.cFruits / WH.GROW[3], 'みのり ' + Math.min(S.cFruits, WH.GROW[3]) + '／' + WH.GROW[3]); }
    setText(el('home-creature'), stage >= 2 ? pic.name + ' に なるかな？' : 'なにに なるかな？');
    WH.paintStage(el('home-tree'), stage, pic.id);
    setText(el('home-zukan-count'), 'ずかん ' + zTotal() + 'ひき');
    setText(el('home-ver'), 'v' + WH.APP_VERSION);
    el('mode-hitori').className = 'mbtn' + (sensei() ? '' : ' now');
    el('mode-sensei').className = 'mbtn' + (sensei() ? ' now' : '');
    box.innerHTML = '';
    for (i = 0; i < WH.GENRES.length; i++) {
      g = WH.GENRES[i]; st = S.g[g.id];
      if (g.open && !sensei()) { continue; }
      b = doc.createElement('button'); b.className = 'gbtn g-' + g.id + (g.id === S.lastGenre ? ' g-rest' : ''); b.setAttribute('data-g', g.id);
      if (g.id === S.lastGenre) { b.setAttribute('data-rest', '1'); }   /* さっき えらんだ 型＝つづけては えらべない（しげ指示 12/19・まぜまぜは いつでも） */
      b.innerHTML = gIcon(g.id) + '<b' + (g.name.length > 5 ? ' class="long"' : '') + '>' + g.name + '</b>' + (g.id === S.lastGenre ? '<span class="lv">つぎは ほかの</span>' : lvDots(st.level));
      box.appendChild(b); n++;
    }
    /* まぜまぜ＝タイルが 4れつ×3だんに 1つ たりない とき（ひとりで＝おはなし なし）は 2つぶんの はば */
    b = doc.createElement('button'); b.className = 'gbtn g-mix' + (n % 4 === 2 ? ' wide' : ''); b.setAttribute('data-g', 'mix');
    b.innerHTML = gIcon('mix') + '<b>まぜまぜ</b><span class="lv"></span>';
    box.appendChild(b);
  }

  /* ================= 1まわり ================= */
  function startRound(gid) {
    var i, qs, order = [], ids = [];
    freshen();   /* 始める 前に 新しい 記録が ないか 読みなおす（12/21） */
    if (gid !== 'mix' && gid === S.lastGenre) { return; }   /* 同じ 型を つづけて えらばない（しげ指示 12/19） */
    S.lastGenre = (gid === 'mix') ? '' : gid; WH.saveState(S);   /* まぜまぜ は しるしを けす＝X→まぜまぜ→X は よい（6本 共通） */
    for (i = 0; i < WH.GENRES.length; i++) { if (!WH.GENRES[i].open || sensei()) { ids.push(WH.GENRES[i].id); } }
    if (gid === 'mix') {
      while (order.length < S.perRound) { order = order.concat(WH.shuffle(ids)); }
      order = order.slice(0, S.perRound);
    } else {
      for (i = 0; i < S.perRound; i++) { order.push(gid); }
    }
    /* 同じ型が 2問 続くときは 解き方を かえる（段4・WH.makeSeq） */
    qs = WH.makeSeq(order, function (g) { return S.g[g].level; }, S.mode);
    G = { gid: gid, qs: qs, idx: 0, ok: 0, firstOk: 0, exp: 0, fruits: 0, tries: 0, done: false, streak: 0, hint: false, planned: qs.length, picks: [], why: null, pending: null, read: false };
    if (sensei()) { renderReady(); show('ready'); return; }
    show('play');
    renderQuestion();
  }
  /* せんせいと＝はじめる まえの 3つの やくそく（たつ・1かいで きく・さいごまで いう） */
  function renderReady() {
    setText(el('ready-name'), (S.name ? S.name + '、' : '') + 'せんせいと れんしゅう');
    setText(el('ready-count'), G.qs.length + 'もん');
  }
  function beginFromReady() { show('play'); renderQuestion(); }

  /* ================= 制限時間（へっていく ぼう） ================= */
  var TM = { on: true, total: 0, left: 0, timer: null };
  function stopTimer() { if (TM.timer) { global.clearInterval(TM.timer); TM.timer = null; } }
  function paintTimer() {
    var bar = el('tbar'), r = TM.total > 0 ? TM.left / TM.total : 0;
    el('tbar-fill').style.width = Math.max(0, Math.min(100, r * 100)) + '%';
    setText(el('tbar-txt'), 'のこり ' + Math.ceil(TM.left) + ' びょう');
    bar.className = 'tbar' + (r <= 0.25 ? ' low' : (r <= 0.5 ? ' mid' : ''));
  }
  function startTimer(sec) {
    stopTimer();
    el('tbar').style.display = (TM.on && sec > 0) ? 'block' : 'none';
    if (!TM.on || !(sec > 0)) { return; }
    TM.total = sec; TM.left = sec; paintTimer();
    TM.timer = global.setInterval(function () {
      TM.left -= 0.25;
      if (TM.left <= 0) { TM.left = 0; paintTimer(); stopTimer(); onTimeout(); return; }
      paintTimer();
    }, 250);
  }
  /* じかんぎれ＝まちがい 1回と おなじ あつかい（1回目＝あとで もう いちど／もう いちど の ときは こたえ）。ばつは ない */
  function onTimeout() {
    var q;
    if (!G || G.done || screen !== 'play' || G.why) { return; }
    q = G.qs[G.idx];
    if (q.kind === 'pair') { evaluatePair(q, G.pk.picks.slice(), true); return; }
    if (!q.retry && !q.extra) { firstMiss(q, 'じかんだよ！ '); return; }
    G.tries++; G.streak = 0;
    revealAnswer(q, 'じかんだよ。');
  }
  /* 1回目の まちがい＝この 問題は ここで おわり。あとで もう いちど（しくみは 共通部品 again.js） */
  function firstMiss(q, head) {
    var g = G, i = G.idx;
    G.tries++; G.streak = 0; G.done = true; stopTimer();
    WH.snd.play('oshii');
    AG.put(G.qs, G.idx, null, function () { return WH.makeLike(q, S.mode); });
    setText(el('msg'), head + AG.MSG);
    msgCls('msg warn');
    AG.later(function () { el('next-btn').style.display = 'inline-block'; fitMsg(); }, 1200, function () { return G === g && G.idx === i && G.done; });
    fitMsg();
  }

  /* ================= もんだいを 出す ================= */
  /* 絵は 200×200。width・height を 書いて、読みこむ まえから 正方形の 場所を とる（1がめんの 検査が 読みこみ前の 高さ0で 通らないように） */
  function imgTag(id, cls) { return '<img class="' + (cls || 'cimg') + '" src="img/' + id + '.png" width="200" height="200" alt="">'; }
  function renderQuestion() {
    var q = G.qs[G.idx], box = el('choices'), i, c, wrap, lab, g = WH.genreById(q.g), sz = WH.stemSize(q), stem = el('q-stem'), cs = WH.choiceSize(q), s, j, ord;
    AG.stop();
    G.tries = q.retry ? 1 : 0; G.done = false; G.hint = !!q.retry; G.lastWrong = -1;   /* もう いちど＝ヒントを はじめから・あえば 1こ */ G.picks = []; G.why = null; G.pending = null; G.read = false; G.expNow = null;
    G.pk = q.kind === 'pair' ? { picks: [-1, -1], ok: [false, false] } : null;
    stopTimer(); WH.snd.hush();
    setText(el('play-genre'), g.name + '（' + WH.LEVEL_NAME[q.level] + '）' + (q.retry ? '・もう いちど' : (q.extra ? '・にた もんだい' : '')));
    setText(el('play-no'), (G.idx + 1) + ' ／ ' + G.qs.length + ' もんめ');
    if (ku('dots')) { global.KU.dots(el('play-dots'), G.qs.length, G.idx); }   /* すすみぐあい＝数字でなく 玉（もう いちど の 問題が 入ると 玉も ふえる） */
    setText(el('play-mode'), sensei() ? 'せんせいと' : 'ひとりで');
    setText(el('q-text'), WH.questionText(q));
    showEl('why-box', false); showEl('frame-box', false);
    /* もんだい文は 子の 画面に 出さない（v11・しげ指示 12/19）＝ひとりで は きいて まる の こえで 読む・せんせいと は おとなの おびに。
       もういちど きく ボタンは ひとりで だけ */
    showEl('q-text', false);
    showEl('say-btn', !sensei());
    showEl('sensei-box', sensei());
    if (sensei()) { setText(el('sensei-text'), WH.questionText(q)); showEl('sensei-text', true); showEl('sensei-read', true); showEl('sensei-again', false); setText(el('sensei-note'), 'おとなが 1かい だけ よむ → 「よんだよ」'); }
    /* おてほんの 絵 */
    if (WH.hasStem(q)) {
      stem.style.display = 'block'; el('q-stem-html').style.display = 'none';
      sizeCanvas(stem, sz[0], sz[1]);
      WH.paintStem(q, stem, G.hint);
      showEl('q-box', true);
    } else if (q.g === 'nakama' && q.sub === 'niteiru') {
      stem.style.display = 'none'; el('q-stem-html').style.display = 'block'; el('q-stem-html').innerHTML = imgTag(q.pair[0], 'bigimg') + imgTag(q.pair[1], 'bigimg'); showEl('q-box', true);
    } else if (q.g === 'hanashi' && q.pics) {
      stem.style.display = 'none'; el('q-stem-html').style.display = 'block'; s = ''; for (i = 0; i < q.pics.length; i++) { s += imgTag(q.pics[i], q.pics.length === 3 ? 'midimg' : 'bigimg'); } el('q-stem-html').innerHTML = s; showEl('q-box', true);
    } else if (q.g === 'hanashi') {
      stem.style.display = 'none'; el('q-stem-html').style.display = 'block'; el('q-stem-html').innerHTML = ''; showEl('q-box', false);
    } else { showEl('q-box', false); stem.style.display = 'none'; el('q-stem-html').style.display = 'none'; }   /* 絵の ない 問題＝文を 出さないので からの わくも 出さない */
    /* えらびし */
    box.innerHTML = ''; box.className = 'choices' + (q.cType === 'wide' ? ' wide' : '') + (q.g === 'nakama' && q.kind === 'multi' ? (q.choices.length >= 8 ? ' eight' : ' six') : '') + (el('q-box').style.display === 'none' ? ' full' : '') + (q.kind !== 'open' && q.choices.length >= 5 ? ' five' : '');
    if (q.kind !== 'open' && q.choices.length >= 5 && q.cType !== 'wide') { cs = [Math.round(cs[0] * 0.85), Math.round(cs[1] * 0.85)]; }
    showEl('open-box', q.kind === 'open');
    box.style.display = q.kind === 'open' ? 'none' : '';
    if (q.kind !== 'open') {
      ord = q.retry ? AG.order(q.choices.length, q.kind === 'choose' ? q.answerIndex : (q.kind === 'pair' ? q.parts[0].answerIndex : (q.kind === 'order' ? q.answerOrder[0] : q.answerSets[0][0])), WH.shuffle) : null;   /* もう いちど＝こたえの 場所を かえる（中の 番号 data-i は そのまま） */
      for (j = 0; j < q.choices.length; j++) {
        i = ord ? ord[j] : j;
        wrap = doc.createElement('div'); wrap.className = 'choice' + (q.cType === 'num' ? ' choice-num' : (q.cType === 'shape' ? ' choice-shape' : (q.cType === 'img' ? ' choice-img' : (q.cType === 'wide' ? ' choice-wide' : ' choice-cv')))); wrap.setAttribute('data-i', String(i));
        if (q.cType === 'num') { wrap.innerHTML = '<div class="cnum">' + q.choices[i] + '</div>'; }
        else if (q.cType === 'img') { wrap.innerHTML = imgTag(q.choices[i]); }
        else { c = doc.createElement('canvas'); c.className = 'cv'; sizeCanvas(c, cs[0], cs[1]); wrap.appendChild(c); }
        lab = doc.createElement('div'); lab.className = 'mark'; wrap.appendChild(lab);
        box.appendChild(wrap);
      }
      paintChoices();
    }
    setText(el('msg'), q.kind === 'open' ? (sensei() ? 'こえに だして はなしてね。おわったら おとなが「はなし おわった」' : '') : (q.kind === 'multi' ? q.need + 'つ タップしてね' : (q.kind === 'order' ? 'おおきい じゅんに タップしてね' : 'どれかな？ ' + (sensei() ? 'ゆびで さしてね' : 'タップしてね'))));
    if (q.retry) { againMsg(q); }
    if (q.kind === 'pair') { pairPrompt(q); }
    msgCls('msg');
    AG.hold(box, q.retry && !sensei() ? 2000 : 500, !!q.retry && !sensei());   /* せんせいと は おとなが よむ 間が ある */
    el('next-btn').style.display = 'none';
    el('tbar').style.display = 'none';
    if (!sensei()) { WH.snd.say(WH.questionText(q)); startTimer(WH.timeFor(q)); }
    fitMsg();
  }
  /* もう いちど の ことば＝ヒントつき。せんせいと は おとなが よんだ あとに ヒントを 出す（よむ まえは 見出しだけ） */
  function againMsg(q) {
    if (sensei() && !G.read) { setText(el('msg'), AG.HEAD); return; }
    setText(el('msg'), AG.HEAD + WH.hintText(q) + (q.kind === 'multi' ? '。' + q.need + 'つ えらんでね' : ''));
  }
  function paintChoices() {
    var q = G.qs[G.idx], nodes = choiceNodes(), i, cv;
    for (i = 0; i < nodes.length; i++) { cv = nodes[i].getElementsByTagName('canvas')[0]; if (cv) { WH.paintChoice(q, i, cv, G.hint, G.lastWrong); } }
  }
  function choiceNodes() { return AG.nodes(el('choices').getElementsByClassName('choice')); }   /* 中の 番号の じゅん */
  /* せんせい＝よんだよ（ここから 時間が はじまり、文は かくれる＝1かいで きく） */
  function senseiRead() {
    var q = G.qs[G.idx];
    G.read = true;
    showEl('sensei-text', false); showEl('sensei-read', false); showEl('sensei-again', true);
    setText(el('sensei-note'), 'こたえを まつ（ゆびさし＝おとなが かわりに タップ）');
    if (q.retry) { againMsg(q); if (q.kind === 'pair') { pairPrompt(q); } }
    if (q.kind !== 'open') { startTimer(WH.timeFor(q)); }
    fitMsg();
  }
  function senseiAgain() { G.reread = (G.reread || 0) + 1; showEl('sensei-text', true); setText(el('sensei-note'), 'ほんばんは 1かい だけ。れんしゅう では もういちど（' + G.reread + 'かいめ）'); fitMsg(); }

  /* ================= こたえる ================= */
  function onChoice(i) {
    var q = G.qs[G.idx], nodes = choiceNodes(), node = nodes[i], p, k;
    if (G.done || G.why || q.kind === 'open') { return; }
    if (q.kind === 'pair') {
      /* ふたつ きく＝○ → △ の じゅんに えらぶ。えらんだ しるしを もう いちど おすと とりけし。あっていた しるしは うごかない */
      for (k = 0; k < 2; k++) { if (!G.pk.ok[k] && G.pk.picks[k] === i) { G.pk.picks[k] = -1; delCls(node, 'picked'); setText(markEl(node), ''); pairPrompt(q); return; } }
      if (pairLocked(q, i)) { return; }
      k = pairCur(); if (k < 0) { return; }
      G.pk.picks[k] = i; delCls(node, 'wrong'); addCls(node, 'picked'); setText(markEl(node), q.parts[k].mark); WH.snd.play('pick');
      if (pairCur() < 0) { submit(G.pk.picks.slice()); } else { pairPrompt(q); }
      return;
    }
    if (q.kind === 'multi') {
      p = G.picks.indexOf(i);
      if (p >= 0) { G.picks.splice(p, 1); delCls(node, 'picked'); setText(node.getElementsByClassName('mark')[0], ''); }
      else { if (G.picks.length >= q.need) { return; } G.picks.push(i); addCls(node, 'picked'); setText(node.getElementsByClassName('mark')[0], '○'); WH.snd.play('pick'); }
      if (G.picks.length === q.need) { submit(G.picks.slice().sort(function (a, b) { return a - b; })); }
      return;
    }
    if (q.kind === 'order') {
      if (G.picks.indexOf(i) >= 0) { return; }
      G.picks.push(i); addCls(node, 'picked'); setText(node.getElementsByClassName('mark')[0], String(G.picks.length)); WH.snd.play('pick');
      if (G.picks.length === q.choices.length) { submit(G.picks.slice()); }
      return;
    }
    for (k = 0; k < nodes.length; k++) { delCls(nodes[k], 'picked'); }
    addCls(node, 'picked');
    submit(i);
  }
  function isRight(q, ans) {
    var i, k, set, okset;
    if (q.kind === 'choose') { return ans === q.answerIndex; }
    if (q.kind === 'order') { for (i = 0; i < ans.length; i++) { if (ans[i] !== q.answerOrder[i]) { return false; } } return true; }
    set = ans.join(',');
    for (k = 0; k < q.answerSets.length; k++) { okset = q.answerSets[k].slice().sort(function (a, b) { return a - b; }).join(','); if (okset === set) { return true; } }
    return false;
  }
  function submit(ans) {
    var q = G.qs[G.idx];
    stopTimer();
    /* せんせいと＝せいかいかどうかの まえに「どうして？」（1もんに 1かい） */
    if (sensei() && !G.whyDone) { G.pending = ans; showWhy(q); return; }
    evaluate(q, ans);
  }
  function clearPicks() {
    var nodes = choiceNodes(), k, q = G.qs[G.idx];
    if (q.kind === 'pair') {
      for (k = 0; k < 2; k++) { if (!G.pk.ok[k] && G.pk.picks[k] >= 0) { delCls(nodes[G.pk.picks[k]], 'picked'); setText(markEl(nodes[G.pk.picks[k]]), ''); G.pk.picks[k] = -1; } }
      return;
    }
    for (k = 0; k < nodes.length; k++) { delCls(nodes[k], 'picked'); if (!hasCls(nodes[k], 'wrong') && !hasCls(nodes[k], 'right')) { setText(nodes[k].getElementsByClassName('mark')[0], ''); } }
    G.picks = [];
  }
  /* ================= ふたつ きく（1回の 読みで ○ と △）＝組で 1問。片方だけ 合っても 組として まちがい 1回 ================= */
  function markEl(node) { return node.getElementsByClassName('mark')[0]; }
  function pairCur() { var k; for (k = 0; k < 2; k++) { if (!G.pk.ok[k] && G.pk.picks[k] < 0) { return k; } } return -1; }
  function pairLocked(q, i) { var k; for (k = 0; k < 2; k++) { if (G.pk.ok[k] && q.parts[k].answerIndex === i) { return true; } } return false; }
  function pairPrompt(q) {
    var k = pairCur();
    if (k < 0) { return; }
    /* 2つめの まえに 出すのは しるしだけ（条件の 文は 出しなおさない） */
    setText(el('msg'), (q.retry && (!sensei() || G.read) ? AG.HEAD + WH.pairHint(q, [k]) + '。' : '') + (k === 0 && !G.pk.ok[1] ? 'さいしょは ' : 'つぎは ') + q.parts[k].mark + ' を ' + (sensei() ? 'ゆびで さしてね' : 'タップしてね'));
  }
  /* えらんだ しるしを しらべる。あっていた しるしは ✓・ちがった しるしは ！。もどりは ちがった しるしの 一覧 */
  function pairJudge(q, ans) {
    var nodes = choiceNodes(), k, n, wrong = [];
    for (k = 0; k < 2; k++) {
      if (G.pk.ok[k]) { continue; }
      if (ans[k] === undefined || ans[k] < 0) { wrong.push(k); continue; }
      n = nodes[ans[k]]; delCls(n, 'picked');
      if (ans[k] === q.parts[k].answerIndex) { G.pk.ok[k] = true; addCls(n, 'right'); setText(markEl(n), q.parts[k].mark + ' ✓'); }
      else { wrong.push(k); addCls(n, 'wrong'); setText(markEl(n), q.parts[k].mark + ' ！ ちがう'); }
      G.pk.picks[k] = G.pk.ok[k] ? ans[k] : -1;
    }
    return wrong;
  }
  function evaluatePair(q, ans, timeout) {
    var wrong = pairJudge(q, ans);
    if (!wrong.length) { gotRight(q); return; }
    if (!q.retry && !q.extra) { firstMiss(q, timeout ? 'じかんだよ！ ' : 'おしい！ '); return; }
    G.tries++; G.streak = 0;
    revealAnswer(q, timeout ? 'じかんだよ。' : '');
  }
  function evaluate(q, ans) {
    var nodes = choiceNodes(), i;
    if (q.kind === 'pair') { evaluatePair(q, ans, false); return; }
    if (isRight(q, ans)) {
      if (q.kind === 'choose') { addCls(nodes[ans], 'right'); setText(nodes[ans].getElementsByClassName('mark')[0], '✓ せいかい'); }
      else { for (i = 0; i < ans.length; i++) { addCls(nodes[ans[i]], 'right'); } }
      gotRight(q);
      return;
    }
    if (q.kind === 'choose') { addCls(nodes[ans], 'wrong'); setText(nodes[ans].getElementsByClassName('mark')[0], '！ ちがう'); }
    if (!q.retry && !q.extra) { firstMiss(q, 'おしい！ '); return; }   /* いくつか えらぶ 型は えらんだ しるしを のこす */
    if (q.kind !== 'choose') { clearPicks(); }
    G.tries++; G.streak = 0;
    revealAnswer(q, '');
  }
  /* もう いちど でも まちがえた＝解き方つきの 答え */
  function revealAnswer(q, head) {
    var nodes = choiceNodes(), i, k;
    G.done = true; stopTimer();
    WH.snd.play('kotae');
    if (q.kind === 'choose') { addCls(nodes[q.answerIndex], 'right'); setText(nodes[q.answerIndex].getElementsByClassName('mark')[0], '✓ こたえ'); }
    else if (q.kind === 'pair') { for (k = 0; k < 2; k++) { if (!G.pk.ok[k]) { delCls(nodes[q.parts[k].answerIndex], 'wrong'); addCls(nodes[q.parts[k].answerIndex], 'right'); setText(markEl(nodes[q.parts[k].answerIndex]), q.parts[k].mark + ' こたえ'); } } }
    else if (q.kind === 'order') { for (i = 0; i < q.answerOrder.length; i++) { addCls(nodes[q.answerOrder[i]], 'right'); setText(nodes[q.answerOrder[i]].getElementsByClassName('mark')[0], String(i + 1)); } }
    else { for (k = 0; k < q.answerSets[0].length; k++) { addCls(nodes[q.answerSets[0][k]], 'right'); setText(nodes[q.answerSets[0][k]].getElementsByClassName('mark')[0], '○'); } }
    setText(el('msg'), head + 'こたえは これ。' + WH.whyText(q));
    msgCls('msg warn');
    el('next-btn').style.display = 'inline-block';
    afterQuestion(q, false);
  }
  function gotRight(q) {
    var fr = (G.tries === 0) ? 2 : 1, bonus = '', nodes, k;
    G.done = true; stopTimer();
    if (q.kind === 'pair') { nodes = choiceNodes(); for (k = 0; k < 2; k++) { addCls(nodes[q.parts[k].answerIndex], 'right'); setText(markEl(nodes[q.parts[k].answerIndex]), q.parts[k].mark + ' せいかい'); } }
    if (!q.extra) { G.ok++; }   /* はさんだ にた もんだい は 数えない */
    if (G.tries === 0) { G.streak++; if (!q.extra) { G.firstOk++; } } else { G.streak = 0; }
    if (G.streak >= 3) { fr += 1; bonus = '（3もん れんぞく！ ＋1）'; WH.snd.play('combo'); } else { WH.snd.play(G.tries === 0 ? 'ok' : 'ok2'); }
    if (G.expNow === 2) { fr += 1; bonus += '（わけを はなせた ＋1）'; }
    G.fruits += fr;
    setText(el('msg'), 'せいかい！ ' + (G.tries === 0 ? WH.praise() + '。' : 'なおせたね。' + WH.whyText(q) + '。') + 'みのり ' + fr + 'こ ' + bonus);
    msgCls('msg good');
    el('next-btn').style.display = 'inline-block';
    afterQuestion(q, true);
    sparkleRight();
  }
  function afterQuestion(q, right) {
    /* ひとりで＝おうちの ひとへの はし（K25） */
    if (!sensei() && right && G.tries === 0) { setText(el('msg'), el('msg').textContent + ' おうちの ひとに「どうして そう おもった？」を はなして みよう'); }
    fitMsg();
  }


  /* ================= どうして？（せんせいと＝わけを はなす） ================= */
  function showWhy(q) {
    G.why = true;
    setText(el('why-ask'), WH.WHY_ASK[WH.ri(2)]);
    showEl('why-box', true); showEl('frame-box', false); showEl('why-said', false); showEl('why-btns', true); showEl('why-undo', q.kind !== 'open');
    setText(el('msg'), q.kind === 'open' ? 'はなせたかな？ おとなが えらんでね' : 'わけを はなしたら、おとなが えらんでね');
    msgCls('msg');
    WH.snd.play('hanashi');
  }
  /* おとなの 代理タップの やりなおし＝こたえを 取り消して えらびなおす（こたえた 回数には 数えない） */
  function undoWhy() {
    var q = G.qs[G.idx];
    if (!G.why || q.kind === 'open') { return; }
    G.why = false; G.pending = null; G.frameShown = false;
    showEl('why-box', false); showEl('frame-box', false);
    clearPicks();
    setText(el('msg'), 'もう いちど えらんでね'); msgCls('msg');
    if (G.read) { startTimer(WH.timeFor(q)); }
  }
  function rateWhy(exp) {
    var q = G.qs[G.idx];
    if (!G.why) { return; }
    if (exp === 1 && !G.frameShown) {
      /* てつだって＝いいかたの かたを 見せ、まねして いえたら 1 */
      G.frameShown = true;
      setText(el('frame-text'), WH.frameText(q));
      showEl('frame-box', true); showEl('why-btns', false); showEl('why-said', true);
      WH.snd.say(WH.frameSay(q));   /* きいて まる の こえ（こえの 一覧に ある 文） */
      return;
    }
    G.expNow = exp; G.frameShown = false;
    if (exp === 2) { G.exp++; }
    G.why = false; G.whyDone = true;
    showEl('why-box', false); showEl('frame-box', false);
    if (q.kind === 'open') {
      G.done = true; G.ok++; G.firstOk++;
      G.fruits += (exp === 2 ? 2 : (exp === 1 ? 1 : 0));
      setText(el('msg'), (exp === 2 ? 'よく はなせたね。みのり 2こ' : (exp === 1 ? 'かたを つかって いえたね。みのり 1こ' : 'つぎは かたを つかって みよう')) + '。たとえば：' + WH.whyText(q));
      msgCls('msg good');
      WH.snd.play(exp === 2 ? 'ok' : 'ok2');
      el('next-btn').style.display = 'inline-block';
      fitMsg();
      if (exp > 0 && ku('sparkle')) { global.KU.sparkle(el('msg')); }
      return;
    }
    evaluate(q, G.pending);
  }

  function onNext() {
    G.whyDone = false; G.frameShown = false; G.expNow = null;
    G.idx++;
    if (G.idx >= G.qs.length) { finishRound(); return; }
    renderQuestion();
  }

  /* ================= けっか ================= */
  var lastRes = null;
  function finishRound() {
    var events, i, lines = [], stars = '', visitor = null, st, newLv, gname;
    if (G.gid === 'mix') { st = S.mix; gname = 'まぜまぜ'; }
    else { st = S.g[G.gid]; gname = WH.genreById(G.gid).name; }
    st.rounds++; st.q += G.planned; st.ok += G.ok; st.exp = (st.exp || 0) + G.exp;
    if (G.gid !== 'mix') {
      newLv = WH.nextLevel(st.level, G.firstOk, G.planned);
      if (newLv > st.level) { lines.push(gname + ' が「' + WH.LEVEL_NAME[newLv] + '」に あがった！'); }
      if (newLv < st.level) { lines.push('つぎは「' + WH.LEVEL_NAME[newLv] + '」で れんしゅう'); }
      st.level = newLv;
    }
    events = WH.addFruits(S, G.fruits);
    WH.saveState(S);
    for (i = 0; i < events.length; i++) { if (events[i].kind === 'visitor') { zlSync(); break; } }   /* 手に いれた ときに その虫を 送る（届かなければ 次に 開いた とき） */
    for (i = 0; i < G.planned; i++) { stars += (i < G.firstOk) ? '★' : (i < G.ok ? '☆' : '・'); }
    setText(el('res-title'), G.ok === G.planned ? 'ぜんぶ せいかい！' : 'おつかれさま！');
    el('res-again').style.display = (G.gid === 'mix') ? '' : 'none';   /* 同じ 型を つづけて えらばない＝もういちど は まぜまぜ の ときだけ（しげ指示 12/19） */
    setText(el('res-score'), gname + '：' + G.planned + 'もんちゅう ' + G.ok + 'もん せいかい' + (sensei() ? '・わけを はなせた ' + G.exp + 'もん' : ''));
    setText(el('res-stars'), stars);
    if (ku('stars')) { global.KU.stars(el('res-stars'), G.firstOk, G.ok, G.planned); }   /* 字は 同じ ★☆・。1つずつ 出す */
    setText(el('res-fruits'), 'みのり ＋' + G.fruits + 'こ（ぜんぶで ' + S.total + 'こ）');
    for (i = 0; i < events.length; i++) {
      if (events[i].kind === 'stage') { lines.push(WH.STAGE_NAME[events[i].stage] + ' に なった！'); }
      if (events[i].kind === 'visitor') { visitor = events[i].id; lines.push(WH.picById(events[i].id).name + ' が うまれた！ ずかんに はいったよ'); }
      if (events[i].kind === 'lap') { lines.push('ぜんぶの むしが そろった！ ' + events[i].lap + 'しゅうめ'); }
    }
    WH.snd.play(G.ok === G.planned ? 'perfect' : 'round');
    if (visitor || events.length) { WH.snd.play('grow', G.ok === G.planned ? 1.5 : 1.1); }
    if (lines.length === 0) { lines.push(WH.STAGE_NAME[WH.stageOf(S.cFruits)] + ' が そだっているよ（せいちゅうまで あと ' + (WH.GROW[3] - S.cFruits) + 'こ）'); }
    setText(el('res-events'), lines.join(' ／ '));
    /* おとなへの ひとこと（K25）＝つぎに きく ことば */
    setText(el('res-bridge'), sensei() ? 'おとなの ひとへ：こたえが あっていても「どうして そう おもったの？」と ききましょう。かたは「ほかのは みんな ○○ だけど…」' : 'おうちの ひとに、1もんだけ「どうして そう おもった？」を はなして みよう');
    el('res-card').className = 'res' + (visitor ? ' born' : '');
    sizeCanvas(el('res-tree'), visitor ? 200 : 150, visitor ? 200 : 150);
    lastRes = visitor ? { stage: 3, id: visitor, pic: true } : { stage: WH.stageOf(S.cFruits), id: WH.nextPicId(S), pic: false };
    if (lastRes.pic) { WH.paintPic(el('res-tree'), lastRes.id); } else { WH.paintStage(el('res-tree'), lastRes.stage, lastRes.id); }
    if (ku('meter')) { global.KU.meter(el('res-meter'), visitor ? 1 : S.cFruits / WH.GROW[3], visitor ? 'うまれた！' : 'みのり ' + Math.min(S.cFruits, WH.GROW[3]) + '／' + WH.GROW[3]); }
    stopTimer(); WH.snd.hush();
    show('result');
    if (visitor && ku('confetti')) { global.KU.confetti(); }   /* 大きな 達成（うまれた）だけ 紙ふぶき（K27） */
  }

  /* ================= ずかん（うまれた むし） ================= */
  /* v9＝108ひき。1がめんに 入らないので なかま（ZL.CATS の 5つ）で きりかえる。Z.cat＝いまの なかま（'' は はじめの なかま） */
  var Z = { cat: '', all: false };
  function zCats() { try { if (global.ZL && global.ZL.CATS && global.ZL.CATS.length && global.ZL.catOf) { return global.ZL.CATS; } } catch (e) { /* 部品が 無ければ きりかえ なし */ } return null; }
  /* なかまの ボタン＝なまえ と「もっている かず／その なかまの かず」。ボタンは 1回だけ 作り、あとは 字と しるしだけ 書きかえる */
  function renderCats(cats, list) {
    var box = el('zukan-cats'), i, k, b, n, m, bs;
    if (!box) { return; }
    if (!cats) { box.innerHTML = ''; return; }
    bs = box.getElementsByTagName('button');
    if (bs.length !== cats.length) {
      box.innerHTML = '';
      for (i = 0; i < cats.length; i++) { b = doc.createElement('button'); b.className = 'ztab'; b.setAttribute('data-c', cats[i][0]); box.appendChild(b); }
      bs = box.getElementsByTagName('button');
    }
    for (i = 0; i < cats.length; i++) {
      n = 0; m = 0;
      for (k = 0; k < list.length; k++) { if (global.ZL.catOf(list[k].id) === cats[i][0]) { m++; if (zGot(list[k].id)) { n++; } } }
      setText(bs[i], cats[i][1] + ' ' + n + '／' + m);
      if (cats[i][0] === Z.cat) { addCls(bs[i], 'now'); } else { delCls(bs[i], 'now'); }
    }
  }
  function onCat(ev) {
    var t = ev.target || ev.srcElement, n = 0, c;
    while (t && n < 3) {
      c = t.getAttribute ? t.getAttribute('data-c') : null;
      if (c) { closeBig(); Z.cat = c; renderZukan(); return; }
      t = t.parentNode; n++;
    }
  }
  function renderZukan() {
    var box = el('zukan-list'), i, pic, card, got, cv, list = WH.zAll(), cats = zCats(), okCat = false, sz;
    if (cats) { for (i = 0; i < cats.length; i++) { if (cats[i][0] === Z.cat) { okCat = true; } } if (!okCat) { Z.cat = cats[0][0]; } }
    /* iPad よこおき＝9れつ×4だん（64px の え）。ほかの むきは 今までの 大きさ */
    sz = (global.innerWidth >= 900 && global.innerWidth > global.innerHeight) ? 64 : 120;
    renderCats(cats, list);
    box.innerHTML = '';
    for (i = 0; i < list.length; i++) {
      pic = list[i];
      if (cats && global.ZL.catOf(pic.id) !== Z.cat) { continue; }
      got = zGot(pic.id);
      if (Z.all && !got) { got = 1; }
      /* もっている 1ぴき＝ボタン（タップで おおきな え＋かいせつ）。まだの わくは ひらかない（K9＝予告で つらない） */
      card = doc.createElement(got ? 'button' : 'div'); card.className = 'zcard' + (got ? '' : ' none');
      if (got) { card.setAttribute('data-z', String(i)); card.onclick = openBig; }
      cv = doc.createElement('canvas'); sizeCanvas(cv, sz, sz); card.appendChild(cv);
      card.appendChild(doc.createElement('div')).textContent = got ? pic.name + (got > 1 ? ' ×' + got : '') : '？？？';
      box.appendChild(card);
      if (got) { WH.paintPic(cv, pic.id); } else { WH.paintStage(cv, 0, pic.id); }
    }
    setText(el('zukan-page'), Z.all ? 'ぜんぶ みる' : 'ぜんぶで ' + zCount() + '／' + list.length + ' ひき');
  }
  /* ずかんの おおきな え＋かいせつ（しげ指示 12/9「押したら説明が出るように」）＝なまえ と かいせつ 3ぎょう。
     かいせつは 共通の 部品（ZL.descOf＝6本 同じ文）。部品が 無い ときは なまえ だけ */
  var BIG = { id: null };
  function openBig() {
    var pic = WH.zAll()[parseInt(this.getAttribute('data-z'), 10)], tx = el('zb-text'), i, p, d = [];
    if (!pic) { return; }
    try { if (global.ZL && global.ZL.descOf) { d = global.ZL.descOf(pic.id); } } catch (e) { d = []; }
    setText(el('zb-name'), pic.name);
    tx.innerHTML = '';
    for (i = 0; i < d.length; i++) { p = doc.createElement('p'); p.textContent = '・' + d[i]; tx.appendChild(p); }
    el('zukan-big').style.display = 'block';   /* さきに 出す＝絵の 大きさを 画面で 決める ため */
    BIG.id = pic.id; paintBig();
  }
  function paintBig() {
    var cv = el('zb-cv'), id = BIG.id;
    if (!id || el('zukan-big').style.display !== 'block') { return; }
    try { sizeCanvas(cv, 300, 300); WH.paintPic(cv, id); } catch (e) { /* 絵が かけなくても 文は 出す */ }
  }
  function closeBig() { el('zukan-big').style.display = 'none'; BIG.id = null; }
  WH.onImgReady = function () {
    paintBig();   /* 大きな 絵が 出ている ときも 描き直す */
    if (screen === 'zukan') { renderZukan(); }
    else if (screen === 'result' && lastRes && lastRes.pic) { WH.paintPic(el('res-tree'), lastRes.id); }
    else if (screen === 'home') { renderHome(); }
  };

  /* ================= おとなのひと ================= */
  function renderGrown() {
    var t = el('grown-table'), i, rows = '', g, st;
    el('grown-name').value = S.name || '';
    el('grown-per').value = String(S.perRound);
    el('grown-mode').value = S.mode;
    el('grown-snd').value = (S.sound === false) ? 'off' : 'on';
    el('grown-voice').value = (S.voice === false) ? 'off' : 'on';
    el('grown-zl').value = (S.zlOn === true) ? 'on' : 'auto';
    for (i = 0; i < WH.GENRES.length; i++) {
      g = WH.GENRES[i]; st = S.g[g.id];
      rows += '<tr><td>' + g.name + '</td><td>' + WH.LEVEL_NAME[st.level] + '</td><td>' + st.rounds + '</td><td>' + st.q + '</td><td>' + st.ok + '</td><td>' + (st.exp || 0) + '</td></tr>';
    }
    rows += '<tr><td>まぜまぜ</td><td>−</td><td>' + S.mix.rounds + '</td><td>' + S.mix.q + '</td><td>' + S.mix.ok + '</td><td>' + (S.mix.exp || 0) + '</td></tr>';
    t.innerHTML = '<tr><th>かた</th><th>レベル</th><th>かい</th><th>もん</th><th>せいかい</th><th>わけ</th></tr>' + rows;
    setText(el('grown-ver'), verText());
    if (refetch || WH.saveBlocked) { setText(el('grown-ver'), el('grown-ver').textContent + '・きろくを よみなおした ' + refetch + 'かい・うわがきを とめた ' + (WH.saveBlocked || 0) + 'かい'); }
    setText(el('grown-off'), offText());
    el('reset-2').style.display = 'none';
  }
  function verText() { return 'v' + WH.APP_VERSION + '・みのり ' + S.total + '・ずかん ' + zCount() + '／' + WH.zAll().length + '・ずかんの つながり ' + (global.ZL ? global.ZL.stat : 'なし'); }
  var holdTimer = null;
  function holdStart() { holdTimer = global.setTimeout(function () { holdTimer = null; renderGrown(); show('grown'); zlSync(); }, 1200); }
  /* ずかんの つながり（zlink.js・6本 共通）＝自分で 見つけた 虫を 送り、ほかの アプリの 虫を 控え（S.zl）に 受け取る。失敗しても 止まらない */
  function zlSync() {
    try {
      if (!global.ZL) { return; }
      global.ZL.sync({ app: WH.ZL_APP, mine: S.zukan || [], copy: S.zl || null, on: S.zlOn === true,
        ua: global.navigator ? global.navigator.userAgent : '',
        save: function (c) { S.zl = c; WH.saveState(S); },
        /* 大人の 画面は 版の 行だけ 書き直す（入れかけの 設定を 記録の 値で 上書きしない） */
        done: function () { try { if (screen === 'grown') { setText(el('grown-ver'), verText()); } else if (screen === 'zukan') { renderZukan(); } else if (screen === 'home') { renderHome(); } } catch (e1) { /* 描けなくても */ } } });
    } catch (e) { /* なくても あそべる */ }
  }
  /* ずかんで 色に なるか＝自分で 見つけた（回数）か、ほかの アプリで 見つけた 控え（1） */
  function zGot(id) {
    var c, n = 0;
    for (c = 0; c < (S.zukan || []).length; c++) { if (S.zukan[c] === id) { n++; } }
    try { if (!n && global.ZL && global.ZL.has(S.zl, id)) { n = 1; } } catch (e) { /* 控えが 読めなくても */ }
    return n;
  }
  function zCount() { var i, n = 0, a = WH.zAll(); for (i = 0; i < a.length; i++) { if (zGot(a[i].id)) { n++; } } return n; }
  /* はじめの がめんの「ずかん N ひき」＝自分の 回数（2しゅうめも 数える）＋ほかの アプリだけで 見つけた 虫（へらない） */
  function zTotal() {
    var i, c, mine, n = (S.zukan || []).length, a = WH.zAll();
    for (i = 0; i < a.length; i++) {
      mine = false; for (c = 0; c < n; c++) { if (S.zukan[c] === a[i].id) { mine = true; break; } }
      if (!mine && zGot(a[i].id)) { n++; }
    }
    return n;
  }
  function holdEnd() { if (holdTimer) { global.clearTimeout(holdTimer); holdTimer = null; } }

  /* ================= 版の 取りなおし ================= */
  function tidyUrl() {
    if (!global.history || !global.history.replaceState) { return; }
    if (global.location.search.indexOf('v=') < 0) { return; }
    try { global.history.replaceState(null, '', global.location.pathname); } catch (e) { /* 見ためだけ */ }
  }
  function bootOk() { try { if (global.KU && global.KU.bootOk) { global.KU.bootOk(); } } catch (e) { /* おおいは 8秒で 自分で 消える */ } }
  function checkUpdate() {
    var x;
    if (!global.XMLHttpRequest) { bootOk(); return; }
    try { x = new global.XMLHttpRequest(); } catch (e) { bootOk(); return; }
    try { x.open('GET', 'version.txt?t=' + (new Date()).getTime(), true); } catch (e2) { bootOk(); return; }
    x.onreadystatechange = function () {
      var v;
      if (x.readyState !== 4) { return; }
      if (x.status !== 200) { bootOk(); return; }
      v = parseInt(String(x.responseText).replace(/[^0-9]/g, ''), 10);
      if (!(v > WH.APP_VERSION) || screen !== 'home' || !global.KU || !global.KU.bootGo) { bootOk(); return; }
      /* 新しい 版＝おおいの まま 入れかえる（30秒の くりかえし止め・しまう しくみの とちゅうは 待つ＝KIDUI の D12） */
      global.KU.bootGo(v, WH.UPD_KEY);
    };
    try { x.send(null); } catch (e5) { bootOk(); }
  }
  var cacheReady = false;
  function reloadIfIdle() { if (!cacheReady || screen !== 'home') { return; } cacheReady = false; global.location.reload(); }
  /* 通信なしの じゅんび（K16）＝端末へ しまえたかを おとなのひと に出す。パソコンでは確かめられない（今のブラウザに しくみが無い）ので、実機で見る入口 */
  var OFF_NAME = ['まだ しまっていない', 'しまいおわり＝つうしん なしで ひらける', 'たしかめている', 'しまっている とちゅう', 'あたらしい はんを しまいおわり＝はじめの がめんで いれかわる', 'いちらんが みつからない'];
  var off = { err: false, loaded: 0, total: 0 };
  function offText() {
    var ac = global.applicationCache, st = -1;
    if (!ac) { return 'つうしん なしの じゅんび：この たんまつに しまう しくみが ない'; }
    try { st = ac.status; } catch (e) { st = -1; }
    return 'つうしん なしの じゅんび：' + (OFF_NAME[st] || 'わからない') + (st === 3 && off.total ? '（' + off.loaded + '／' + off.total + '）' : '') + (off.err ? '・しまえなかった（つうしんか ようりょう）。つうしんの ある ところで ひらきなおす' : '');
  }
  function showOff() { if (screen === 'grown') { setText(el('grown-off'), offText()); } }
  WH.offText = offText;
  /* きろくの よみなおし（12/21 しげ「再起動したときに レベルが リセットされて やさしい に なっている ことが ある。再度起動すると もとに 戻る」）。
     原因は 実機で 未確定（推測＝開いた しゅんかんに 端末の 記録が まだ 読めず、はじめの 記録で 始まった）。
     そこで 開いて 少し あと・画面に もどった とき・あそびを 始める ときに 読みなおし、保存の 時刻が 新しい 記録なら そちらへ 切りかえる */
  var refetch = 0;
  function freshen() {
    var s2 = null;
    if (screen !== 'home') { return; }
    try { s2 = WH.loadState(); } catch (e) { return; }
    if (!s2 || !((s2.saved || 0) > (S.saved || 0) || (!S.saved && (s2.total || 0) > (S.total || 0)))) { return; }
    S = s2; refetch++; renderHome();
  }
  function watchCache() {
    var ac = global.applicationCache;
    if (!ac || !ac.addEventListener) { return; }
    ac.addEventListener('updateready', function () { try { ac.swapCache(); } catch (e) { /* つぎに */ } cacheReady = true; reloadIfIdle(); showOff(); }, false);
    ac.addEventListener('progress', function (ev) { off.err = false; off.loaded = ev && ev.loaded ? ev.loaded : off.loaded + 1; off.total = ev && ev.total ? ev.total : off.total; showOff(); }, false);
    ac.addEventListener('error', function () { off.err = true; showOff(); }, false);
    ac.addEventListener('cached', function () { off.err = false; showOff(); }, false);
    ac.addEventListener('noupdate', function () { off.err = false; showOff(); }, false);
  }

  /* ================= 押した 手ごたえ（K26） ================= */
  function inAdult(n) { var k = 0; while (n && k < 12) { if (n.id === 'scr-grown') { return true; } n = n.parentNode; k++; } return false; }
  function pressTarget(n) {
    var k = 0;
    while (n && k < 5) {
      if (n.tagName === 'BUTTON' || hasCls(n, 'choice')) {
        if (n.id === 'grown-btn' || inAdult(n)) { return null; }
        return n;
      }
      n = n.parentNode; k++;
    }
    return null;
  }
  var pressed = null;
  function pressOn(ev) { var n = pressTarget(ev.target); if (pressed && pressed !== n) { delCls(pressed, 'press'); } pressed = n; if (n) { addCls(n, 'press'); } }
  function pressOff() { if (pressed) { delCls(pressed, 'press'); pressed = null; } }
  function bindPress() {
    doc.addEventListener('touchstart', function (ev) { try { pressOn(ev); } catch (e) { /* 見た目だけ */ } }, false);
    doc.addEventListener('touchend', function () { try { pressOff(); } catch (e) { /* 見た目だけ */ } }, false);
    doc.addEventListener('touchcancel', function () { try { pressOff(); } catch (e) { /* 見た目だけ */ } }, false);
    doc.addEventListener('click', function () { try { pressOff(); } catch (e) { /* 見た目だけ */ } }, true);
    doc.addEventListener('gesturestart', function (ev) { ev.preventDefault(); }, false);
  }

  /* ================= 音の ためし（おとなのひと） ================= */
  function sndStatus() {
    var c = WH.snd.ctx, k = WH.snd.keep;
    return 'おと: ' + (c ? (c.state || 'ふめい') : 'なし') + '・むおんの ループ: ' + (k ? (k.paused ? 'とまっている' : 'あり') : 'なし');
  }
  function sndTest() {
    var was = WH.snd.on, okd;
    WH.snd.on = true; WH.snd.unlock();
    okd = WH.snd.play('ok');
    WH.snd.on = was;
    setText(el('grown-snd-res'), (okd ? 'ならしました（' : 'おとの しくみが つくれません（') + sndStatus() + '）');
    global.setTimeout(function () { setText(el('grown-snd-res'), (okd ? 'ならしました（' : 'おとの しくみが つくれません（') + sndStatus() + '）'); }, 500);
  }

  /* ================= 押したときの 受けとり ================= */
  function init() {
    var gb = el('grown-btn');
    el('genre-list').addEventListener('click', function (ev) {
      var t = ev.target, n = 0;
      while (t && n < 4) { if (t.getAttribute && t.getAttribute('data-g')) { if (t.getAttribute('data-rest')) { WH.snd.play('oshii'); return; } startRound(t.getAttribute('data-g')); return; } t = t.parentNode; n++; }
    }, false);
    on('mode-hitori', function () { S.mode = 'hitori'; WH.saveState(S); renderHome(); });
    on('mode-sensei', function () { S.mode = 'sensei'; WH.saveState(S); renderHome(); });
    on('ready-go', beginFromReady);
    on('ready-back', function () { renderHome(); show('home'); });
    on('zukan-btn', function () { Z.cat = ''; Z.all = false; renderZukan(); show('zukan'); });
    on('zukan-cats', onCat);
    on('grown-zukan-all', function () { Z.cat = ''; Z.all = true; renderZukan(); show('zukan'); });
    WH.preloadZukan();
    on('zukan-back', function () { closeBig(); Z.all = false; renderHome(); show('home'); });
    on('zb-close', closeBig);
    el('zukan-big').onclick = function (ev) { if ((ev.target || ev.srcElement) === el('zukan-big')) { closeBig(); } };   /* まわりの くらい ところを タップ＝とじる */
    on('play-back', function () { stopTimer(); WH.snd.hush(); renderHome(); show('home'); });
    on('next-btn', onNext);
    on('say-btn', function () { WH.snd.say(WH.questionText(G.qs[G.idx])); });
    on('sensei-read', senseiRead);
    on('sensei-again', senseiAgain);
    on('open-done', function () { var q = G.qs[G.idx]; if (G.done || G.why) { return; } stopTimer(); showWhy(q); });
    on('why-ok', function () { rateWhy(2); });
    on('why-help', function () { rateWhy(1); });
    on('why-no', function () { rateWhy(0); });
    on('why-said-ok', function () { rateWhy(1); });
    on('why-said-no', function () { rateWhy(0); });
    on('why-undo', undoWhy);
    on('res-again', function () { startRound(G.gid); });
    on('res-home', function () { renderHome(); show('home'); });
    el('choices').addEventListener('click', function (ev) {
      var t = ev.target, n = 0;
      while (t && n < 5) { if (t.getAttribute && t.getAttribute('data-i') !== null) { if (!AG.held()) { onChoice(parseInt(t.getAttribute('data-i'), 10)); } return; } t = t.parentNode; n++; }
    }, false);
    gb.addEventListener('touchstart', function (ev) { ev.preventDefault(); holdStart(); }, false);
    gb.addEventListener('touchend', holdEnd, false); gb.addEventListener('touchcancel', holdEnd, false);
    gb.addEventListener('mousedown', holdStart, false); gb.addEventListener('mouseup', holdEnd, false); gb.addEventListener('mouseleave', holdEnd, false);
    on('grown-back', function () { renderHome(); show('home'); });
    on('grown-save', function () {
      S.name = String(el('grown-name').value || '').slice(0, 8);
      S.perRound = parseInt(el('grown-per').value, 10) === 8 ? 8 : 5;
      S.mode = el('grown-mode').value === 'hitori' ? 'hitori' : 'sensei';
      S.sound = el('grown-snd').value !== 'off'; S.voice = el('grown-voice').value !== 'off';
      WH.snd.on = S.sound; WH.snd.voice = S.voice;
      if (!S.sound && WH.snd.keep) { try { WH.snd.keep.pause(); } catch (e) { /* なくても */ } }
      S.zlOn = el('grown-zl').value === 'on';
      WH.saveState(S); renderHome(); show('home'); zlSync();
    });
    on('reset-1', function () { el('reset-2').style.display = 'inline-block'; });
    on('reset-2', function () {
      var keep = { name: S.name, perRound: S.perRound, sound: S.sound, voice: S.voice, mode: S.mode, zlOn: S.zlOn };
      S = WH.freshState(); S.saved = (new Date()).getTime(); S.name = keep.name; S.perRound = keep.perRound; S.sound = keep.sound; S.voice = keep.voice; S.mode = keep.mode;
      if (keep.zlOn === true) { S.zlOn = true; }   /* ずかんの つながりの 設定は 子の きろくでは ない＝のこす */
      WH.saveState(S); renderGrown(); setText(el('grown-ver'), 'きろくを けしました');
    });
    global.addEventListener('resize', function () {
      if (screen === 'play' && G) { if (WH.hasStem(G.qs[G.idx])) { WH.paintStem(G.qs[G.idx], el('q-stem'), G.hint); } paintChoices(); fitMsg(); }
      if (screen === 'home') { renderHome(); }
      if (screen === 'zukan') { renderZukan(); }
    }, false);
    WH.snd.on = (S.sound !== false); WH.snd.voice = (S.voice !== false);
    on('grown-snd-test', sndTest);
    bindPress();
    if (ku('decorate')) { global.KU.decorate(); }   /* ボタンの 絵（data-ic）。字は 変えない */
    doc.addEventListener('visibilitychange', function () { if (doc.hidden && WH.snd.keep) { try { WH.snd.keep.pause(); } catch (e) { /* つぎの タッチで もどる */ } } }, false);
    doc.addEventListener('touchend', function () { WH.snd.unlock(); }, false);
    doc.addEventListener('click', function (ev) { WH.snd.unlock(); if (ev.target && ev.target.tagName === 'BUTTON') { WH.snd.play('tap'); } }, false);
    tidyUrl();
    watchCache();
    global.setTimeout(freshen, 700); global.setTimeout(freshen, 2500); global.setTimeout(freshen, 6000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) { freshen(); } }, false);
    global.addEventListener('pageshow', function () { freshen(); }, false);
    renderHome();
    show('home');
    zlSync();   /* ずかんの つながり＝開いた とき 1回（つながない 端末では 何も しない） */
  }
  /* 試験用＝画面を 直接 うごかす 入口 */
  WH.ui = { choiceNodes: choiceNodes, startRound: startRound, begin: beginFromReady, state: function () { return S; }, round: function () { return G; }, onChoice: onChoice, rateWhy: rateWhy, senseiRead: senseiRead,
    timer: function () { return TM; }, setTimer: function (on) { TM.on = !!on; if (!on) { stopTimer(); el('tbar').style.display = 'none'; } }, timeout: onTimeout, screen: function () { return screen; },
    setMode: function (m) { S.mode = m; }, selfTest: uiSelfTest,
    /* いまの 問題を q に さしかえて 出しなおす（試験・撮影用） */
    forceQuestion: function (q) { G.qs[G.idx] = q; if (sensei()) { G.read = false; } renderQuestion(); } };

  /* ================= 自己点検（画面の 部品・tools/test.html が 無音の複製の 中で よぶ） ================= */
  function fire(n, type) { var ev = doc.createEvent('Event'); ev.initEvent(type, true, true); n.dispatchEvent(ev); }
  function uiSelfTest() {
    var pass = 0, fail = 0, lines = [], i, n, all, targets = [], skipped = [], bad = [], nBtn = 0, nCard = 0, scr0, idx0, dur, band, raw, t1, t2, shown0, q, wrong, k, keysOk, at, planned, nodes, k0, w0, w1;
    function markOf(node) { return node.getElementsByClassName('mark')[0].textContent; }
    function ok(cond, label) { if (cond) { pass++; } else { fail++; lines.push('FAIL ' + label); } }
    function wrongIdx(qq) { var w = []; for (k = 0; k < qq.choices.length; k++) { if (k !== qq.answerIndex) { w.push(k); } } return w; }
    TM.on = false; stopTimer(); AG.gate = false; AG.until = 0;
    WH.seed(11);
    /* K34 こえ（v11）＝問題文は 画面に 出さず、きいて まる の こえ（KV）で 読む。表に 無い 文は 0。せんせいと は おとなが よむ（こえは 出さない） */
    (function () {
      var KV = global.KV, c0, rest, g0, gi, nq = 0, nmiss = 0, boxBad = 0;
      S.mode = 'hitori'; S.lastGenre = ''; renderHome(); show('home');
      S.g.wakeru.level = 2; startRound('wakeru');
      ok(!!KV && KV.last[0] === WH.questionText(G.qs[0]) && el('q-text').offsetHeight === 0, 'K34 こえ もんだいぶんは みせずに こえで よむ（' + (KV ? KV.last[0] : 'KV なし') + '）');
      el('say-btn').click(); ok(!!KV && KV.last[0] === WH.questionText(G.qs[0]) && el('say-btn').textContent.indexOf('もういちど きく') >= 0, 'K34 こえ もういちど きく で もういちど よむ');
      /* ぜんぶの 型・3レベルで 出して、こえの 文が 表に ある・からの わくを 出さない */
      for (gi = 0; gi < WH.GENRES.length; gi++) {
        if (WH.GENRES[gi].open) { continue; }
        for (c0 = 1; c0 <= 3; c0++) {
          S.lastGenre = ''; S.g[WH.GENRES[gi].id].level = c0; startRound(WH.GENRES[gi].id); nq++;
          if (KV && KV.last[0] !== WH.questionText(G.qs[0])) { nmiss++; }
          if (!WH.hasStem(G.qs[0]) && el('q-box').style.display !== 'none') { boxBad++; }
        }
      }
      ok(nmiss === 0 && boxBad === 0, 'K34 こえ ぜんぶの かたで よむ・えの ない もんだいは からの わくを ださない（' + nq + 'かい・よまない ' + nmiss + '・から ' + boxBad + '）');
      c0 = KV ? KV.calls : 0;
      S.mode = 'sensei'; S.lastGenre = ''; S.g.kazoe.level = 1; startRound('kazoe'); beginFromReady();
      ok(!!KV && KV.calls === c0 && el('sensei-text').textContent === WH.questionText(G.qs[0]) && el('sensei-text').style.display !== 'none', 'K34 こえ せんせいと は おとなが よむ（こえは ださない）');
      senseiRead(); onChoice(G.qs[0].answerIndex); rateWhy(1);
      ok(!!KV && KV.calls === c0 + 1 && KV.last[0] === WH.frameSay(G.qs[0]), 'K34 こえ てつだって の おてほんも こえで よむ');
      ok(!!KV && KV.miss.length === 0, 'K34 こえ ひょうに ない ぶん 0（' + (KV ? KV.miss.slice(0, 3).join(' / ') : '') + '）');
      /* K35 同じ 型を つづけて えらばない（しげ指示 12/19・まぜまぜは いつでも） */
      S.mode = 'hitori'; renderHome(); show('home');
      rest = el('genre-list').querySelector('[data-g="kazoe"]');
      ok(!!rest && rest.getAttribute('data-rest') === '1' && el('genre-list').querySelectorAll('[data-rest]').length === 1, 'K35 さっきの かただけ えらべない しるし');
      g0 = G; startRound('kazoe'); ok(G === g0, 'K35 おなじ かたを つづけて はじめない');
      rest.click(); ok(G === g0, 'K35 しるしの タイルを おしても はじまらない');
      startRound('mix'); ok(G.gid === 'mix', 'K35 まぜまぜは いつでも');
      ok(S.lastGenre === '', 'K35 まぜまぜで しるしが きえる');
      startRound('mix'); ok(G.gid === 'mix' && G !== g0, 'K35 まぜまぜは つづけても よい');
      startRound('kazoe'); ok(G.gid === 'kazoe', 'K35 まぜまぜを はさめば おなじ かたも よい');
      startRound('himo'); ok(G.gid === 'himo' && S.lastGenre === 'himo', 'K35 ほかの かたは えらべる');
      G.idx = G.qs.length - 1; G.ok = 0; finishRound(); ok(el('res-again').style.display === 'none', 'K35 けっかの もういちど は かくす（まぜまぜ いがい）');
      startRound('mix'); G.idx = G.qs.length - 1; finishRound(); ok(el('res-again').style.display !== 'none', 'K35 まぜまぜ の けっかは もういちど を だす');
      if (KV) { KV.hush(); KV.hideBand(); }
      S.lastGenre = ''; stopTimer(); renderHome(); show('home');
      lines.push('K34 こえ よんだ かいすう ' + (KV ? KV.calls : 0) + '・ひょうの ぶん ' + (KV ? Object.keys(KV.MAP).length : 0) + '・ひょうに ない ' + (KV ? KV.miss.length : 0));
      lines.push('K35 おなじ かたは つづけて えらべない（まぜまぜは いつでも）');
    })();
    /* K26 押した 手ごたえ＝子どもが 押す ボタン ぜんぶ＋えらぶ カード */
    S.mode = 'hitori'; renderHome(); show('home');
    S.g.himo.level = 1; startRound('himo');
    all = doc.getElementsByTagName('button');
    for (i = 0; i < all.length; i++) { if (pressTarget(all[i]) === all[i]) { targets.push(all[i]); nBtn++; } else { skipped.push(all[i].id || all[i].className); } }
    all = choiceNodes();
    for (i = 0; i < all.length; i++) { if (pressTarget(all[i]) === all[i]) { targets.push(all[i]); nCard++; } }
    scr0 = screen; idx0 = G.idx;
    for (i = 0; i < targets.length; i++) {
      n = targets[i];
      fire(n, 'touchstart'); t1 = hasCls(n, 'press');
      if (i === 0) { dur = String((global.getComputedStyle ? global.getComputedStyle(n, null) : n.style).transitionDuration || ''); }
      fire(n, 'touchend'); t2 = hasCls(n, 'press');
      if (!t1 || t2) { bad.push((n.id || n.className) + (t1 ? '' : ' つかない') + (t2 ? ' のこる' : '')); }
    }
    ok(targets.length >= 25 && nCard >= 2, 'K26 たいしょうの かず（ボタン ' + nBtn + '・カード ' + nCard + '）');
    ok(bad.length === 0, 'K26 touchstart で press・touchend で はずれる（だめ ' + bad.length + '）' + bad.join(' '));
    fire(targets[0], 'touchstart'); fire(targets[0], 'touchcancel'); ok(!hasCls(targets[0], 'press'), 'K26 touchcancel でも はずれる');
    fire(targets[0], 'touchstart'); fire(el('q-text'), 'click'); ok(!hasCls(targets[0], 'press'), 'K26 click でも はずれる');
    ok(dur.indexOf('0.05s') === 0, 'K26 おして 0.1びょう いないに かわる（transition ' + dur + '）');
    ok(pressTarget(el('grown-btn')) === null && pressTarget(el('grown-snd-test')) === null, 'K26 おとなの ながおし・おとなのひと の がめん には つけない');
    renderGrown(); ok(el('grown-off').textContent.indexOf('つうしん なしの じゅんび：') === 0 && WH.offText().length > 9, 'K16 おとなのひと に 通信なしの じゅんび が でる（' + el('grown-off').textContent + '）');
    ok(screen === scr0 && G.idx === idx0 && !G.done, 'K26 touch だけでは しょりが はしらない');
    lines.push('K26 ' + (bad.length === 0 ? 'OK' : 'NG') + ' おした てごたえ ' + targets.length + 'こ（ボタン ' + nBtn + '・カード ' + nCard + '）・つけない ' + skipped.length + 'こ');
    /* K21 まちがえたときの 型（ひとりで）＝その場では えらびなおせない→あとで もう いちど（ヒントつき）→それでも なら こたえ。K23＝同じ 問題が 2問 あと・こたえの 場所が かわる */
    (function () {
      var gi, ids = ['himo', 'kurabe', 'shiso', 'kazoe', 'wakeru', 'kazuhanashi', 'nakama', 'onajie', 'katachi', 'ana'], kinds = {}, moved = 0, tried = 0, lv, n0, rq, guard, near, last, tag;
      function right(x) { var a, z; if (x.kind === 'pair') { onChoice(x.parts[0].answerIndex); onChoice(x.parts[1].answerIndex); return; } if (x.kind === 'choose') { onChoice(x.answerIndex); return; } a = x.kind === 'order' ? x.answerOrder : x.answerSets[0]; for (z = 0; z < a.length; z++) { onChoice(a[z]); } }
      function wrongAll(x) {
        var z, a = [], b = [];
        if (x.kind === 'choose') { onChoice(wrongIdx(x)[0]); return; }
        if (x.kind === 'pair') { for (z = 0; z < x.choices.length; z++) { if (z !== x.parts[0].answerIndex && z !== x.parts[1].answerIndex) { a.push(z); } } if (a.length < 2) { a = [x.parts[1].answerIndex, x.parts[0].answerIndex]; } onChoice(a[0]); onChoice(a[1]); return; }
        if (x.kind === 'order') { a = x.answerOrder.slice().reverse(); for (z = 0; z < a.length; z++) { onChoice(a[z]); } return; }
        /* いくつか えらぶ＝どの こたえの 組でも ない 組を 1つ さがす */
        for (z = 0; z < 200; z++) { b = WH.shuffle(a.concat([0, 1, 2, 3, 4, 5, 6, 7].slice(0, x.choices.length))).slice(0, x.need).sort(function (p, r) { return p - r; }); if (!isRight(x, b)) { break; } }
        for (z = 0; z < b.length; z++) { onChoice(b[z]); }
      }
      function rights() { var z, c = 0, ns = choiceNodes(); for (z = 0; z < ns.length; z++) { if (hasCls(ns[z], 'right')) { c++; } } return c; }
      function keyOf(x) { return x.kind === 'choose' ? x.answerIndex : (x.kind === 'pair' ? x.parts[0].answerIndex : (x.kind === 'order' ? x.answerOrder[0] : x.answerSets[0][0])); }
      function shownAt(ix) { var a = el('choices').getElementsByClassName('choice'), z; for (z = 0; z < a.length; z++) { if (a[z].getAttribute('data-i') === String(ix)) { return z; } } return -1; }
      for (lv = 1; lv <= 3; lv++) { for (gi = 0; gi < ids.length; gi++) {
        S.lastGenre = ''; S.g[ids[gi]].level = lv; startRound(ids[gi]);
        q = G.qs[0]; n0 = G.qs.length; tag = ids[gi] + ' ' + q.kind + ' '; kinds[q.kind] = true;
        wrongAll(q);
        ok(G.done && G.ok === 0 && G.fruits === 0 && rights() === 0 && el('next-btn').style.display !== 'none' && el('msg').textContent === 'おしい！ ' + AG.MSG && el('msg').textContent.indexOf('✕') < 0, 'K21 ' + tag + '1かいめ＝こたえを みせずに つぎへ（' + el('msg').textContent + '）');
        right(q); ok(G.ok === 0 && rights() === 0, 'K21 ' + tag + 'そのばで えらびなおせない');
        at = -1; for (i = 0; i < G.qs.length; i++) { if (G.qs[i].retry) { at = i; } }
        ok(G.qs.length === n0 + 1 && at >= 2 && G.qs[at].choices === q.choices, 'K23 ' + tag + 'おなじ もんだいが ' + at + 'もん あと');
        G.idx = at; renderQuestion(); rq = G.qs[at]; tried++; if (shownAt(keyOf(rq)) !== keyOf(rq)) { moved++; }
        ok(G.hint && el('msg').textContent.indexOf(AG.HEAD + WH.hintText(rq)) === 0, 'K21 ' + tag + 'もう いちど＝ヒントが はじめから');
        if ((gi + lv) % 2) { right(rq); ok(G.done && G.ok === 1 && G.firstOk === 0 && G.fruits === 1 && el('msg').textContent.indexOf('なおせたね。' + WH.whyText(rq)) > 0, 'K21 ' + tag + 'なおせた＝1こ・わけも みせる'); }
        else { wrongAll(rq); ok(G.done && G.ok === 0 && rights() > 0 && el('msg').textContent.indexOf('こたえは これ') === 0 && G.qs.length === n0 + 1, 'K21 ' + tag + 'もう いちども まちがい＝こたえ・もう ふえない'); }
      } }
      ok(moved === tried && kinds.pair && kinds.choose && kinds.multi, 'K23 こたえの ばしょが まえと かわる ' + moved + '／' + tried);
      S.lastGenre = ''; S.g.kazoe.level = 1; startRound('kazoe'); n0 = G.planned; guard = 0; near = 0; last = null;
      while (screen === 'play' && guard < 40) { q = G.qs[G.idx]; if (last && q.retry && q.choices === last.choices) { near++; } last = q; wrongAll(q); onNext(); guard++; }
      ok(screen === 'result' && guard === n0 * 2 && near === 0 && G.ok === 0 && G.fruits === 0, 'K23 ぜんぶ まちがえても おわる（' + guard + 'もん・すぐ つづけて ' + near + '）');
      S.lastGenre = ''; startRound('kazoe'); while (G.idx < n0 - 1) { right(G.qs[G.idx]); onNext(); }
      wrongAll(G.qs[G.idx]); ok(G.qs.length === n0 + 2 && G.qs[n0].extra && G.qs[n0 + 1].retry, 'K23 さいごの まちがい＝あいだに にた もんだい');
      onNext(); right(G.qs[G.idx]); onNext(); right(G.qs[G.idx]); onNext();
      ok(screen === 'result' && G.ok === n0 && G.firstOk === n0 - 1 && el('res-score').textContent.indexOf(n0 + 'もんちゅう ' + n0 + 'もん') > 0, 'K23 けっかは よていの もんだいすう（' + el('res-score').textContent + '）');
      AG.gate = true; AG.hold(el('choices'), 2000, true); ok(AG.held() && el('choices').style.opacity === '0.45', 'K21 ヒントを みる あいだは おせない');
      AG.gate = false; AG.hold(el('choices'), 0, false); ok(!AG.held() && el('choices').style.opacity === '', 'K21 あとは おせる');
      lines.push('K21 OK そのばで えらびなおせない・もう いちど は ヒントつき・2かいめで こたえ（' + tried + 'かい・ばつ なし）');
      lines.push('K23 OK まちがえた もんだいは あとで もう いちど（こたえの ばしょが かわる ' + moved + '／' + tried + '）');
    })();
    /* K21 ふたつ きく（ひとりで）＝片方だけ 合っても 組で まちがい 1回。もう いちど は ○ と △ を 両方 きく */
    S.g.himo.level = 3; S.lastGenre = ''; startRound('himo');   /* v11 から 同じ 型は つづけて えらべない＝ためしでは ときはなす */
    q = WH.makeKind('himo', 3, 'pair'); G.qs[G.idx] = q; renderQuestion();
    planned = G.qs.length; k0 = G.firstOk;
    ok(el('msg').textContent.indexOf('○') >= 0, 'K21 ふたつ きく＝さいしょは ○');
    w0 = -1; w1 = -1; for (i = 0; i < q.choices.length; i++) { if (i !== q.parts[0].answerIndex && i !== q.parts[1].answerIndex) { if (w0 < 0) { w0 = i; } else if (w1 < 0) { w1 = i; } } }
    onChoice(w0);
    ok(G.pk.picks[0] === w0 && el('msg').textContent.indexOf('△') >= 0 && el('msg').textContent.indexOf('ながい') < 0 && el('msg').textContent.indexOf('みじかい') < 0, 'K21 ふたつ きく ○ の あとは △ の しるしだけ（条件の 文は 出さない）');
    onChoice(q.parts[1].answerIndex);
    nodes = choiceNodes();
    ok(G.tries === 1 && G.done && hasCls(nodes[w0], 'wrong') && hasCls(nodes[q.parts[1].answerIndex], 'right') && !hasCls(nodes[q.parts[0].answerIndex], 'right') && el('msg').textContent === 'おしい！ ' + AG.MSG && el('next-btn').style.display !== 'none', 'K21 ふたつ きく 1かいめ＝あった △ に しるし・○ の こたえは みせない・くみで まちがい 1かい');
    at = -1; for (i = G.idx + 1; i < G.qs.length; i++) { if (G.qs[i].retry) { at = i; } }
    ok(at >= G.idx + 2 && at <= G.idx + 3 && G.qs[at].kind === 'pair' && G.qs[at].parts === q.parts && G.qs.length === planned + 1, 'K23 ふたつ きく は 組ごとに もう いちど（' + (at - G.idx) + 'もん あと）');
    G.idx = at; q = G.qs[at]; renderQuestion();
    ok(!G.pk.ok[0] && !G.pk.ok[1] && el('msg').textContent.indexOf('○＝') > 0 && el('msg').textContent.indexOf('△＝') < 0, 'K21 ふたつ きく もう いちど＝○ から りょうほう きく');
    onChoice(w1); ok(el('msg').textContent.indexOf('△＝') > 0, 'K21 ふたつ きく もう いちど＝△ の ヒント');
    onChoice(q.parts[1].answerIndex);
    nodes = choiceNodes();
    ok(G.done === true && hasCls(nodes[q.parts[0].answerIndex], 'right') && markOf(nodes[q.parts[0].answerIndex]).indexOf('○ こたえ') === 0 && G.firstOk === k0 && el('msg').textContent.indexOf('こたえは これ') >= 0, 'K21 ふたつ きく 2かいめ＝○ の こたえ（はじめて正解には 数えない）');
    onNext(); q = WH.makeKind('himo', 3, 'pair'); G.qs[G.idx] = q; renderQuestion(); k0 = G.firstOk;
    onChoice(q.parts[0].answerIndex); onChoice(q.parts[1].answerIndex);
    ok(G.done === true && G.tries === 0 && G.firstOk === k0 + 1 && el('msg').textContent.indexOf('せいかい') === 0, 'K21 ふたつ きく 2つとも あえば 1もん せいかい');
    lines.push('K21 OK ふたつ きく＝くみで 1もん・もう いちど は りょうほう きく・2かいめ その しるしの こたえ');
    lines.push('K23 OK ふたつ きく は 組ごとに もう いちど');
    /* せんせいと＝よんだら 文が かくれる・こたえの まえに「どうして？」・はなせた が きろくに のこる・open は おはなしだけ */
    onNext();
    S.mode = 'sensei'; S.g.nakama.level = 1; startRound('nakama');
    ok(screen === 'ready', 'せんせいと＝はじめる まえに やくそくの がめん');
    beginFromReady();
    q = G.qs[G.idx];
    ok(el('q-text').style.display === 'none' && el('sensei-box').style.display !== 'none' && el('sensei-text').style.display !== 'none' && el('say-btn').style.display === 'none', 'せんせいと＝もんだい文は おとなの おびだけ・よむ ボタン なし');
    senseiRead();
    ok(el('sensei-text').style.display === 'none' && G.read === true, 'せんせいと＝よんだよ で 文が かくれる（1かいで きく）');
    onChoice(wrongIdx(q)[0]);
    ok(G.why === true && el('why-box').style.display !== 'none' && !G.done, 'せんせいと＝せいかいの まえに「どうして？」');
    undoWhy();
    ok(G.why === false && G.pending === null && G.tries === 0 && el('why-box').style.display === 'none' && choiceNodes()[wrongIdx(q)[0]].className.indexOf('picked') < 0, 'やりなおし＝おとなの 代理タップを 取り消せる（こたえた 回数に 数えない）');
    onChoice(q.answerIndex);
    ok(G.why === true, 'やりなおしの あと もう いちど「どうして？」');
    rateWhy(1);
    ok(el('why-said-no').style.display !== 'none' || el('why-said').style.display !== 'none', 'てつだって の あとにも「もうすこし」の 出口が ある');
    ok(el('frame-box').style.display !== 'none' && G.why === true, 'てつだって＝いいかたの かたが 出る');
    rateWhy(1);
    ok(G.done === true && G.ok === 1 && G.expNow === 1, 'かたを つかって いえた＝1');
    onNext(); q = G.qs[G.idx]; senseiRead(); onChoice(q.answerIndex); rateWhy(2);
    ok(G.exp === 1 && G.done === true && el('msg').textContent.indexOf('わけを はなせた') >= 0, 'はなせた＝きろくに のこり みのり ＋1');
    /* おはなし（こたえの ない もんだい）＝せんせいと だけ */
    onNext(); startRound('hanashi'); beginFromReady(); q = G.qs[G.idx];
    ok(q.kind === 'open' && el('open-box').style.display !== 'none' && el('choices').style.display === 'none', 'おはなし＝えらびし なし・はなし おわった ボタン');
    el('open-done').click(); ok(G.why === true, 'おはなし＝はなし おわった → どうして？ の きろく');
    rateWhy(2); ok(G.done === true && G.fruits >= 2, 'おはなし＝はなせた で みのり');
    S.mode = 'hitori'; S.lastGenre = ''; startRound('hanashi'); q = G.qs[G.idx]; ok(q.kind !== 'open', 'ひとりで＝おはなしの 型でも こたえの ある もんだい に なる');
    stopTimer(); renderHome(); show('home'); TM.on = true; AG.gate = true;
    /* ZL＝ずかんの つながり（P10＝パソコンの 検査からは 何も 送らない・控えの 虫は 色・v9＝108ひき・なかま 5つで きりかえ） */
    (function () {
      var keepZl = S.zl, keepZ = S.zukan, keepOn = S.zlOn, a, b, cards, names = '', pg, list = WH.zAll(), tabs, cnt = [], sum = 0, nowN = 0, t1z, t2z, ZLc = global.ZL;
      ok(!!el('grown-zl') && el('grown-zl').options.length === 2 && el('grown-zl').options[0].value === 'auto' && el('grown-zl').options[1].value === 'on', 'ZL おとなのひと に つなぐ の 切りかえ（じどう・この端末も）');
      S.zlOn = false; zlSync();
      ok(doc.querySelectorAll('script[src*="script.google.com"]').length === 0, 'ZL パソコンの 検査からは あつめばへ 何も 送らない（差し込み 0）');
      renderGrown(); ok(el('grown-ver').textContent.indexOf('ずかんの つながり ') > 0 && el('grown-zl').value === 'auto', 'ZL おとなのひと の 版の 行に ずかんの つながり（' + el('grown-ver').textContent + '）');
      S.zukan = [list[0].id]; S.zl = { gen: 0, ids: [list[5].id, 'sakana'] };
      a = zGot(list[5].id); b = zGot(list[6].id);
      ok(a === 1 && b === 0 && zCount() === 3 && list.length === 108, 'ZL ほかの アプリで 見つけた 虫は 色・まだの 虫は たまご・そのほか も 数える（108ひき・' + a + '・' + b + '・' + zCount() + '・' + list.length + '）');
      /* v9＝なかまの きりかえ。はじめは カブトムシ（26）・ぜんぶで 3／108・ボタン 5つ（なまえ と もっている かず／なかまの かず）・いまの なかま だけ now */
      Z.all = false; Z.cat = ''; renderZukan(); show('zukan');
      pg = el('zukan-page').textContent;
      cards = el('zukan-list').getElementsByClassName('zcard');
      tabs = el('zukan-cats').getElementsByTagName('button');
      for (k = 0; k < tabs.length; k++) { if (hasCls(tabs[k], 'now')) { nowN++; } }
      ok(pg.indexOf('3／108') > 0 && cards.length === 26 && cards[5].className === 'zcard' && cards[6].className.indexOf('none') > 0, 'ZL ずかんの 画面＝はじめは カブトムシ 26ひき・ぜんぶで 3／108・控えの 虫は 色（' + pg + '・' + cards.length + '）');
      ok(tabs.length === 5 && nowN === 1 && hasCls(tabs[0], 'now') && tabs[0].textContent === 'カブトムシ 2／26' && tabs[4].textContent === 'そのほか 1／8' && tabs[1].textContent === 'クワガタ 0／35', 'ZL なかまの ボタン 5つ・いまの なかま だけ しるし（' + (tabs[0] && tabs[0].textContent) + '・' + (tabs[4] && tabs[4].textContent) + '・しるし ' + nowN + '）');
      /* 5つの なかまを 順に おす＝26・35・27・12・8（あわせて 108）・おした なかま だけ しるし・1ばんめの わくは その なかまの 1ばんめ */
      for (k = 0; k < tabs.length; k++) {
        tabs[k].click(); cards = el('zukan-list').getElementsByClassName('zcard');
        cnt.push(cards.length); sum += cards.length;
        if (!hasCls(tabs[k], 'now') || el('zukan-cats').getElementsByClassName('now').length !== 1 || Z.cat !== ZLc.CATS[k][0] || cards.length !== ZLc.inCat(ZLc.CATS[k][0]).length) { cnt.push('NG' + k); }
      }
      ok(cnt.join(',') === '26,35,27,12,8' && sum === 108, 'ZL なかま 5つを 順に ひらく＝26・35・27・12・8（' + cnt.join(',') + '・あわせて ' + sum + '）');
      cards = el('zukan-list').getElementsByClassName('zcard');
      for (k = 0; k < cards.length; k++) { names += cards[k].textContent + ','; }
      ok(Z.cat === 'hoka' && names.indexOf('さかな') >= 0 && cards.length === 8, 'ZL そのほか（さかな）が 控えで 色に なる（' + names + '）');
      /* なかまの ボタンにも 押した 手ごたえ（K26 と 同じ しくみ）・おとは ほかの ボタンと 同じ（BUTTON の click） */
      fire(tabs[2], 'touchstart'); t1z = hasCls(tabs[2], 'press'); fire(tabs[2], 'touchend'); t2z = hasCls(tabs[2], 'press');
      ok(pressTarget(tabs[2]) === tabs[2] && t1z && !t2z && tabs[2].tagName === 'BUTTON' && tabs[2].getElementsByTagName('*').length === 0, 'ZL なかまの ボタンも touchstart で press・touchend で はずれる');
      /* おとなの「ぜんぶ みる」＝まだの 虫も ボタン（おして 大きな 絵）。ふだんへ もどすと まだの わくは ボタンで ない */
      Z.all = true; Z.cat = 'kuwagata'; renderZukan();
      a = el('zukan-list').getElementsByTagName('button').length;
      Z.all = false; renderZukan();
      b = el('zukan-list').getElementsByTagName('button').length;
      ok(a === 35 && b === 0 && el('zukan-list').getElementsByClassName('none').length === 35, 'ZL ぜんぶ みる は 35ひき とも ボタン・ふだんは まだの わくは ボタンで ない（' + a + '・' + b + '）');
      ok(zTotal() === 3, 'ZL はじめの がめんの かず＝自分の 1＋控えだけの 2（' + zTotal() + '）');
      /* 全部 けす やりなおしでも つなぐ 設定は のこる */
      S.zlOn = true; el('reset-2').click();
      ok(S.zlOn === true && S.zukan.length === 0 && !S.zl, 'ZL きろくを ぜんぶ けしても つなぐ 設定は のこる');
      S.zl = keepZl; S.zukan = keepZ; S.zlOn = keepOn; WH.saveState(S);
      Z.cat = ''; renderHome(); show('home');
      lines.push('ZL OK がめん＝つなぐ の 切りかえ・版の 行・差し込み ' + doc.querySelectorAll('script[src*="script.google.com"]').length + 'けん・ずかん 108ひき なかま 5つ（' + cnt.join('・') + '）・ぜんぶ けしても つなぐ 設定は のこる');
    })();
    /* K29 きろくの なまえ */
    keysOk = WH.STORE_KEY.indexOf('wake_') === 0 && WH.UPD_KEY.indexOf('wake_') === 0;
    ok(keysOk, 'K29 きろくの なまえが wake_ で はじまる');
    lines.push('K29 ' + (keysOk ? 'OK' : 'NG') + ' きろくの なまえ ' + WH.STORE_KEY + '・' + WH.UPD_KEY + '（clear は check_all が 0けん を みる）');
    /* K30 エラーの 帯 */
    band = el('err-band'); raw = el('err-2');
    shown0 = band ? band.style.display : 'なし';
    ok(!!band && shown0 === 'none', 'K30 ふだんは かくれている（' + shown0 + '）');
    if (band && typeof global.onerror === 'function') {
      global.onerror('K30 わざと おこした エラー', 'http://x/index.html?v=8', 123, 45);
      ok(band.style.display === 'block', 'K30 おびが でる');
      ok(band.textContent.indexOf('ごめんね') >= 0, 'K30 1ぎょうめ ごめんね');
      ok(raw.textContent.indexOf('K30 わざと おこした エラー') >= 0 && raw.textContent.indexOf('index.html 123:45') >= 0, 'K30 2ぎょうめ なまの エラー＋ぎょう');
      lines.push('K30 ' + (band.style.display === 'block' ? 'OK' : 'NG') + ' エラーの おび');
      fire(band, 'click');
      ok(band.style.display === 'none', 'K30 さわると きえる');
      band.setAttribute('data-n', '0'); raw.textContent = '';
    } else { ok(false, 'K30 window.onerror が ない'); }
    WH.seed(null);
    return { pass: pass, fail: fail, lines: lines };
  }

  if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', init, false); } else { init(); }
})(window);
