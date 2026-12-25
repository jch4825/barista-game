/**
 * 엔딩 화면(PRD 5.8 · docs/story.md 9장): 대본의 album() · eyes() · credits() 비트가 부름(runner.js → ov.album · ov.eyes · ov.credits)
 *  모션 그래픽(2026-12-25 사용자, 검수 13.133): 그림은 js/ui/motion.js 의 움직이는 그림(컷마다의 카메라는 js/data/motion.js).
 *  움직임 줄이기 · 차분 모드에서는 모두 멈춘 그림. 글 · 목소리 · [다음]은 어느 모습에서나 같음
 *  - album(): 단골 8명의 액자. 3단계에서 열린 비밀 장면(store.album())은 그림 + 제목 + 한 줄, 아니면 '아직 모르는 이야기'
 *    사진을 크게 보았다가 벽의 제자리에 걸림(액자는 못에 걸려 조금 흔들림).
 *    액자가 하나씩 걸리며 아래 글띠에 그 사람의 이야기 · 늘 마시던 것을 보여 주고 읽어 줌. 다 걸린 뒤 액자를 누르면 다시 봄
 *  - eyes(): 같은 한 해를 사장님의 눈으로 본 11컷(js/data/eyes.js). 대본에서 본 장면(flag 'seen')은 보통 빠르기,
 *    처음 보는 장면은 '처음 보는 장면' 표시 + 줄 사이를 더 길게(PRD 5.6 ✅ 알림 없이 숨긴 것을 엔딩에서 한꺼번에)
 *    눈을 뜨듯 열리고, 그림은 김처럼 번지며 바뀌고, 계절이 바뀔 때 꽃잎 · 낙엽 · 눈이 지나감. 오른쪽 위 잔 둘레의 고리가 한 해만큼 차오름
 *  - credits(): 그 학생이 본 한 해의 장면이 노래를 따라 흐르고, 오른쪽에 이름이 읽는 말에 맞춰 떠오름(js/data/eyes.js CREDIT_ROLL)
 *  글은 화면 + 읽어 주기(tts) + 화면 낭독(announce). 시간 제한 없음: [계속]·[다음]을 누를 때까지 기다림.
 *  목소리를 자르지 않기(2026-10-31): 읽는 중에 [다음]을 누르면 '말이 끝나면 넘어가요', 한 번 더 누르면 바로 넘어감.
 *  그림이 없으면 CG 임시 그림(cg-placeholder.js, '대체 요망')을 작게 줄여 씀.
 */

import { h, sleep, dur, announce } from '../core/dom.js';
import { input } from '../core/input.js';
import { tts } from '../av/tts.js';
import { audio } from '../av/audio.js';
import { store } from '../core/store.js';
import { img } from '../core/assets.js';
import { REGULARS } from '../data/regulars.js';
import { CHARS, faceHTML } from '../data/characters.js';
import { cgPlaceholder } from './cg-placeholder.js';
import { moPlayer, moMoves, moWarm, moForget } from './motion.js';
import { MOTION } from '../data/motion.js';
import { CGS } from '../data/cg.js';
import { CONFIG } from '../config.js';
import { fill } from '../core/text.js';
import { ALBUM_ORDER, ALBUM_SAY, albumSpeech, usualOf, EYES, EYES_INTRO, EYES_OUTRO, EYES_SAY, EYES_BONUS, CREDIT_ROLL, CREDIT_THANKS, creditSpeech } from '../data/eyes.js';

const layer = () => document.getElementById('layer-overlay');

function mount(el) {
  layer().append(el);
  input.pushScope(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  return () => {
    input.popScope(el);
    el.classList.remove('is-in');
    el.classList.add('is-out');
    setTimeout(() => el.remove(), dur(260));
  };
}

/** CG 한 장(그림이 있으면 그림, 없으면 임시 그림). small 이면 1920×1080 판을 줄여 넣음 */
function cgView(id, small = false) {
  const u = img.url('cg', `cg_${id}`);
  if (u) return h('img', { class: 'en-cg-img', src: u, alt: '', draggable: 'false' });
  const ph = cgPlaceholder(id);
  if (!ph) return h('div', { class: 'en-cg-empty' });
  return small ? h('div', { class: 'en-cg-mini' }, ph) : ph;
}

/** 읽어 주기를 기다림(목소리가 꺼져 있으면 글 길이만큼 쉼) */
async function readLine(text, who, slow) {
  const s = store.settings();
  const t0 = performance.now();
  await tts.speak(text, who);
  const spoke = performance.now() - t0;
  const want = Math.min(6000, 900 + String(text).length * 55) * (slow ? 1.35 : 1);
  if (s.voice === 'off' || spoke < 300) await sleep(Math.max(0, want - spoke));
  await sleep(slow ? 1100 : 450);
}

/**
 * [다음] 단추 하나로 '읽는 중이면 다 읽고 넘어가기 · 한 번 더 누르면 바로'를 처리
 * step(run): run(ctl) 이 읽기 작업(ctl.cancelled() · ctl.queued()). 다음으로 넘어갈 때 resolve
 */
function stepper(btn, label) {
  let cur = null;
  const setLabel = (t) => { btn.querySelector('span').textContent = t; };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const c = cur;
    if (!c || btn.disabled) return;
    // 목소리가 꺼져 있으면(끄기 · 버튼으로만) 끝날 말이 없으니 바로 넘어감
    if (c.reading && !c.queued && store.settings().voice === 'auto') {
      c.queued = true;
      btn.classList.add('is-queued');
      setLabel('말이 끝나면 넘어가요');
      announce('말이 끝나면 넘어가요. 바로 넘어가려면 한 번 더 누르세요.');
      return;
    }
    tts.stop();
    c.release();
  });
  return {
    label(t) { label = t; setLabel(t); },
    step(run) {
      return new Promise((resolve) => {
        const c = { queued: false, reading: true, cancelled: false };
        c.release = () => {
          if (c.cancelled) return;
          c.cancelled = true;
          if (cur === c) cur = null;
          btn.classList.remove('is-queued');
          setLabel(label);
          resolve();
        };
        cur = c;
        btn.classList.remove('is-queued');
        setLabel(label);
        // 되감기 · 나가기로 창이 지워졌으면(ov.clearAll) 읽기를 그만둠: 지운 뒤에도 다른 화면 위로 읽어 주었음
        run({ cancelled: () => c.cancelled || !btn.isConnected, queued: () => c.queued }).then(() => { c.reading = false; if (c.queued) c.release(); });
      });
    },
  };
}

const nextBtn = (label = '다음') => h('button', { class: 'btn btn-main en-next' }, h('span', { text: label }), h('b', { 'aria-hidden': 'true', text: ' ▶' }));

/* ---------- 단골 앨범 ---------- */

export async function album() {
  const opened = store.album();
  const capName = h('b', { class: 'al-cap-name' });
  const capTitle = h('span', { class: 'al-cap-title' });
  const capLine = h('p', { class: 'al-cap-line' });
  const capUsual = h('p', { class: 'al-cap-usual' });
  const cap = h('div', { class: 'al-cap' }, h('div', { class: 'al-cap-head' }, capName, capTitle), capLine, capUsual);
  const frames = ALBUM_ORDER.map((who) => {
    const r = REGULARS[who];
    const open = Boolean(opened[who]);
    const pic = open ? cgView(r.album.cg, true)
      : h('div', { class: 'al-closed' }, h('span', { class: 'al-face', html: faceHTML(who, 'normal') }), h('i', { 'aria-hidden': 'true', text: '?' }));
    return h('button', {
      class: `al-frame ${open ? 'is-open' : 'is-closed'}`,
      style: { '--accent': CHARS[who]?.color || '#C9A45C' },
      'aria-label': `${r.name}. ${open ? r.album.title : ALBUM_SAY.closed}`,
      'data-who': who,
    }, h('div', { class: 'al-pic' }, pic), h('span', { class: 'al-name', text: r.name }), h('span', { class: 'al-title', text: open ? r.album.title : ALBUM_SAY.closed }));
  });
  const go = nextBtn('계속');
  const el = h('section', { class: 'ov ov-album', role: 'dialog', 'aria-label': ALBUM_SAY.title },
    h('header', { class: 'al-head' }, h('h2', { text: ALBUM_SAY.title }), h('p', { class: 'al-sub', text: ALBUM_SAY.sub })),
    h('div', { class: 'al-grid' }, ...frames.map((f) => h('div', { class: 'al-slot' }, f))), cap, go); // al-slot: 못과 빈 자리
  const close = mount(el);
  const step = stepper(go, '계속');
  let all = false;
  // 열린 사진은 크게 들어 보였다가(움직이는 그림) 벽의 제자리로. 화면 배율과 상관없는 판의 자리(offset)로 셈
  const pl = moMoves() ? moPlayer({ shade: 0.25 }) : null;
  if (pl) pl.home = el;
  let big = null;
  const lift = (i) => {
    const f = frames[i];
    const who = f.dataset.who;
    if (!pl || !opened[who]) return;
    const grid = f.offsetParent;
    const x = grid.offsetLeft + f.offsetLeft + f.offsetWidth / 2;
    const y = grid.offsetTop + f.offsetTop;
    f.style.setProperty('--tx', `${960 - x}px`);
    f.style.setProperty('--ty', `${178 - y}px`);
    f.classList.add('is-big');
    big = f;
    pl.el.classList.add('is-off'); // 그림이 준비된 뒤에 액자의 사진 위로(앞 사람의 그림이 비치지 않게)
    f.querySelector('.al-pic').append(pl.el);
    pl.show(REGULARS[who].album.cg, { cut: true, spec: MOTION.drift[i % MOTION.drift.length] }).then(() => { if (big === f) pl.el.classList.remove('is-off'); });
    moWarm(...ALBUM_ORDER.slice(i + 1).filter((w) => opened[w]).slice(0, 1).map((w) => REGULARS[w].album.cg));
  };
  const hang = async () => {
    const f = big;
    if (!f) return;
    big = null;
    f.classList.remove('is-big');
    pl.el.classList.add('is-off');
    await sleep(650);
    if (!big) pl.el.remove();
  };
  let look = 0; // 액자를 다시 누른 차례

  const showCap = (who) => {
    const r = REGULARS[who];
    const open = Boolean(opened[who]);
    frames.forEach((f) => f.classList.toggle('is-cur', f.dataset.who === who));
    capName.textContent = r.name;
    capTitle.textContent = open ? r.album.title : ALBUM_SAY.closed;
    capLine.textContent = open ? r.album.line : ALBUM_SAY.closedNote;
    capUsual.textContent = `늘 마시던 것 · ${usualOf(who)}`;
    cap.classList.add('on');
    cap.classList.toggle('is-closed', !open);
    announce(`${albumSpeech(who, open)} ${open ? '' : ALBUM_SAY.closedNote}`);
  };
  // 다 걸린 뒤에는 액자를 눌러 다시 보고 들음
  frames.forEach((f) => f.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!all) return;
    const who = f.dataset.who;
    const my = ++look;
    const again = async () => {
      if (big && big !== f) { big.classList.remove('is-big'); big = null; pl.el.remove(); }
      if (!big) lift(frames.indexOf(f));
      showCap(who);
      await Promise.all([tts.speak(albumSpeech(who, Boolean(opened[who])), 'sys', { force: true }), sleep(3200)]);
      if (my === look && el.isConnected) await hang();
    };
    again();
  }));
  go.focus({ preventScroll: true });
  audio.sfx('page');
  announce(`${ALBUM_SAY.title}. ${ALBUM_SAY.sub}`);
  await step.step(async (ctl) => {
    await Promise.all([tts.speak(`${ALBUM_SAY.title}. ${ALBUM_SAY.sub}`, 'sys'), sleep(1200)]);
    for (const [i, who] of ALBUM_ORDER.entries()) {
      if (ctl.cancelled() || ctl.queued()) break;
      lift(i);
      frames[i].classList.add('on');
      audio.sfx(opened[who] ? 'good' : 'tap');
      showCap(who);
      await readLine(albumSpeech(who, Boolean(opened[who])), 'sys', false);
      if (!ctl.cancelled()) await hang();
    }
    frames.forEach((f) => f.classList.add('on'));
    all = true;
    if (ctl.cancelled() || ctl.queued()) return;
    frames.forEach((f) => f.classList.remove('is-cur'));
    cap.classList.remove('is-closed');
    capName.textContent = '';
    capTitle.textContent = '';
    capLine.textContent = ALBUM_SAY.end;
    capUsual.textContent = '액자를 누르면 다시 볼 수 있어요.';
    announce(ALBUM_SAY.end);
    await tts.speak(ALBUM_SAY.end, 'sys');
  }); // 다 읽은 뒤에는 학생이 [계속]을 누를 때까지 기다림(액자를 다시 볼 시간)
  tts.stop();
  look += 1;
  close();
  setTimeout(() => pl?.destroy(), dur(300));
  await sleep(dur(300));
}

/* ---------- 사장의 눈 ---------- */

/** 김이 오르는 잔(선으로 그려짐) */
const CUP_LINE = `<svg viewBox="0 0 200 200" aria-hidden="true">
  <path class="ln" pathLength="100" d="M52 92 H138 V126 C138 150 122 160 95 160 C68 160 52 150 52 126 Z"/>
  <path class="ln" pathLength="100" d="M138 102 C166 98 166 138 136 136"/>
  <path class="ln" pathLength="100" d="M40 172 H150"/>
  <path class="st" pathLength="100" d="M78 78 C70 66 86 58 78 44 C72 34 82 28 78 20"/>
  <path class="st" pathLength="100" d="M110 78 C102 66 118 58 110 44 C104 34 114 28 110 20"/>
</svg>`;

const SEASON_SWEEP = { 봄: 'petal', 여름: 'dust', 가을: 'leaf', 겨울: 'snow' };
const seasonOf = (when) => String(when || '').split(' ')[0];

export async function eyes() {
  const seenMap = store.flag('seen') || {};
  const pl = moPlayer({ cls: 'ey-mo', sepia: document.body.classList.contains('contrast') ? 0 : 0.24, shade: 0.55 });
  const still = pl.mode === 'still';
  const stageEl = h('div', { class: 'ey-stage' });
  const chip = h('p', { class: 'ey-chip' });
  const fresh = h('p', { class: 'ey-fresh', text: EYES_SAY.fresh });
  const count = h('p', { class: 'ey-count' });
  const lines = h('div', { class: 'ey-lines' });
  const season = h('p', { class: 'ey-season', 'aria-hidden': 'true' });
  // 한 해의 고리: 컷이 넘어갈 때마다 잔 둘레가 차오름
  const ring = h('div', { class: 'ey-ring', 'aria-hidden': 'true' },
    h('span', { html: '<svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" pathLength="100" transform="rotate(-90 60 60)"/></svg>' }), h('b'));
  const title = h('div', { class: 'ey-title', 'aria-hidden': 'true' }, h('span', { class: 'ey-cup', html: CUP_LINE }), h('b', { text: EYES_SAY.title }), h('i'), h('span', { class: 'ey-sub', text: EYES_SAY.sub }));
  const go = nextBtn('다음');
  const el = h('section', { class: 'ov ov-eyes is-title', role: 'dialog', 'aria-label': EYES_SAY.title },
    stageEl, title, season,
    h('header', { class: 'ey-head' }, h('h2', { text: EYES_SAY.title }), count, fresh), ring,
    h('div', { class: 'ey-box' }, h('span', { class: 'ey-who', html: faceHTML('owner', 'normal') }), h('div', { class: 'ey-text' }, chip, lines)), go);
  const close = mount(el);
  pl.home = el;
  const step = stepper(go, '다음');
  go.focus({ preventScroll: true });
  let now = ''; // 지금 계절
  let opened = false; // 첫 그림은 눈을 뜨듯이

  /** 한 장면: 그림을 바꾸고 줄을 하나씩. 다 읽으면 [다음]을 기다림 */
  const page = async ({ cg = null, when = '', head = '', n = 0, isFresh = false, body = [], next = null }) => {
    el.classList.remove('is-talk');
    const turn = SEASON_SWEEP[seasonOf(when)] && seasonOf(when) !== now ? seasonOf(when) : '';
    if (turn) now = turn;
    if (cg) {
      moWarm(cg, next);
      if (img.url('cg', `cg_${cg}`)) {
        if (!pl.el.isConnected) stageEl.replaceChildren(pl.el);
        await pl.show(cg, { lid: !opened, sweep: turn ? SEASON_SWEEP[turn] : null });
      } else stageEl.replaceChildren(cgView(cg));
      opened = true;
      store.unlockPhoto(`cg_${cg}`); // 본 장면은 수첩 '장면 앨범'에(대본의 cg() 비트와 같이)
      const s = MOTION[cg]?.sfx;
      if (s) setTimeout(() => { if (el.isConnected) audio.sfx(s[1]); }, s[0] * 1000);
    }
    el.classList.toggle('is-title', !cg);
    stageEl.classList.toggle('on', Boolean(cg));
    chip.textContent = head;
    chip.hidden = !head;
    count.textContent = n ? `${n} / ${EYES.length}` : '';
    fresh.hidden = !isFresh;
    el.classList.toggle('is-fresh', isFresh);
    ring.classList.toggle('on', Boolean(n));
    ring.style.setProperty('--p', String((n / EYES.length) * 100));
    if (n && ring.lastChild.textContent !== now) { ring.lastChild.textContent = now; ring.classList.remove('is-turn'); void ring.offsetWidth; ring.classList.add('is-turn'); }
    season.textContent = turn;
    season.classList.remove('on');
    if (turn && !still) { void season.offsetWidth; season.classList.add('on'); }
    const rows = body.map((t) => h('p', { class: 'ey-line', text: t }));
    lines.replaceChildren(...rows);
    await step.step(async (ctl) => {
      // 글이 나오기 전에 그림을 먼저 봄(멈춘 그림이면 예전처럼 짧게)
      await sleep(still ? (isFresh ? 900 : 400) : !cg ? 2600 : (turn ? 2500 : 1500) + (isFresh ? 500 : 0));
      if (ctl.cancelled()) return;
      el.classList.add('is-talk');
      for (const [i, row] of rows.entries()) {
        if (ctl.cancelled()) return;
        row.classList.add('on');
        if (cg) pl.line(i);
        announce(`${i === 0 && head ? `${head}. ` : ''}${body[i]}`);
        await readLine(body[i], 'owner', isFresh);
      }
    }); // 다 읽은 뒤에는 [다음]을 누를 때까지 기다림
    rows.forEach((r) => r.classList.add('on'));
  };

  audio.sfx('page');
  announce(`${EYES_SAY.title}. ${EYES_SAY.sub}`);
  moWarm(EYES[0].cg);
  await page({ body: EYES_INTRO });
  for (const [i, cut] of EYES.entries()) {
    await page({ cg: cut.cg, when: cut.when, head: `${cut.when} · ${cut.title}`, n: i + 1, isFresh: !seenMap[cut.n], body: cut.lines, next: EYES[i + 1]?.cg || 'winter_chalk_name' });
  }
  await page({ cg: 'winter_chalk_name', body: EYES_OUTRO, next: EYES_BONUS.cg });
  // 덤 12번째 컷: 그 갈매기(재미 개편 3.2). 감동 뒤의 작은 웃음
  step.label('계속');
  await page({ cg: EYES_BONUS.cg, head: `${EYES_BONUS.when} · ${EYES_BONUS.title}`, body: EYES_BONUS.lines, next: 'ending_last_cup' });
  tts.stop();
  el.classList.remove('is-talk');
  go.disabled = true;
  if (el.isConnected) await pl.shut(); // 눈을 감듯이 끝남
  close();
  setTimeout(() => pl.destroy(), dur(300));
  await sleep(dur(300));
}

/* ---------- 크레디트 ----------
 * 왼쪽: 그 학생이 본 한 해의 장면(봄 → 겨울)이 노래를 따라 천천히 바뀜 · 아래: 함께한 사람들의 얼굴 · 오른쪽: 이름이 읽는 말에 맞춰 하나씩.
 * 다 나온 뒤에도 글은 그대로 있고, [계속]을 누를 때까지 기다림(시간 제한 없음) */

const YEAR_FIRST = ['spring_bus_window', 'spring_first_cup', 'spring_haesun_first', 'spring_gull_bread', 'summer_machine_puff', 'summer_line', 'summer_village_time', 'autumn_first_drip', 'festival_rush', 'autumn_key', 'winter_storm', 'winter_gathering', 'winter_owner_return'];

/** 노래(3분 18초) 동안 보여 줄 수 있는 장면 수(한 장에 7.5초쯤) */
const FILM_MAX = 26;

/** 크레디트에 흐르는 장면: 학생이 본 CG(비밀 장면 · 사장의 눈은 앞에서 봤으니 뺌). 적으면 정해 둔 열세 장 */
function yearCgs() {
  const got = new Set(store.photos());
  const ids = Object.keys(CGS).filter((id) => CGS[id].ep !== 'ending' && !/_secret$/.test(id) && id !== 'winter_chalk_name' && got.has(`cg_${id}`) && img.url('cg', `cg_${id}`));
  if (ids.length < 8) return YEAR_FIRST;
  // 다 본 학생은 마흔 장이 넘어 노래가 끝날 때까지 가을까지만 나왔음(검수 13.134): 봄 → 겨울에서 고르게 골라 노래 안에 겨울까지
  if (ids.length <= FILM_MAX) return ids;
  return Array.from({ length: FILM_MAX }, (_, i) => ids[Math.round((i * (ids.length - 1)) / (FILM_MAX - 1))]);
}

export async function credits() {
  const CAST = ['jieun', 'owner', 'haesun', 'jian', 'do', 'kang', 'han', 'eunju', 'sumin', 'noh'].filter((id) => CHARS[id]);
  const faces = CAST.map((id) => h('figure', { class: 'cr-face', style: { '--accent': CHARS[id].color || '#C9A45C' } },
    h('span', { class: 'cr-face-in', html: faceHTML(id, 'smile') }), h('figcaption', { text: CHARS[id].name })));
  const you = `${fill('{player}')} 님`;
  const [t1, t2] = CONFIG.TITLE.split('ε'); // 앞의 ε 자리에 진짜 3을 뒤집어(처음 화면의 titleMark 와 같음)
  const thanks = h('p', { class: 'cr-thanks', text: CREDIT_THANKS });
  const youEl = h('div', { class: 'cr-sec cr-you' }, h('h3', { text: '그리고 함께 일한 바리스타' }), h('p', { text: you }));
  const secs = [ // 읽는 차례
    h('h2', { 'aria-label': CONFIG.TITLE_SAY }, h('span', { 'aria-hidden': 'true' }, t1, h('span', { class: 'tt-flip3', text: '3' }), t2)),
    ...CREDIT_ROLL.map(([head, names]) => h('div', { class: 'cr-sec' }, h('h3', { text: head }), h('p', { text: names }))),
    thanks,
  ];
  const go = h('button', { class: 'btn btn-main en-next' }, h('span', { text: '계속' }), h('b', { 'aria-hidden': 'true', text: ' ▶' }));
  const pl = moPlayer({ shade: 0.2 });
  const el = h('section', { class: 'ov ov-credits', role: 'dialog', 'aria-label': '크레디트' },
    h('div', { class: 'cr-film' }, pl.el), h('div', { class: 'cr-roll' }, h('span', { class: 'cr-cup', html: CUP_LINE }), ...secs.slice(0, -1), youEl, thanks), h('div', { class: 'cr-wall' }, ...faces), go);
  const close = mount(el);
  pl.home = el;
  go.focus({ preventScroll: true });
  let stopped = false;
  // 되감기 · 나가기로 창이 지워졌으면(ov.clearAll) 그만: 지운 뒤에도 처음 화면 위로 크레디트를 읽어 주었음
  const gone = () => stopped || !el.isConnected;
  // 크레디트 노래(가사 있음)는 읽어 주는 동안만 낮춤(2026-11-01)
  const reading = store.settings().voice === 'auto';
  if (reading) audio.duck(true);

  // 한 해의 장면: 노래(3분 18초)를 따라. 다 돌면 창가의 두 잔에서 멈춤
  (async () => {
    const list = pl.mode === 'still' ? [] : yearCgs();
    for (const [i, id] of list.entries()) {
      if (gone()) return;
      const next = list[i + 1] || 'ending_last_cup';
      await pl.show(id, { lid: i === 0, spec: MOTION.film[id] || MOTION.drift[i % MOTION.drift.length] });
      moWarm(next);
      for (let t = 0; t < 7200 && !gone(); t += 200) await sleep(200);
    }
    if (gone()) return;
    await pl.show('ending_last_cup');
    pl.line(1);
  })();

  // 이름: 읽는 말의 글자 수만큼 지났을 때 하나씩(파일로 읽지 않으면 정해진 사이로)
  (async () => {
    await sleep(dur(900));
    for (const fig of faces) { if (gone()) return; fig.classList.add('on'); await sleep(dur(260)); }
    if (gone()) return;
    announce(`${creditSpeech()} 그리고 함께 일한 바리스타, ${you}.`);
    const said = [CONFIG.TITLE_SAY, ...CREDIT_ROLL.map(([a, b]) => `${a}: ${b}`), CREDIT_THANKS];
    const total = said.reduce((n, t) => n + t.length, 0);
    let at = 0;
    const marks = said.map((t) => { const m = at / total; at += t.length; return m; });
    let done = false;
    const voice = tts.speak(creditSpeech(), 'sys').then(() => { done = true; });
    for (const [i, m] of marks.entries()) {
      const t0 = performance.now();
      while (!gone() && !done) {
        const p = tts.progress();
        if (p !== null ? p >= m - 0.012 : performance.now() - t0 > 1500) break;
        await sleep(80);
      }
      if (gone()) return;
      if (done && i) await sleep(dur(500));
      if (secs[i] === thanks) { youEl.classList.add('on'); await sleep(dur(900)); }
      secs[i].classList.add('on');
    }
    await voice;
    if (gone()) return;
    el.classList.add('is-end');
    if (!stopped) audio.duck(false);
  })();

  await new Promise((resolve) => { go.addEventListener('click', (e) => { e.stopPropagation(); resolve(); }, { once: true }); });
  stopped = true;
  tts.stop();
  if (reading) audio.duck(false);
  close();
  setTimeout(() => { pl.destroy(); moForget(); }, dur(300));
  await sleep(dur(300));
}
