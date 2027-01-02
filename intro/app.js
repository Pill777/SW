{
const $ = (q, r = document) => r.querySelector(q), pic = (n, alt = '', lazy = 1) => `<img src="img/${n}.webp" width="960" height="657" alt="${alt}"${lazy ? ' loading="lazy"' : ''}>`;
const KEYS = Object.keys(PLACES), view = $('#view');
let found = new Set(); try { found = new Set(JSON.parse(localStorage.getItem('som-met') || '[]')); } catch {}
let timers = []; const later = (f, t) => timers.push(setTimeout(f, t));

/* 이정표: 누르면 그 장소로 */
const plate = { l: 'M268 0 298-24H490V24H298Z', r: 'M502 0 472-24H280V24H472Z', f: 'M284-24H486V24H284Z' };
$('#signs').innerHTML = `<path d="M374 74H400L397 330H377Z" fill="#6b3120" stroke="#23271f" stroke-width="4"/>` +
  [['world', 'f', '세계관', -2], ['reactor', 'l', '← 원자로', 1], ['forest', 'f', '↑ 숲', -1], ['sea', 'r', '바다 →', 2], ['city', 'f', '↓ 도시', -1]]
  .map(([k, s, t, a], i) => `<a href="#${k}" aria-label="${PLACES[k].tab}"><g transform="translate(0 ${112 + i * 53}) rotate(${a} 385 0)"><path class="b" d="${plate[s]}"/><path d="M300-15h60M420 15h50" stroke="#c9713f" stroke-width="3" opacity=".7"/><circle cx="385" cy="-16" r="3" fill="#23271f"/><text x="385" y="10">${t}</text></g></a>`).join('');
$('#air').innerHTML = [[0, 3, 15, 90, 8], [1, 33, 10, 130, 70], [2, 20, 19, 160, 120]].map(([n, y, w, d, o]) => `<img src="img/puff${n}.webp" alt="" style="top:${y}%;width:${w}%;animation-duration:${d}s;animation-delay:-${o}s">`).join('');

/* 솜 모양 경계선 */
function cotton(color) {
  let d = 'M0 34', x = 0, s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  while (x < 600) { const w = Math.min(600 - x, 26 + r() * 40); d += `V${20 + r() * 8}a${w / 2} ${12 + r() * 9} 0 0 1 ${w} 0`; x += w; }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 34' preserveAspectRatio='none' width='600' height='34'><path d='${d}V34Z' fill='${color}'/></svg>`)}")`;
}

const card = ([c, name, sub, line, text, like, hate]) => {
  const first = c === 'dy' ? 'dy_zz' : c + (c === 'yj' ? '_o' : '_o_n');
  return `<article class="who"><button type="button" class="face" data-c="${c}" data-i="0" aria-label="${name} 다른 모습 보기">${pic(first, name)}<span>눌러 보기</span></button>
  <h3>${name}<small>${sub}</small></h3><blockquote>${line}</blockquote><p>${text}</p>
  ${like || hate ? `<dl>${like ? `<dt>좋아해요</dt><dd>${like}</dd>` : ''}${hate ? `<dt>싫어해요</dt><dd>${hate}</dd>` : ''}</dl>` : ''}</article>`;
};
const FACES = { yj: ['yj_o', 'yj_i'], dy: ['dy_zz', 'dy_zz2'] };

/* 지역마다 미니게임 하나: 넷을 깨면 단말기에 불이 켜져요 */
const MEET = {
  reactor: ['몽몽 쓰다듬기', '주먹만 한 하얀생물이 따라와요. 사람을 공격하지 않는 몽몽이에요. 까만 눈 두 개로 이쪽을 빤히 봐요. 그림을 눌러서 쓰다듬어 보세요.'],
  forest: ['유자 찾기', '철수의 유자가 사라졌어요. 숲 그림을 눌러서 불러 보세요. 가까울수록 대답이 커져요.'],
  sea: ['다한과 낚시하기', '낚싯대를 던지고 기다리다가, 물었다는 말이 나오면 바로 당기세요. 두 번만 건지면 돼요.'],
  city: ['분식집 일손 돕기', '한강수가 부르는 순서를 잘 봐 두었다가, 똑같은 순서로 담으세요. 세 그릇이면 끝나요.'],
};
function win(k, msg) {
  found.add(k); try { localStorage.setItem('som-met', JSON.stringify([...found])); } catch {}
  say(msg); trace();
}
const say = t => { const s = $('#say'); if (s) s.textContent = t; };
const acts = h => { $('#acts').innerHTML = h; };
const film = (f, alt) => `<video src="video/${f}.mp4" autoplay muted loop playsinline aria-label="${alt}"></video>`;
const btn = (id, t, off) => `<button class="btn" type="button" id="${id}"${off ? ' disabled' : ''}>${t}</button>`;
const nudge = e => { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); };
const stack = (st, L) => { st.innerHTML = L.map(m => pic(m, '', 0)).join(''); return i => st.querySelectorAll('img').forEach((m, j) => m.style.visibility = i === j ? '' : 'hidden'); };
const game = k => { $('#game').innerHTML = `<div class="wrap"><div class="stage" id="stage"></div><div><h2>${MEET[k][0]}</h2><p>${MEET[k][1]}</p><p class="say" id="say" aria-live="polite"></p><div class="acts" id="acts"></div></div></div>`; PLAY[k]($('#stage')); };

/* 비밀은 가려 두고, 누르면 경고하고 물어봐요 */
function cover(k) {
  $('#meet').className = 'meet shut';
  $('#meet').innerHTML = `<button type="button" id="veil"><img src="img/puff0.webp" alt=""><img src="img/puff2.webp" alt=""><img src="img/puff1.webp" alt=""><b>비밀</b><span>솜으로 가려 두었어요. 눌러서 걷어 보기</span></button>`;
  $('#veil').onclick = () => { ask.returnValue = ''; ask.showModal(); ask.onclose = () => { if (ask.returnValue === 'yes' && now === k) reveal(k); }; };
}
function reveal(k) {
  const s = SECRET[k], [n, sub, line, text, like, hate] = s.who;
  $('#meet').className = 'meet'; $('#meet').innerHTML = `<div class="wrap"><div><div class="stage">${pic(s.faces[0], n, 0)}${film(s.film, n)}</div><div class="thumbs"><button type="button" data-f="" aria-label="영상 보기">영상</button>${s.faces.map(f => `<button type="button" data-f="${f}" aria-label="그림 크게 보기">${pic(f, '', 0)}</button>`).join('')}</div></div>
  <div class="who"><p class="spot"><b>${s.place}</b>${s.placeText}</p><h3>${n}<small>${sub}</small></h3><blockquote>${line}</blockquote><p>${text}</p>${like ? `<dl><dt>좋아해요</dt><dd>${like}</dd><dt>싫어해요</dt><dd>${hate}</dd></dl>` : ''}<button class="skip" type="button" id="hide">다시 가리기</button></div></div>`;
  $('.thumbs').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('#meet video').hidden = !!b.dataset.f; if (b.dataset.f) $('#meet .stage img').src = `img/${b.dataset.f}.webp`; };
  $('#hide').onclick = () => cover(k); Sound.fx({ forest: 'shalala', sea: 'dive', city: 'robot' }[k]);
  $('#meet').scrollIntoView({ block: 'start' });
}

/* 분식 그림 */
const bowl = '<path d="M8 50H92Q90 84 64 88H36Q10 84 8 50Z" fill="#f7faf7" stroke="#23271f" stroke-width="4"/>';
const FOOD = {
  떡볶이: bowl + '<path d="M10 50Q16 30 50 30T90 50Z" fill="#c8341d" stroke="#23271f" stroke-width="4"/><g stroke="#f4a58c" stroke-width="9" stroke-linecap="round"><path d="M28 43l16-5M52 42l18 2M42 48h14"/></g>',
  어묵: '<path d="M50 8V94" stroke="#a9774a" stroke-width="5" stroke-linecap="round"/><path d="M28 20Q50 10 72 20T72 34Q50 44 28 34T28 48Q50 58 72 48T72 62Q50 72 28 62" fill="none" stroke="#23271f" stroke-width="17" stroke-linecap="round"/><path d="M28 20Q50 10 72 20T72 34Q50 44 28 34T28 48Q50 58 72 48T72 62Q50 72 28 62" fill="none" stroke="#e9bd7c" stroke-width="10" stroke-linecap="round"/>',
  김밥: '<circle cx="50" cy="50" r="38" fill="#1f3328" stroke="#23271f" stroke-width="4"/><circle cx="50" cy="50" r="30" fill="#f7faf7"/><circle cx="42" cy="44" r="9" fill="#f9b01b"/><circle cx="59" cy="45" r="8" fill="#e8713a"/><circle cx="50" cy="60" r="9" fill="#5d9a48"/>',
  라면: bowl + '<path d="M10 50Q50 22 90 50Z" fill="#f2a33a" stroke="#23271f" stroke-width="4"/><path d="M22 46q7-9 14 0t14 0 14 0 14 0" fill="none" stroke="#ffe7a3" stroke-width="5"/><path d="M58 40 88 6M66 42 96 12" stroke="#7b3a22" stroke-width="4" stroke-linecap="round"/>',
};

const PLAY = {
  reactor(st) {
    let glove = false, n = 0, dirty = false; const show = stack(st, ['mm_n', 'mm_f', 'mm_hand_n', 'mm_hand_s']); show(0);
    st.insertAdjacentHTML('beforeend', '<div id="white"></div>');
    const btns = () => acts(dirty ? btn('wipe', '해독물질로 닦기') : `<button class="btn" type="button" id="glove" aria-pressed="${glove}">${glove ? '장갑 벗기' : '장갑 끼기'}</button>` + btn('pet', '쓰다듬기'));
    const pet = () => {
      if (dirty) return say('손부터 닦아야 해요. 번지기 전에요!');
      if (!glove) { dirty = true; n = 0; show(1); $('#white').style.opacity = 1; btns(); return say('앗, 맨손이었어요! 손끝이 하얘졌어요. 몽몽도 놀라서 납작해졌어요.'); }
      n++; show(n > 3 ? 3 : 2); nudge(st);
      if (n > 3) win('reactor', '“몽몽…” 손바닥 위에서 녹아내리듯 웃어요. 고원에게는 비밀이에요.'); else say(['“몽?”', '“몽!”', '“몽몽!”'][n - 1]);
    };
    btns(); st.onclick = pet;
    $('#acts').onclick = e => { const id = e.target.id;
      if (id === 'glove') { glove = !glove; n = 0; show(0); btns(); say(glove ? '장갑을 꼈어요. 이제 만져도 괜찮아요.' : '장갑을 벗었어요.'); }
      if (id === 'wipe') { dirty = false; $('#white').style.opacity = 0; show(0); btns(); say('깨끗해졌어요. 다음에는 장갑부터 챙겨요.'); }
      if (id === 'pet') pet(); };
  },
  forest(st) {
    let x, y, n, done;
    const start = () => { done = false; n = 0; x = 12 + Math.random() * 76; y = 34 + Math.random() * 52; st.innerHTML = pic('p4', '우거진 숲', 0); st.style.cursor = 'crosshair'; acts(''); say('“유자야!” 어디를 먼저 볼까요?'); };
    start();
    st.onclick = e => { if (done) return;
      const r = st.getBoundingClientRect(), a = (e.clientX - r.left) / r.width * 100, b = (e.clientY - r.top) / r.height * 100, d = Math.hypot(a - x, (b - y) * .68); n++;
      if (d < 9 || (n > 11 && d < 20)) { done = true; st.innerHTML = pic('yj_o', '꼬리를 흔드는 유자', 0); nudge(st); acts(btn('again1', '다시 숨바꼭질하기')); return win('forest', `찾았어요! ${n}번 만에요. 철수: “…찾았으면 됐어. 유자차나 마시고 가.”`); }
      const t = d < 18 ? 3 : d < 32 ? 2 : d < 50 ? 1 : 0, w = document.createElement('b');
      w.className = 'bark'; w.textContent = ['…', '멍', '멍멍!', '멍멍멍!!'][t]; w.style.cssText = `left:${Math.min(80, Math.max(14, a))}%;top:${Math.max(10, b)}%;font-size:${[22, 26, 38, 54][t]}px`;
      st.querySelectorAll('.bark').forEach(o => o.style.opacity = .35); st.append(w);
      say(['조용해요. 이쪽은 아닌가 봐요.', '멀리서 작게 대답했어요.', '꽤 가까워요!', '바로 옆이에요! 꼬리 흔드는 소리가 나요.'][t]); };
    $('#acts').onclick = e => { if (e.target.id === 'again1') start(); };
  },
  sea(st) {
    const show = stack(st, ['dh_wait', 'dh_catch']); show(0); st.insertAdjacentHTML('beforeend', '<b class="bite" hidden>물었슈!</b>');
    let state = 'idle', n = 0, run = 0; const bite = $('.bite', st);
    const set = (s, t, off) => { state = s; acts(btn('rod', t, off)); };
    set('idle', '낚싯대 던지기'); say('다한: “서두르지 말어~ 기다리는 게 반이여.”');
    const pull = () => {
      const me = ++run;
      if (state === 'idle') { show(0); set('wait', '당기기'); say('찌가 흔들흔들. 아직이에요.');
        later(() => { if (me !== run) return; state = 'bite'; bite.hidden = false; say('지금이에요!');
          later(() => { if (me !== run) return; bite.hidden = true; set('idle', '다시 던지기'); say('다한: “아이고, 놓쳤네~ 괜찮어, 또 오는겨.”'); }, 1500); }, 1400 + Math.random() * 2400); }
      else if (state === 'wait') { set('idle', '다시 던지기'); say('너무 일찍 당겼어요. 미끼만 사라졌어요.'); }
      else { bite.hidden = true; n++; nudge(st);
        if (n === 1) { set('idle', '한 번 더 던지기'); say('낡은 장화가 올라왔어요. 다한: “…이건 못 먹는디.”'); }
        else { show(1); set('idle', '또 낚시하기'); win('sea', '고등어예요! 다한: “크다 커~” 저 멀리서 복길: “그거 팔지 마라!!!”'); n = 1; } } };
    $('#acts').onclick = e => { if (e.target.id === 'rod') pull(); };
    st.onclick = () => { if (state !== 'idle') pull(); };
  },
  city(st) {
    const names = Object.keys(FOOD), show = stack(st, ['gs_i_n', 'gs_eat', 'gs_i_s']); show(1);
    st.insertAdjacentHTML('beforeend', '<div class="call" hidden></div>'); const call = $('.call', st);
    let round = 0, seq = [], at = 0, open = false, run = 0;
    const svg = f => `<svg viewBox="0 0 100 100" aria-hidden="true">${FOOD[f]}</svg>`;
    const menu = () => acts('<div class="menu">' + names.map(f => `<button type="button" data-f="${f}"${open ? '' : ' disabled'}>${svg(f)}<span>${f}</span></button>`).join('') + '</div>');
    const order = () => { const me = ++run; open = false; at = 0; seq = Array.from({ length: round + 2 }, () => names[Math.random() * 4 | 0]); show(0); menu(); say(`${round + 1}번째 그릇. 순서를 잘 보세요.`);
      seq.forEach((f, i) => { later(() => { if (me === run) { call.hidden = false; call.innerHTML = svg(f) + `<b>${f}</b>`; } }, 700 + i * 1000); later(() => { if (me === run) call.hidden = true; }, 1500 + i * 1000); });
      later(() => { if (me === run) { open = true; menu(); say('한강수: “담아 봐라.”'); } }, 800 + seq.length * 1000); };
    acts(btn('cook', '앞치마 두르기')); say('한강수: “손이 모자라던 참이다.”');
    $('#acts').onclick = e => { if (e.target.id === 'cook') { round = 0; return order(); }
      const b = e.target.closest('[data-f]'); if (!b || !open) return;
      if (b.dataset.f !== seq[at]) { open = false; nudge(st); acts(btn('retry', '다시 보기')); $('#retry').onclick = ev => { ev.stopPropagation(); order(); }; return say(`한강수: “${seq[at]} 차례다. 괜찮다, 다시 해.”`); }
      at++; say(seq.slice(0, at).join(', '));
      if (at === seq.length) { round++; open = false;
        if (round < 3) { menu(); show(2); say('한강수: “잘했다. 다음.”'); later(order, 1100); }
        else { show(1); acts(btn('cook', '한 번 더 돕기')); win('city', '한강수: “수고했다. 앉아라, 밥은 먹고 가야지.” 이한: “제 것은 외상으로 부탁드립니다.”'); } } };
  },
};

const hud = p => `<p class="hud">[#1｜2027.04.05월요일｜${p.hud}]</p>`;
const WORLD = () => `<div class="world"><div class="wrap">${hud(PLACES.world)}
  <h2>모두 잠들었어요.<br>당신만 빼고요.</h2>
  <p class="lead">1년 전, 나른한 공기 물질 ‘꿈공기’가 솜나라에 퍼졌어요. 사람과 동물 대부분이 깨지 않는 잠에 빠졌고, 나라는 그대로 폐쇄됐어요. 깨어 있는 사람은 얼마 없어요.</p>
  <div class="terms">${[['hero', '꿈공기', '잘 마른 이불 냄새가 나요. 식물은 엄청나게 자라게 하고, 다른 물질과 섞이면 새로운 것을 만들어요.', '82% 0;height:100%;object-position:82% 50%'], ['dy_zz', '양', '영원한 잠에 빠진 사람을 이렇게 불러요. 죽은 게 아니에요. 고르게 숨을 쉬며 자고 있어요.', '38% 0'], ['sm_o_n', '면역자', '잠들지 않은 사람이에요. 그 대신 사는 곳에 맞춰 몸이 변했어요. 나무껍질이나 새싹, 꽃처럼요.', '50% 0'], ['mon1', '하얀생물', '원자로에서 생겨난, 스스로 움직이는 하얀 액체예요. 맨살에 닿으면 안 돼요.', '55% 0']]
    .map(([i, t, d, o]) => `<div><div class="pic"><img src="img/${i}.webp" alt="" style="object-position:${o}"></div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div>
  <div class="sick"><div class="wrap"><h2 class="sec">하얀생물에 닿으면 이렇게 돼요</h2><ol class="steps"><li style="--m:15%"><h3>접촉</h3><p>해독물질로 닦으면 돌아와요.</p></li><li style="--m:55%"><h3>번짐</h3><p>아직은 돌아올 수 있어요.</p></li><li style="--m:100%"><h3>잠식</h3><p>되돌릴 수 없어요. 죽지는 않지만, 몸이 변해 가요.</p></li></ol></div></div>
  <div class="you"><div class="wrap"><div><h2>그리고 당신</h2><p>밖에서 들어온 유랑 탐험자예요. 몸이 하나도 변하지 않은 면역자고요. 폐쇄 구역에 들어온 지 사흘째, 갈림길에 서 있어요. 어디로 가서 누구를 깨우고, 누구와 싸우고, 누구와 밥을 먹을지는 당신이 정해요.</p></div>
  <div class="ways">${KEYS.slice(1).map(k => `<button type="button" data-go="${k}" aria-label="${PLACES[k].tab} 보기">${pic(PLACES[k].img, PLACES[k].alt)}</button>`).join('')}</div></div></div></div>`;

const PLACE = (k, p) => `<div class="place"><img src="img/${p.img}.webp" width="1216" height="832" alt="${p.alt}"></div>
  <div class="wrap">${hud(p)}<div class="top"><div><h2>${p.title}</h2><p>${p.text}</p><ul class="spots">${p.spots.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul></div>
  <div class="ask" aria-label="의뢰"><b>${p.ask[0]}</b>${p.ask.slice(1).map(c => ` └ ${c}<br>`).join('')}</div></div></div>
  <div class="wrap" style="padding-top:0"><h2 class="sec">이곳의 사람들</h2><div class="cast" style="--n:${p.people.length === 3 ? 3 : 2}">${p.people.map(card).join('')}</div></div>
  <section class="meet" id="game"></section>${SECRET[k] ? '<section class="meet" id="meet"></section>' : ''}`;

let now;
function open(k, jump) {
  if (!PLACES[k]) k = 'world';
  if (k !== now) {
    timers.forEach(clearTimeout); timers = []; now = k; document.body.dataset.view = k;
    document.body.style.setProperty('--cot', cotton(getComputedStyle(document.body).getPropertyValue('--bg').trim()));
    view.innerHTML = k === 'world' ? WORLD() : PLACE(k, PLACES[k]); if (PLAY[k]) game(k); if (SECRET[k]) cover(k);
    $('#tabs').innerHTML = KEYS.map(t => `<button type="button" data-go="${t}" aria-current="${t === k}"><span aria-hidden="true">${PLACES[t].icon}</span>${PLACES[t].tab}</button>`).join('');
  }
  if (jump) scrollTo({ top: $('#hero').offsetHeight - 64, behavior: 'instant' });
}
const go = k => { if (location.hash === '#' + k) open(k, true); else location.hash = k; };
addEventListener('hashchange', () => open(location.hash.slice(1), true));
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'), s = e.target.closest('#signs a'), f = e.target.closest('.face');
  if (g) { if (term.open) term.close(); go(g.dataset.go); if (g.dataset.game) setTimeout(() => $('#game')?.scrollIntoView({ block: 'start' }), 120); }
  if (s) { e.preventDefault(); go(s.getAttribute('href').slice(1)); }
  if (f) { const c = f.dataset.c, L = FACES[c] || ['n', 'b'].map(x => `${c}_o_${x}`), i = (+f.dataset.i + 1) % L.length; f.dataset.i = i; $('img', f).src = `img/${L[i]}.webp`; }
});

/* 단말기 */
const ask = $('#ask'), term = $('#term'), screen = $('#screen');
function board() {
  screen.className = 'screen'; screen.innerHTML = '<h2>📟 안 자는 사람들｜의뢰 게시판 🔋1%</h2>' + KEYS.slice(1).map(k => `<button type="button" data-go="${k}"><b>${PLACES[k].ask[0]}</b>${PLACES[k].ask.slice(1).map(c => `<i>└ ${c}</i>`).join('')}</button>`).join(''); term.showModal();
}
function secret() {
  screen.className = 'screen'; screen.innerHTML = '<h2>📟 안 자는 사람들｜새 글 1개 🔋0%</h2><div class="post"><b>🚩 [갈림길] 안 자는 사람이 한 명 늘었대요</b>' + ['결국 왔군. 장갑은 껴라.', '내 점괘에 다 나와 있었다!!!', '어여 와유~', '밥은 먹었냐.', '가진 거 다 들고 왔냐 ㅋㅋ', '몽!'].map(c => `<i>└ ${c}</i>`).join('') + '</div><div class="post"><b>잘 자라는 인사는 하지 않을게요.<br>내일도 깨어 있어 주세요.</b></div>'; term.showModal();
}
$('#pick').onclick = board;
$('#off').onclick = () => { screen.classList.add('dead'); setTimeout(() => term.close(), 500); };
term.onclick = e => { if (e.target === term) term.close(); };

function trace() {
  const n = KEYS.slice(1).filter(k => found.has(k)).length;
  $('#trace').innerHTML = `<p>${n < 4 ? '지역마다 미니게임이 하나씩 있어요. 넷을 모두 깨면 꺼진 단말기에 불이 켜져요.' : '단말기에 불이 켜졌어요! 새 글이 올라와 있어요.'}</p>
  <div class="pda${n > 3 ? ' lit' : ''}"><div class="glass">${n > 3 ? '새 글 1개' : n ? '…지직…' : ''}</div><div class="cells" role="group" aria-label="배터리 네 칸 중 ${n}칸">${KEYS.slice(1).map(k => `<button type="button" data-go="${k}" data-game="1" class="${found.has(k) ? 'on' : ''}" aria-label="${PLACES[k].tab} 미니게임${found.has(k) ? ', 완료' : ''}">${PLACES[k].icon}</button>`).join('')}</div></div>${n < 4 ? '' : btn('again', '단말기 확인하기') + '<br><button class="skip" type="button" id="redo">처음부터 다시 모으기</button>'}`;
  if (n > 3) { $('#again').onclick = secret; $('#redo').onclick = () => { found.clear(); try { localStorage.removeItem('som-met'); } catch {} trace(); }; }
}

/* 한참 가만히 있으면 졸려요 (한 번만) */
let idle, slept = false; const lids = $('#lids');
const wake = () => { lids.classList.remove('on'); clearTimeout(idle); if (!slept) idle = setTimeout(() => { if (term.open || document.hidden) return wake(); slept = true; lids.classList.add('on'); }, 60000); };
['pointerdown', 'pointermove', 'scroll', 'keydown', 'touchstart'].forEach(t => addEventListener(t, wake, { passive: true })); wake();

open(location.hash.slice(1), !!PLACES[location.hash.slice(1)]); trace();
}
