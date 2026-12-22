/**
 * カンフー柴とおにぎり2 〜ループ回数と条件分岐の道場破り〜 (main.js)
 */
const sound = new LegoSoundEngine();
let enemy = 12, loops = 0, lastHit = 0;
const s2Ok = { 1: false, 2: false };
const s3Ok = { 1: false, 2: false };
const clearedStages = { 1: false, 2: false, 3: false, 4: false };

function showScreen(id) { document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); document.getElementById(id)?.classList.add('active'); }
function toggleAudio() { const btn = document.getElementById('btn-audio'); if (btn) sound.toggleMute(btn, 'main'); }
function startApp() { sound.playClick(); showScreen('screen-play'); switchStage(1); }
function startAtStage(n) { sound.playClick(); showScreen('screen-play'); switchStage(n); }
function restartApp() { sound.playClick(); showScreen('screen-title'); }

function switchStage(num) {
    sound.playClick();
    document.querySelectorAll('.st-tab').forEach(t => t.classList.toggle('active', Number(t.dataset.st) === num));
    document.querySelectorAll('.stage-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`stage-${num}`)?.classList.add('active');
    if (num === 1) drawDojo();
}

function updateHud() {
    const defeated = 12 - enemy;
    document.getElementById('hud-enemy') && (document.getElementById('hud-enemy').textContent = String(enemy));
    document.getElementById('hud-loops') && (document.getElementById('hud-loops').textContent = String(loops));
    document.getElementById('hud-gate') && (document.getElementById('hud-gate').textContent = enemy === 0 ? 'OPEN!' : 'LOCK');
    document.getElementById('s1-enemy-num') && (document.getElementById('s1-enemy-num').textContent = String(enemy));
    document.getElementById('s1-loop-num') && (document.getElementById('s1-loop-num').textContent = String(loops));
    document.getElementById('clear-defeat') && (document.getElementById('clear-defeat').textContent = `${defeated}/12`);
    document.getElementById('clear-loops') && (document.getElementById('clear-loops').textContent = String(loops));
    for (let i = 1; i <= 4; i++) document.querySelector(`.st-tab[data-st="${i}"]`)?.classList.toggle('done', clearedStages[i]);
}

function drawDojo() {
    const cv = document.getElementById('dojo-cv'); if (!cv) return;
    const ctx = cv.getContext('2d');
    // 道場床
    ctx.fillStyle = '#3B1D0E'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#5C2E14'; ctx.fillRect(0, 126, cv.width, 49);
    // 木の格子壁
    ctx.strokeStyle = 'rgba(250,204,21,0.18)'; ctx.lineWidth = 2;
    for (let x = 28; x < 440; x += 56) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 126); ctx.stroke(); }
    // 残敵ブロック表示
    for (let i = 0; i < 12; i++) {
        const col = i % 4, row = Math.floor(i / 4);
        const mx = 225 + col * 42;
        const my = 40 + row * 28;
        if (i < enemy) {
            ctx.fillStyle = '#92400E'; ctx.fillRect(mx, my, 28, 22);
            ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.5; ctx.strokeRect(mx, my, 28, 22);
            ctx.fillStyle = '#FEF08A'; ctx.font = 'bold 10px Consolas'; ctx.textAlign = 'center';
            ctx.fillText('木', mx + 14, my + 15);
        } else {
            ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 1; ctx.strokeRect(mx, my, 28, 22);
        }
    }
    // 出口扉
    if (window.LegoPixelWorld) {
        window.LegoPixelWorld.drawSprite(ctx, enemy === 0 ? 'gate_open' : 'gate_closed', 462, 54, 3.6, 0);
        window.LegoPixelWorld.drawSprite(ctx, 'shiba', lastHit > 0 ? 115 : 88, 72, 3.0, 0, { mood: enemy === 0 ? 'doya' : 'kyomu' });
        window.LegoPixelWorld.drawSprite(ctx, 'onigiri', 34, 88, 2.2, 0);
    }
    ctx.fillStyle = enemy === 0 ? '#6EE7B7' : '#FCA5A5';
    ctx.font = 'bold 12px Consolas'; ctx.textAlign = 'center';
    ctx.fillText(enemy === 0 ? 'EXIT OPEN!' : 'LOCKED', 491, 130);
    if (lastHit > 0) {
        ctx.fillStyle = '#FACC15'; ctx.font = 'bold 18px Consolas'; ctx.textAlign = 'center';
        ctx.fillText(`-${lastHit}!`, 196, 62);
    }
}

function doAttack(dmg) {
    if (enemy <= 0) return;
    lastHit = dmg;
    enemy = Math.max(0, enemy - dmg);
    loops++;
    sound.playClick();
    if (enemy === 0) {
        sound.playSuccess();
        clearedStages[1] = true;
        const b = document.getElementById('badge-s1');
        if (b) { b.textContent = '撃破完了 ✓'; b.classList.add('ok'); }
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = `🎉 敵が0になって while ループ終了！（反復 ${loops} 回）出口扉が開いたワン！`);
    } else {
        const b = document.getElementById('badge-s1');
        if (b) b.textContent = `残敵 ${enemy}`;
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = `👊 攻撃 -${dmg}！残敵 ${enemy} はまだ 0 より大きいのでループ継続ワン！`);
    }
    drawDojo(); updateHud();
}

function resetDojo() {
    enemy = 12; loops = 0; lastHit = 0;
    const b = document.getElementById('badge-s1');
    if (b) { b.textContent = '残敵 12'; b.classList.remove('ok'); }
    document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = 'リセットしたワン！パンチ(-1)や旋風脚(-4)で敵を0にしよう！');
    sound.playClick(); drawDojo(); updateHud();
}

function renderS2() {
    const w = document.getElementById('s2-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s2Ok[1] ? 'ok' : ''}"><strong>問1：</strong>上の for文（1〜5の偶数を足す）が終わった後の <code>合計</code> は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS2(1,true,this)">6</button><button type="button" class="opt-btn" onclick="chkS2(1,false,this)">9</button><button type="button" class="opt-btn" onclick="chkS2(1,false,this)">15</button></div></div>
        <div class="chk-card ${s2Ok[2] ? 'ok' : ''}"><strong>問2：</strong><code>if / elseif</code> 文の条件が複数あてはまるとき、実行されるのは？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS2(2,true,this)">最初に真のブロックだけ</button><button type="button" class="opt-btn" onclick="chkS2(2,false,this)">当てはまる全部</button></div></div>`;
}
function chkS2(id, ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); s2Ok[id] = true; if (s2Ok[1] && s2Ok[2]) { clearedStages[2] = true; const b = document.getElementById('badge-s2'); if (b) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); } } updateHud(); }
    else sound.playAlert();
}

function renderS3() {
    const w = document.getElementById('s3-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s3Ok[1] ? 'ok' : ''}"><strong>問1：</strong>「80点以上」に80点ちょうどを含める正しい比較演算子は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS3(1,false,this)">点数 &gt; 80</button><button type="button" class="opt-btn" onclick="chkS3(1,true,this)">点数 &gt;= 80</button></div></div>
        <div class="chk-card ${s3Ok[2] ? 'ok' : ''}"><strong>問2：</strong>反復の更新式を書き忘れたときに起きるバグは？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS3(2,true,this)">無限ループ</button><button type="button" class="opt-btn" onclick="chkS3(2,false,this)">文字化け</button></div></div>`;
}
function chkS3(id, ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); s3Ok[id] = true; if (s3Ok[1] && s3Ok[2]) { clearedStages[3] = true; const b = document.getElementById('badge-s3'); if (b) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); } } updateHud(); }
    else sound.playAlert();
}

const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora', title: '📘 虎の巻：while / for / if-elseif', soundEngine: sound,
    tabs: [
        { label: '1. whileループ', html: '<p>条件が<strong>真のあいだ</strong>繰り返す。ループ内で変数を更新しないと無限ループになるので注意！</p>' },
        { label: '2. for累積', html: '<p><code>合計 ← 0</code> をループ前で初期化し、<code>合計 ← 合計 + 値</code> で積み上げる。</p>' },
        { label: '3. 境界条件', html: '<p>「以上」は <code>&gt;=</code>、「未満」は <code>&lt;</code>、「以下」は <code>&lt;=</code>、「より大きい」は <code>&gt;</code>。</p>' },
    ]
});

/* S4: 共通テスト実戦演習（6問・中立SVG・バイアス0/6） */
const quizDataRaw = [
    {
        title: 'Q1. whileループの実行回数',
        text: '図のプログラムを実行したとき、「攻撃」が何回表示されるか。',
        svg: '<svg viewBox="0 0 380 62" width="100%" style="max-width:380px;"><text x="190" y="20" fill="#FEF08A" font-size="11" font-family="Consolas" text-anchor="middle">hp ← 10</text><text x="190" y="37" fill="#7DD3FC" font-size="11" font-family="Consolas" text-anchor="middle">while hp &gt; 0:  表示("攻撃") ; hp ← hp - 3</text><text x="190" y="54" fill="#CBD5E1" font-size="10" text-anchor="middle">hpの変化を追って回数を数える</text></svg>',
        opts: ['3回', '4回', '5回', '6回'],
        ans: 1, exp: 'hp は 10 → 7 → 4 → 1 → -2 と変化するため、条件 hp > 0 が真になる 4回 実行されます。',
        elimReasons: { '3回': 'hp=1 のときもまだ 0 より大きいので実行されます。', '5回': 'hp=-2 のときは条件が偽になり実行されません。', '6回': '減少幅が3のためそこまでは繰り返しません。' }
    },
    {
        title: 'Q2. forループの累積合計',
        text: '図のトレースに従い、<code>for i ← 1 to 4</code> で <code>s ← s + i</code> を実行した後の <code>s</code> は？',
        svg: '<svg viewBox="0 0 380 56" width="100%" style="max-width:380px;"><text x="190" y="24" fill="#FEF08A" font-size="11" font-family="Consolas" text-anchor="middle">s ← 0 ｜ i: 1 → 2 → 3 → 4</text><text x="190" y="42" fill="#6EE7B7" font-size="10" font-family="Consolas" text-anchor="middle">毎回 s ← s + i</text></svg>',
        opts: ['6', '9', '10', '14'],
        ans: 2, exp: '0 + 1 + 2 + 3 + 4 = 10 です。',
        elimReasons: { '6': 'i=4 の加算が抜けています（1+2+3）。', '9': '初期値や加算にズレがあります。', '14': 'i=4 までの和は10であり14ではありません。' }
    },
    {
        title: 'Q3. if-elseif の判定順',
        text: '図のプログラムに <code>score = 85</code> を入れたとき、表示される文字はどれか。',
        svg: '<svg viewBox="0 0 380 70" width="100%" style="max-width:380px;"><text x="190" y="20" fill="#FEF08A" font-size="10.5" font-family="Consolas" text-anchor="middle">if score &gt;= 60: 表示("C")</text><text x="190" y="38" fill="#7DD3FC" font-size="10.5" font-family="Consolas" text-anchor="middle">elseif score &gt;= 80: 表示("B")</text><text x="190" y="56" fill="#CBD5E1" font-size="10.5" font-family="Consolas" text-anchor="middle">else: 表示("D")</text></svg>',
        opts: ['B', 'C', 'D', 'BC'],
        ans: 1, exp: '上から順に判定されるため、最初の score >= 60 が真になり「C」だけ表示されます。順番ミスは超頻出バグです！',
        elimReasons: { 'B': '先に score >= 60 が真になるため elseif まで到達しません。', 'D': 'score=85 は 60以上なので else には進みません。', 'BC': 'if-elseif では最初の1ブロックだけ実行されます。' }
    },
    {
        title: 'Q4. 境界条件の読み取り',
        text: '図のように「0以上10以下」を正しく判定する論理式はどれか。',
        svg: '<svg viewBox="0 0 380 54" width="100%" style="max-width:380px;"><line x1="60" y1="30" x2="320" y2="30" stroke="#94A3B8" stroke-width="2"/><circle cx="120" cy="30" r="6" fill="#FACC15"/><circle cx="260" cy="30" r="6" fill="#FACC15"/><line x1="120" y1="30" x2="260" y2="30" stroke="#34D399" stroke-width="5"/><text x="120" y="50" fill="#FEF08A" font-size="11" text-anchor="middle">0</text><text x="260" y="50" fill="#FEF08A" font-size="11" text-anchor="middle">10</text></svg>',
        opts: ['x >= 0 AND x <= 10', 'x > 0 AND x < 10', 'x >= 0 OR x <= 10', 'x > 0 OR x <= 10'],
        ans: 0, exp: '両方を含む（以上・以下）ので >= と <= を使い、両方を同時に満たすため AND でつなぎます。',
        elimReasons: { 'x > 0 AND x < 10': '端の0と10が含まれていません。', 'x >= 0 OR x <= 10': 'OR だとすべての数が真になってしまいます。', 'x > 0 OR x <= 10': '論理演算子が OR のため範囲外も真になります。' }
    },
    {
        title: 'Q5. 剰余(%)による偶数判定',
        text: '図の条件式で「変数 n が偶数である」を表す式はどれか。',
        svg: '<svg viewBox="0 0 380 52" width="100%" style="max-width:380px;"><text x="190" y="30" fill="#FDBA74" font-size="12" font-family="Consolas" text-anchor="middle">if [  ？  ]:  表示("偶数")</text></svg>',
        opts: ['n % 2 == 0', 'n % 2 == 1', 'n / 2 == 0', 'n * 2 == 0'],
        ans: 0, exp: '2で割った余り（n % 2）が 0 になる数が偶数です。',
        elimReasons: { 'n % 2 == 1': '余りが1になるのは奇数です。', 'n / 2 == 0': '商が0になる式で偶数判定ではありません。', 'n * 2 == 0': 'nが0のときだけ真になります。' }
    },
    {
        title: 'Q6. カウンタ変数の更新順序',
        text: '図の2重ループ（外側3回×内側2回）が完了したときの <code>cnt</code> の値は？',
        svg: '<svg viewBox="0 0 380 62" width="100%" style="max-width:380px;"><text x="190" y="20" fill="#FEF08A" font-size="10.5" font-family="Consolas" text-anchor="middle">cnt ← 0</text><text x="190" y="37" fill="#7DD3FC" font-size="10.5" font-family="Consolas" text-anchor="middle">for i ← 1 to 3:  for j ← 1 to 2:</text><text x="190" y="54" fill="#6EE7B7" font-size="10.5" font-family="Consolas" text-anchor="middle">    cnt ← cnt + 1</text></svg>',
        opts: ['3', '5', '6', '9'],
        ans: 2, exp: '外側3回それぞれで内側が2回ずつ実行されるので、3 × 2 = 6 回加算されます。',
        elimReasons: { '3': '外側のループ回数だけを数えています。', '5': '回数どうしを掛け算ではなく足し算しています。', '9': '3×3と数えており内側の2回と一致しません。' }
    },
];

let quizData = [], quizAnswers = {};
function prepareQuiz() { quizData = quizDataRaw.map(q => { const ord = [0, 1, 2, 3].sort(() => Math.random() - 0.5); return { ...q, opts: ord.map(i => q.opts[i]), ans: ord.indexOf(q.ans) }; }); }
function renderQuiz() {
    const wrap = document.getElementById('quiz-list'); if (!wrap) return;
    wrap.innerHTML = quizData.map((q, qi) => `<div class="quiz-card" id="qcard-${qi}">
        <div class="q-head"><span>${q.title}</span><span>未解答</span></div>
        <div class="q-text">${q.text}</div>
        <div class="quiz-visual">${q.svg}</div>
        <button type="button" class="guide-cut-btn" onclick="applyGuideCut(${qi})">💡 絞込ガイド（誤答カット＆理由）</button>
        <div class="guide-cut-box" id="qguide-${qi}"></div>
        <div class="quiz-opts">${q.opts.map((o, oi) => `<div class="quiz-opt-row" id="qrow-${qi}-${oi}">
            <button type="button" class="opt-btn" onclick="answerQuiz(${qi},${oi},this)">${oi + 1}. ${o}</button>
            <button type="button" class="quiz-elim-btn" onclick="toggleElim(${qi},${oi},this)">✂️</button>
        </div>`).join('')}</div>
        <div class="quiz-exp" id="qexp-${qi}"></div></div>`).join('');
}
function applyGuideCut(qi) {
    const q = quizData[qi]; if (!q) return;
    const cuts = []; q.opts.forEach((o, oi) => { if (oi !== q.ans && cuts.length < 2) cuts.push({ o, oi }); });
    cuts.forEach(c => document.getElementById(`qrow-${qi}-${c.oi}`)?.classList.add('elim'));
    const box = document.getElementById(`qguide-${qi}`);
    if (box) { box.innerHTML = cuts.map(c => `<div>✂️ 「${c.o}」→ ${(q.elimReasons && q.elimReasons[c.o]) || '条件と不一致のため除外！'}</div>`).join(''); box.classList.add('show'); }
    sound.playClick();
}
function toggleElim(qi, oi, btn) { document.getElementById(`qrow-${qi}-${oi}`)?.classList.toggle('elim'); btn.classList.toggle('active'); sound.playClick(); }
function answerQuiz(qi, oi, btn) {
    const q = quizData[qi], card = document.getElementById(`qcard-${qi}`); if (!card) return;
    quizAnswers[qi] = oi;
    card.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(oi === q.ans ? 'correct' : 'wrong');
    if (oi === q.ans) sound.playSuccess(); else sound.playAlert();
    const expEl = document.getElementById(`qexp-${qi}`);
    if (expEl) { expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解ワン！</strong>' : '❌ <strong>不正解ワン！</strong>'} ${q.exp}`; expEl.classList.add('show'); }
    const answered = Object.keys(quizAnswers).length;
    const correct = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    const b4 = document.getElementById('badge-s4');
    if (b4) { b4.textContent = `${correct} / 6 問`; if (answered === 6) { b4.classList.add('ok'); clearedStages[4] = true; updateHud(); } }
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${correct}/6`);
    updateHud();
}
function showClear() {
    sound.playFanfare(); showScreen('screen-clear');
    const qCnt = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${qCnt}/6`);
    updateHud();
    LegoUI.mountPasscodeBox('passcode-slot', '反復の終了条件と分岐の順番をトレースして道場を突破するワン', sound, {
        badges: qCnt === 6 ? ['★', '👑'] : qCnt >= 4 ? ['★'] : [],
        badgeDefs: [{ icon: '★', label: '共テ演習4問以上', earned: qCnt >= 4 }, { icon: '👑', label: '道場完全免許皆伝', earned: qCnt === 6 }]
    });
}

prepareQuiz(); renderQuiz(); renderS2(); renderS3(); drawDojo(); updateHud();
