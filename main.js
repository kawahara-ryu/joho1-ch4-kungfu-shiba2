/**
 * カンフー柴とおにぎり2 〜ループ回数と条件分岐の道場破り〜 (main.js)
 */
const sound = new LegoSoundEngine();
let enemy = 12, loops = 0, lastHit = 0;
let traceRows = [];
const s2Ok = { 1: false, 2: false };
const s3Ok = { 1: false, 2: false };
let forStep = 0;
let ifScore = 85, ifFixed = false;
let boundOp = '>';
let nestOuter = 3, nestInner = 2, nestStep = 0;
let bugFixedOp = false;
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

function renderTraceTable() {
    const box = document.getElementById('s1-trace-box'); if (!box) return;
    if (!traceRows.length) {
        box.innerHTML = '<div class="lab-note" style="text-align:center;">技を撃つと、ここに <strong>反復トレース表</strong> が1行ずつ積み上がるワン！</div>';
        return;
    }
    const body = traceRows.map(r => `<tr class="${r.exit ? 'is-exit' : ''}"><td>${r.n}</td><td>${r.move}</td><td>${r.rem}</td><td>${r.cond}</td></tr>`).join('');
    box.innerHTML = `<table class="mini-tbl"><thead><tr><th>反復</th><th>技</th><th>更新後の残敵</th><th>敵 &gt; 0 判定</th></tr></thead><tbody>${body}</tbody></table>`;
}

function doAttack(dmg) {
    if (enemy <= 0) return;
    lastHit = dmg;
    enemy = Math.max(0, enemy - dmg);
    loops++;
    const exit = enemy === 0;
    traceRows.push({ n: loops, move: dmg === 4 ? '旋風脚(-4)' : 'パンチ(-1)', rem: enemy, cond: exit ? '偽 → 脱出！' : '真 → 継続', exit });
    sound.playClick();
    if (window.LegoDeepLearn) LegoDeepLearn.markTodo(1, 0);
    if (exit) {
        sound.playSuccess();
        clearedStages[1] = true;
        if (window.LegoDeepLearn) LegoDeepLearn.markTodo(1, 1);
        const b = document.getElementById('badge-s1');
        if (b) { b.textContent = '撃破完了 ✓'; b.classList.add('ok'); }
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = `🎉 敵が0になって while ループ終了！（反復 ${loops} 回）出口扉が開いたワン！`);
    } else {
        const b = document.getElementById('badge-s1');
        if (b) b.textContent = `残敵 ${enemy}`;
        document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = `👊 攻撃 -${dmg}！残敵 ${enemy} はまだ 0 より大きいのでループ継続ワン！`);
    }
    renderTraceTable(); drawDojo(); updateHud();
}

function resetDojo() {
    enemy = 12; loops = 0; lastHit = 0; traceRows = [];
    const b = document.getElementById('badge-s1');
    if (b) { b.textContent = '残敵 12'; b.classList.remove('ok'); }
    document.getElementById('s1-msg') && (document.getElementById('s1-msg').textContent = 'リセットしたワン！パンチ(-1)や旋風脚(-4)で敵を0にしよう！');
    sound.playClick(); renderTraceTable(); drawDojo(); updateHud();
}

function stepForLab() { if (forStep < 5) forStep++; sound.playClick(); renderForLab(); }
function resetForLab() { forStep = 0; sound.playClick(); renderForLab(); }
function renderForLab() {
    const el = document.getElementById('s2-for-lab'); if (!el) return;
    let sum = 0, rows = '';
    for (let i = 1; i <= forStep; i++) {
        const even = i % 2 === 0;
        if (even) sum += i;
        rows += `<tr class="${i === forStep ? 'is-cur' : ''}"><td>${i}</td><td>${even ? '真(+)' : '偽'}</td><td><strong>${sum}</strong></td></tr>`;
    }
    el.innerHTML = `<div class="lab-mini-title">🔁 for文 1ステップ実行機</div>
        <div class="lab-pills">
            <button type="button" class="lab-act-btn" onclick="stepForLab()">▶ 1歩進める (${forStep}/5)</button>
            <button type="button" class="lab-act-btn ghost" onclick="resetForLab()">リセット</button>
        </div>
        <table class="mini-tbl"><thead><tr><th>i</th><th>i%2==0</th><th>合計</th></tr></thead><tbody>${rows || '<tr><td colspan="3">初期状態：合計 = 0</td></tr>'}</tbody></table>`;
}

function setIfScore(v) { ifScore = Number(v); renderIfLab(); }
function toggleIfFixed() { ifFixed = !ifFixed; sound.playClick(); renderIfLab(); }
function renderIfLab() {
    const el = document.getElementById('s2-if-lab'); if (!el) return;
    let out = 'D';
    if (!ifFixed) {
        if (ifScore >= 60) out = 'C';
        else if (ifScore >= 80) out = 'B';
    } else {
        if (ifScore >= 80) out = 'B';
        else if (ifScore >= 60) out = 'C';
    }
    const isBug = (!ifFixed && ifScore >= 80);
    el.innerHTML = `<div class="lab-mini-title">🔀 if-elseif 順番バグ実験室</div>
        <div class="lab-note">点数 score = <strong>${ifScore}</strong></div>
        <input type="range" min="40" max="100" step="5" value="${ifScore}" oninput="setIfScore(this.value)" style="width:92%;">
        <div class="lab-note" style="font-family:Consolas;">${ifFixed ? '修正版：>=80 → >=60' : 'バグ版：>=60 → >=80'}</div>
        <div class="lab-note">表示結果：<strong style="font-size:1rem;color:${isBug ? '#FDA4AF' : '#6EE7B7'};">「${out}」${isBug ? '（80点以上なのにC!）' : ''}</strong></div>
        <div class="lab-pills"><button type="button" class="lab-pill ${ifFixed ? 'on' : ''}" onclick="toggleIfFixed()">${ifFixed ? '✓ 順番修正済' : '🔧 順番を修正する'}</button></div>`;
}

function setNestSize(o, i) { nestOuter = o; nestInner = i; nestStep = 0; sound.playClick(); renderNestedLab(); }
function stepNested() { const max = nestOuter * nestInner; if (nestStep < max) nestStep++; sound.playClick(); if (nestStep === max && window.LegoDeepLearn) LegoDeepLearn.markTodo(2, 0); renderNestedLab(); }
function fillNested() { nestStep = nestOuter * nestInner; sound.playSuccess(); if (window.LegoDeepLearn) LegoDeepLearn.markTodo(2, 0); renderNestedLab(); }
function renderNestedLab() {
    const el = document.getElementById('s2-nested-lab'); if (!el) return;
    const total = nestOuter * nestInner;
    let cells = '';
    let idx = 0;
    for (let i = 1; i <= nestOuter; i++) {
        for (let j = 1; j <= nestInner; j++) {
            idx++;
            const on = idx <= nestStep;
            const cur = idx === nestStep;
            cells += `<div class="nest-cell ${on ? 'on' : ''} ${cur ? 'cur' : ''}">(${i},${j})</div>`;
        }
    }
    el.innerHTML = `<div class="lab-mini-title">🧩 2重ループ道場タイル（外側 ${nestOuter} × 内側 ${nestInner} ＝ 合計 ${total} 回）</div>
        <div class="lab-pills">
            ${[[2, 2], [3, 2], [3, 3], [4, 3]].map(([o, i]) => `<button type="button" class="lab-pill ${nestOuter === o && nestInner === i ? 'on' : ''}" onclick="setNestSize(${o},${i})">${o}×${i}</button>`).join('')}
        </div>
        <div class="nest-grid" style="grid-template-columns:repeat(${nestInner}, minmax(0, 1fr));">${cells}</div>
        <div class="lab-pills">
            <button type="button" class="lab-act-btn" onclick="stepNested()">▶ 1マス実行 (${nestStep}/${total})</button>
            <button type="button" class="lab-act-btn" onclick="fillNested()">⚡ 全実行</button>
            <button type="button" class="lab-act-btn ghost" onclick="setNestSize(${nestOuter},${nestInner})">戻す</button>
        </div>`;
}

function renderS2() {
    renderForLab();
    renderIfLab();
    renderNestedLab();
    const w = document.getElementById('s2-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s2Ok[1] ? 'ok' : ''}" id="chk-s2-1"><strong>問1：</strong>上の for文（1〜5の偶数を足す）が終わった後の <code>合計</code> は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS2(1,true,this)">6</button><button type="button" class="opt-btn" onclick="chkS2(1,false,this)">9</button><button type="button" class="opt-btn" onclick="chkS2(1,false,this)">15</button></div>
            <div class="chk-fb" id="chk-s2-fb-1"></div></div>
        <div class="chk-card ${s2Ok[2] ? 'ok' : ''}" id="chk-s2-2"><strong>問2：</strong><code>if / elseif</code> 文の条件が複数あてはまるとき、実行されるのは？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS2(2,true,this)">最初に真のブロックだけ</button><button type="button" class="opt-btn" onclick="chkS2(2,false,this)">当てはまる全部</button></div>
            <div class="chk-fb" id="chk-s2-fb-2"></div></div>`;
}
function chkS2(id, ok, btn) {
    const card = document.getElementById(`chk-s2-${id}`);
    card?.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(ok ? 'correct' : 'wrong');
    const fb = document.getElementById(`chk-s2-fb-${id}`);
    const msgs = {
        1: ok ? '⭕ 正解！1〜5の偶数は 2 と 4 だけなので、合計 = 2 + 4 = 6 だよ！' : '❌ 惜しい！15は全部足した値、9は奇数(1+3+5)の和だよ。偶数(2+4)だけ足そう！',
        2: ok ? '⭕ 正解！上から順に判定して、最初に真になった1ブロックだけ実行して抜けるよ！' : '❌ 惜しい！全部実行されるのは独立した if を並べたときだよ。if-elseif は最初の1つだけ！'
    };
    if (fb) { fb.textContent = msgs[id]; fb.className = `chk-fb show ${ok ? 'ok' : 'ng'}`; }
    if (ok) { sound.playSuccess(); s2Ok[id] = true; card?.classList.add('ok'); if (s2Ok[1] && s2Ok[2]) { clearedStages[2] = true; if (window.LegoDeepLearn) LegoDeepLearn.markTodo(2, 1); const b = document.getElementById('badge-s2'); if (b) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); } } updateHud(); }
    else sound.playAlert();
}

function setBoundOp(op) { boundOp = op; sound.playClick(); renderBoundaryLab(); }
function renderBoundaryLab() {
    const el = document.getElementById('s3-boundary-lab'); if (!el) return;
    const inc = boundOp === '>=';
    const r79 = '補習', r80 = inc ? '合格' : '補習', r81 = '合格';
    el.innerHTML = `<div class="lab-mini-title">📏 境界数直線ラボ（白丸○=含まず / 黒丸●=含む）</div>
        <div class="lab-pills">
            <button type="button" class="lab-pill ${!inc ? 'on' : ''}" onclick="setBoundOp('>')">点数 &gt; 80（バグ）</button>
            <button type="button" class="lab-pill ${inc ? 'on' : ''}" onclick="setBoundOp('>=')">点数 &gt;= 80（修正）</button>
        </div>
        <svg viewBox="0 0 260 44" width="100%" style="max-width:260px;margin:2px auto;display:block;">
            <line x1="20" y1="22" x2="240" y2="22" stroke="#64748B" stroke-width="2"/>
            <line x1="120" y1="22" x2="240" y2="22" stroke="#34D399" stroke-width="5"/>
            <circle cx="120" cy="22" r="7" fill="${inc ? '#34D399' : '#0F172A'}" stroke="#FACC15" stroke-width="2.5"/>
            <text x="120" y="40" fill="#FEF08A" font-size="10" text-anchor="middle">80点</text>
            <text x="200" y="13" fill="#6EE7B7" font-size="9.5" text-anchor="middle">合格ゾーン</text>
        </svg>
        <div class="lab-note">79点=${r79} ／ 80点=<strong style="color:${inc ? '#6EE7B7' : '#FDA4AF'};">${r80}</strong> ／ 81点=${r81}</div>`;
}
function runInfSafetyDemo() {
    sound.playAlert();
    const out = document.getElementById('s3-inf-out');
    if (out) out.innerHTML = '1回目: 敵=12 → 2回目: 敵=12 → 3回目: 敵=12 → 4回目: 敵=12 → <strong>⚠️ 無限ループ警報！（安全装置で停止）</strong>';
}
function renderInfDemo() {
    const el = document.getElementById('s3-inf-demo'); if (!el) return;
    el.innerHTML = `<div class="lab-mini-title">🚨 更新式忘れ・無限ループ体験</div>
        <div class="lab-note" style="font-family:Consolas;">while 敵 &gt; 0: 攻撃() （減算なし!）</div>
        <div class="lab-pills"><button type="button" class="lab-act-btn" onclick="runInfSafetyDemo()">▶ 更新OFFで安全テスト</button></div>
        <div class="lab-note" id="s3-inf-out">ボタンを押すと5回で安全停止して現象を再現するワン！</div>`;
}

function toggleBugfixOp() { bugFixedOp = !bugFixedOp; sound.playClick(); if (bugFixedOp && window.LegoDeepLearn) LegoDeepLearn.markTodo(3, 0); renderBugfixLab(''); }
function runBugfixTest() {
    let hp = 12, cnt = 0;
    const seq = [];
    while (bugFixedOp ? hp > 0 : hp >= 0) {
        seq.push(hp);
        hp -= 3;
        cnt++;
        if (cnt > 10) break;
    }
    if (bugFixedOp) {
        sound.playSuccess();
        if (window.LegoDeepLearn) LegoDeepLearn.markTodo(3, 0);
        renderBugfixLab(`⭕ 修正版：実行 ${cnt}回（hp推移: ${seq.join('→')}→0）。敵が0になった時点でピタッと停止！`, true);
    } else {
        sound.playAlert();
        renderBugfixLab(`❌ バグ版：実行 ${cnt}回（hp推移: ${seq.join('→')}→-3）。hp=0 のときまで余計に1回暴発したワン！`, false);
    }
}
function renderBugfixLab(resMsg, ok = false) {
    const el = document.getElementById('s3-bugfix-lab'); if (!el) return;
    el.innerHTML = `<div class="lab-mini-title">🔧 1行バグ直し道場（赤枠をタップして修正しよう！）</div>
        <div class="bugfix-code">hp ← 12 ／ while hp <button type="button" class="bug-tok ${bugFixedOp ? 'fixed' : ''}" onclick="toggleBugfixOp()">${bugFixedOp ? '&gt;' : '&gt;='}</button> 0 : 攻撃() ; hp ← hp - 3</div>
        <div class="lab-pills"><button type="button" class="lab-act-btn" onclick="runBugfixTest()">▶ 実行テスト</button></div>
        ${resMsg ? `<div class="chk-fb show ${ok ? 'ok' : 'ng'}" style="text-align:left;">${resMsg}</div>` : '<div class="lab-note">敵(hp)が0になったら止めたいのに、バグ版は「&gt;=」のせいで1回多く攻撃するぞ！</div>'}`;
}

function renderS3() {
    renderBugfixLab('');
    renderBoundaryLab();
    renderInfDemo();
    const w = document.getElementById('s3-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s3Ok[1] ? 'ok' : ''}" id="chk-s3-1"><strong>問1：</strong>「80点以上」に80点ちょうどを含める正しい比較演算子は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS3(1,false,this)">点数 &gt; 80</button><button type="button" class="opt-btn" onclick="chkS3(1,true,this)">点数 &gt;= 80</button></div>
            <div class="chk-fb" id="chk-s3-fb-1"></div></div>
        <div class="chk-card ${s3Ok[2] ? 'ok' : ''}" id="chk-s3-2"><strong>問2：</strong>反復の更新式を書き忘れたときに起きるバグは？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkS3(2,true,this)">無限ループ</button><button type="button" class="opt-btn" onclick="chkS3(2,false,this)">文字化け</button></div>
            <div class="chk-fb" id="chk-s3-fb-2"></div></div>`;
}
function chkS3(id, ok, btn) {
    const card = document.getElementById(`chk-s3-${id}`);
    card?.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(ok ? 'correct' : 'wrong');
    const fb = document.getElementById(`chk-s3-fb-${id}`);
    const msgs = {
        1: ok ? '⭕ 正解！イコール付きの「&gt;=」が「以上（境界を含む）」だよ！' : '❌ 惜しい！&gt; だと80点ちょうどが補習に落ちてしまうよ。',
        2: ok ? '⭕ 正解！条件変数が永遠に変わらず、プログラムが止まらない無限ループになるよ！' : '❌ 惜しい！文字化けは文字コードの不一致だよ。'
    };
    if (fb) { fb.innerHTML = msgs[id]; fb.className = `chk-fb show ${ok ? 'ok' : 'ng'}`; }
    if (ok) { sound.playSuccess(); s3Ok[id] = true; card?.classList.add('ok'); if (s3Ok[1] && s3Ok[2]) { clearedStages[3] = true; if (window.LegoDeepLearn) LegoDeepLearn.markTodo(3, 1); const b = document.getElementById('badge-s3'); if (b) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); } } updateHud(); }
    else sound.playAlert();
}

const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora', title: '📘 虎の巻：while / for / if-elseif', soundEngine: sound,
    tabs: [
        { label: '1. while＆無限防止', html: '<p>条件が<strong>真のあいだ</strong>繰り返す。ループ内で必ず<strong>条件変数を更新</strong>する（忘れると無限ループ）！</p>' },
        { label: '2. for累積＆分岐', html: '<p><code>合計 ← 0</code> で必ず初期化してから加算！<code>if / elseif</code> は<strong>狭い条件（大きい点数など）から上</strong>に書く！</p>' },
        { label: '3. 境界比較表', html: '<table class="tora-tbl"><thead><tr><th>日本語</th><th>記号</th><th>境界の数字</th></tr></thead><tbody><tr><td>以上</td><td><code>&gt;=</code></td><td>含む ●</td></tr><tr><td>より大きい</td><td><code>&gt;</code></td><td>含まない ○</td></tr><tr><td>以下</td><td><code>&lt;=</code></td><td>含む ●</td></tr><tr><td>未満</td><td><code>&lt;</code></td><td>含まない ○</td></tr></tbody></table>' },
    ]
});

/* S4: 共通テスト実戦演習（6問・中立SVG・バイアス0/6） */
const quizDataRaw = [
    {
        title: 'Q1. whileループの実行回数',
        text: '図のプログラムを実行したとき、「攻撃」が何回表示されるか。',
        svg: '<svg viewBox="0 0 380 78" width="100%" style="max-width:380px;"><rect x="22" y="8" width="336" height="62" rx="8" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/><text x="36" y="28" fill="#FEF08A" font-size="11" font-family="Consolas">hp ← 10</text><text x="36" y="46" fill="#7DD3FC" font-size="11" font-family="Consolas">while hp &gt; 0:</text><text x="52" y="62" fill="#6EE7B7" font-size="10.5" font-family="Consolas">表示("攻撃") ; hp ← hp - 3</text></svg>',
        opts: ['3回', '4回', '5回', '6回'],
        ans: 1, exp: 'hp は 10 → 7 → 4 → 1 → -2 と変化するため、条件 hp > 0 が真になる 4回 実行されます。',
        elimReasons: { '3回': 'hp=1 のときもまだ 0 より大きいので実行されます。', '5回': 'hp=-2 のときは条件が偽になり実行されません。', '6回': '減少幅が3のためそこまでは繰り返しません。' }
    },
    {
        title: 'Q2. forループの累積合計',
        text: '図のトレースに従い、<code>for i ← 1 to 4</code> で <code>s ← s + i</code> を実行した後の <code>s</code> は？',
        svg: '<svg viewBox="0 0 380 72" width="100%" style="max-width:380px;"><rect x="22" y="8" width="336" height="56" rx="8" fill="#0F172A" stroke="#FACC15" stroke-width="2"/><text x="38" y="28" fill="#FEF08A" font-size="11" font-family="Consolas">s ← 0</text><text x="38" y="45" fill="#7DD3FC" font-size="11" font-family="Consolas">for i ← 1 to 4:</text><text x="56" y="59" fill="#6EE7B7" font-size="10.5" font-family="Consolas">s ← s + i</text><rect x="228" y="18" width="114" height="36" rx="6" fill="#1E293B" stroke="#475569"/><text x="285" y="40" fill="#E2E8F0" font-size="10" text-anchor="middle">i: 1 → 2 → 3 → 4</text></svg>',
        opts: ['6', '9', '10', '14'],
        ans: 2, exp: '0 + 1 + 2 + 3 + 4 = 10 です。',
        elimReasons: { '6': 'i=4 の加算が抜けています（1+2+3）。', '9': '初期値や加算にズレがあります。', '14': 'i=4 までの和は10であり14ではありません。' }
    },
    {
        title: 'Q3. if-elseif の判定順',
        text: '図のプログラムに <code>score = 85</code> を入れたとき、表示される文字はどれか。',
        svg: '<svg viewBox="0 0 380 80" width="100%" style="max-width:380px;"><rect x="20" y="8" width="246" height="64" rx="8" fill="#0F172A" stroke="#FB923C" stroke-width="2"/><text x="34" y="27" fill="#FEF08A" font-size="10.5" font-family="Consolas">if score &gt;= 60: 表示("C")</text><text x="34" y="45" fill="#7DD3FC" font-size="10.5" font-family="Consolas">elseif score &gt;= 80: 表示("B")</text><text x="34" y="63" fill="#CBD5E1" font-size="10.5" font-family="Consolas">else: 表示("D")</text><rect x="276" y="20" width="86" height="40" rx="7" fill="#78350F" stroke="#FACC15" stroke-width="2"/><text x="319" y="36" fill="#FDE047" font-size="9.5" text-anchor="middle">入力値</text><text x="319" y="52" fill="#FFF" font-size="11" font-weight="bold" font-family="Consolas" text-anchor="middle">score=85</text></svg>',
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
        svg: '<svg viewBox="0 0 380 64" width="100%" style="max-width:380px;"><rect x="34" y="10" width="312" height="44" rx="8" fill="#0F172A" stroke="#FDBA74" stroke-width="2"/><text x="190" y="37" fill="#FEF08A" font-size="13" font-family="Consolas" text-anchor="middle">if [  ？  ]: 表示("偶数")</text></svg>',
        opts: ['n % 2 == 0', 'n % 2 == 1', 'n / 2 == 0', 'n * 2 == 0'],
        ans: 0, exp: '2で割った余り（n % 2）が 0 になる数が偶数です。',
        elimReasons: { 'n % 2 == 1': '余りが1になるのは奇数です。', 'n / 2 == 0': '商が0になる式で偶数判定ではありません。', 'n * 2 == 0': 'nが0のときだけ真になります。' }
    },
    {
        title: 'Q6. カウンタ変数の更新順序',
        text: '図の2重ループ（外側3回×内側2回）が完了したときの <code>cnt</code> の値は？',
        svg: '<svg viewBox="0 0 380 76" width="100%" style="max-width:380px;"><rect x="20" y="8" width="234" height="60" rx="8" fill="#0F172A" stroke="#34D399" stroke-width="2"/><text x="34" y="26" fill="#FEF08A" font-size="10.5" font-family="Consolas">cnt ← 0</text><text x="34" y="43" fill="#7DD3FC" font-size="10" font-family="Consolas">for i ← 1 to 3: for j ← 1 to 2:</text><text x="48" y="59" fill="#6EE7B7" font-size="10.5" font-family="Consolas">cnt ← cnt + 1</text><rect x="266" y="16" width="94" height="44" rx="7" fill="#1E293B" stroke="#34D399"/><text x="313" y="35" fill="#A7F3D0" font-size="9.5" text-anchor="middle">外側 3回</text><text x="313" y="50" fill="#FEF08A" font-size="9.5" text-anchor="middle">× 内側 2回</text></svg>',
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
    if (expEl) {
        const rows = q.opts.map((o) => {
            const isOk = o === q.opts[q.ans];
            const reason = isOk ? q.exp : ((q.elimReasons && q.elimReasons[o]) || '条件と合わないため除外できます。');
            return `<div class="anat-row ${isOk ? 'ok' : 'ng'}"><strong>${isOk ? '⭕ 正解' : '❌ ×'}「${o}」</strong><span>${reason}</span></div>`;
        }).join('');
        expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解ワン！</strong>' : '❌ <strong>不正解ワン！</strong>'} ${q.exp}<div class="anat-wrap"><button type="button" class="btn-anat-all" onclick="toggleAnat(${qi})">📋 全4選択肢の○×解剖を見る</button><div class="anat-all-box" id="qanat-${qi}">${rows}</div></div>`;
        expEl.classList.add('show');
    }
    const answered = Object.keys(quizAnswers).length;
    const correct = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    const b4 = document.getElementById('badge-s4');
    if (b4) { b4.textContent = `${correct} / 6 問`; if (answered === 6) { b4.classList.add('ok'); clearedStages[4] = true; updateHud(); } }
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${correct}/6`);
    if (window.LegoDeepLearn) LegoDeepLearn.onAnswer(qi, oi === q.ans);
    updateHud();
}
function toggleAnat(qi) {
    document.getElementById(`qanat-${qi}`)?.classList.toggle('show');
    sound.playClick();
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

prepareQuiz(); renderQuiz(); renderTraceTable(); renderS2(); renderS3(); drawDojo(); updateHud();
if (window.LegoDeepLearn) {
    LegoDeepLearn.init({
        charName: 'カンフー柴',
        sound,
        stageTodos: {
            1: ['1回以上攻撃する', '木人12体を撃破'],
            2: ['2重ループを完走', '確認2問を正解'],
            3: ['1行バグを修正実行', '確認2問を正解']
        },
        hintsByTitle: {
            'Q1. whileループの実行回数': 'hp を 10 → 7 → 4 → 1 → -2 とメモに書き出そう！',
            'Q2. forループの累積合計': 's が 0 → 1 → 3 → 6 → 10 と増えるのを1歩ずつ追おう！',
            'Q3. if-elseif の判定順': 'score=85 は「最初の条件 >= 60」を満たすかな？',
            'Q4. 境界条件の読み取り': '「以上・以下」は黒丸●＝イコール付き！「かつ」は AND！',
            'Q5. 剰余(%)による偶数判定': '2で割った「余り（%）」が0になるのが偶数だよ！',
            'Q6. カウンタ変数の更新順序': '外側の1回ごとに内側が丸ごと全部回る（掛け算）！'
        },
        analogyByTitle: {
            'Q1. whileループの実行回数': { story: '体力が1残っているうちはまだ立っているから、もう1発パンチが飛んでいくワン！', trap: 'hp=1を数え忘れて3回にしちゃうミスに要注意！' },
            'Q2. forループの累積合計': { story: '貯金箱に1円・2円・3円・4円と毎日入れる感じ！最後に中身は10円になるワン！', trap: 'forの終了値4「以下」を忘れずに最後まで足そう！' },
            'Q3. if-elseif の判定順': { story: '上からふるいに掛けるイメージ！大きい穴(60点以上)を先に置くと85点まで落ちちゃうワン！', trap: '条件は必ず「厳しい（狭い）」ほうを先に書くこと！' },
            'Q4. 境界条件の読み取り': { story: '遊園地の「身長120cm以上」は120cmちょうどの子も乗れる＝イコール付き(>=)だワン！', trap: 'ANDとORを入れ替えた選択肢を必ずチェック！' },
            'Q5. 剰余(%)による偶数判定': { story: 'お団子を2人で分けて余りが出なければ(余り0)偶数ワン！', trap: '割り算の商(/)と余り(%)を見間違えないこと！' },
            'Q6. カウンタ変数の更新順序': { story: '3セット × 各セット2回の筋トレ ＝ 合計6回スクワットだワン！', trap: '3 + 2 = 5 と足し算してしまうのが典型ミス！' }
        },
        weapons: [
            { title: 'while＆境界条件', formula: '以上 >= / より大 > / 未満 <', tip: '更新式忘れ＝無限ループ！境界の1回ズレは小さい例で検算！' },
            { title: 'if-elseif の順番', formula: '狭い条件を上から先に！', tip: '最初に真になった1ブロックだけ実行して即終了。' },
            { title: '2重ループ回数', formula: '外側回数 × 内側回数', tip: '足し算ではなく掛け算！タイル図で即確認！' }
        ],
        okawariGen() {
            const pick = Math.floor(Math.random() * 2);
            if (pick === 0) {
                const hp = [7, 8, 9, 10, 11, 13, 14][Math.floor(Math.random() * 7)];
                const dmg = [2, 3, 4][Math.floor(Math.random() * 3)];
                let cur = hp, cnt = 0;
                const seq = [];
                while (cur > 0) { seq.push(cur); cur -= dmg; cnt++; }
                const opts = Array.from(new Set([`${cnt}回`, `${Math.max(1, cnt - 1)}回`, `${cnt + 1}回`, `${cnt + 2}回`])).slice(0, 4).sort(() => Math.random() - 0.5);
                return { qHtml: `<code>hp ← ${hp}</code> のとき、<code>while hp &gt; 0 : 表示("撃") ; hp ← hp - ${dmg}</code> で「撃」は何回表示される？`, opts, ansIdx: opts.indexOf(`${cnt}回`), exp: `hp は ${seq.join(' → ')} → ${cur} なので <strong>${cnt}回</strong>！` };
            }
            const end = [4, 5, 6, 7][Math.floor(Math.random() * 4)];
            const onlyEven = Math.random() < 0.5;
            let sum = 0;
            const added = [];
            for (let i = 1; i <= end; i++) {
                if (!onlyEven || i % 2 === 0) { sum += i; added.push(i); }
            }
            const allSum = (end * (end + 1)) / 2;
            const opts = Array.from(new Set([String(sum), String(sum + 1), String(Math.max(1, sum - 2)), String(allSum), String(sum + end)])).slice(0, 4).sort(() => Math.random() - 0.5);
            return {
                qHtml: onlyEven
                    ? `<code>s ← 0</code> から <code>for i ← 1 to ${end}</code> で <strong>偶数だけ</strong> <code>s ← s + i</code> した結果は？`
                    : `<code>s ← 0</code> から <code>for i ← 1 to ${end}</code> で毎回 <code>s ← s + i</code> した結果は？`,
                opts, ansIdx: opts.indexOf(String(sum)),
                exp: `${added.join(' + ')} = <strong>${sum}</strong> だよ！`
            };
        }
    });
}
