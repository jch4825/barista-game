/**
 * 읽어 주기
 *  1순위: 미리 만든 음성 파일 (Qwen3 TTS → assets/voice/, npm run voices:qwen. 2026-11-05까지는 Supertonic 3)
 *  2순위: 브라우저 음성 합성 (Web Speech API, ko-KR)
 *  음성이 없거나 막혀 있어도 게임은 그대로 진행됩니다.
 */

import { store } from '../core/store.js';
import { speakable, hashKey, sentencesOf } from '../core/text.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voice = null;
let voiceManifest = {};
let fileAudio = null;
let pendingResolve = null;
let seqId = 0; // speakSeq 를 멈추기 위한 번호

// 브라우저 음성일 때 인물별 높낮이·빠르기 (파일 음성은 voice_cast.json 이 결정)
const VOICE_PROFILE = {
  yeonwoo: { pitch: 1.18, rate: 1.0 },
  dohyun: { pitch: 0.92, rate: 1.0 },
  manager: { pitch: 0.78, rate: 0.95 },
  sora: { pitch: 1.3, rate: 1.08 },
  minjae: { pitch: 0.85, rate: 0.92 },
  mom: { pitch: 1.08, rate: 0.95 },
  teacher: { pitch: 1.05, rate: 0.98 },
  jiho: { pitch: 1.0, rate: 1.0 },
  grandma: { pitch: 1.0, rate: 0.85 },
  customer_f: { pitch: 1.2, rate: 1.02 },
  granddaughter: { pitch: 1.35, rate: 1.05 },
  'customer-olive': { pitch: 1.2, rate: 1.04 },
  'customer-coffee': { pitch: 1.1, rate: 1.0 },
  'customer-sporty': { pitch: 1.22, rate: 1.08 },
  'customer-arms': { pitch: 1.0, rate: 1.0 },
  'customer-stripe': { pitch: 0.95, rate: 1.0 },
  jieun: { pitch: 1.12, rate: 0.98 },
  owner: { pitch: 0.8, rate: 0.88 },
  haesun: { pitch: 1.0, rate: 0.84 },
  jian: { pitch: 1.18, rate: 0.96 },
  do: { pitch: 0.85, rate: 0.92 },
  kang: { pitch: 0.72, rate: 0.86 },
  han: { pitch: 0.92, rate: 0.98 },
  eunju: { pitch: 1.15, rate: 1.0 },
  sumin: { pitch: 1.25, rate: 1.04 },
  noh: { pitch: 0.78, rate: 0.86 },
  geum: { pitch: 0.95, rate: 1.2 },
  actor: { pitch: 1.1, rate: 0.95 },
  agent: { pitch: 1.0, rate: 1.15 },
  narr: { pitch: 1.1, rate: 0.96 },
  think: { pitch: 1.15, rate: 0.98 },
  sys: { pitch: 1.0, rate: 1.0 },
};

const RATE = { slow: 0.82, normal: 1.0, fast: 1.18 };

function pickVoice() {
  if (!synth) return;
  const list = synth.getVoices().filter((v) => /ko(-|_)?KR|Korean|한국/i.test(`${v.lang} ${v.name}`));
  if (!list.length) return;
  const rank = (v) => (/Google/i.test(v.name) ? 0 : /Natural|Online/i.test(v.name) ? 1 : /Heami|SunHi|Yuna|InJoon/i.test(v.name) ? 2 : 3);
  voice = list.sort((a, b) => rank(a) - rank(b))[0];
}

if (synth) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

export function voiceKey(voiceId, text) {
  return hashKey(`${voiceId}|${speakable(text).trim()}`);
}

function finishPending() {
  if (pendingResolve) {
    const r = pendingResolve;
    pendingResolve = null;
    r();
  }
}

/** 읽어 주기 음량: 전체 소리보다 조금 크게. 전체 소리를 끄면(0) 읽어 주기도 소리 없음 */
const voiceVol = (s, plus) => (s.volMaster > 0 ? Math.min(1, s.volMaster + plus) : 0);

function speakFile(path, s) {
  return new Promise((resolve) => {
    const a = new Audio(`./assets/voice/${path}`);
    a.volume = voiceVol(s, 0.15);
    a.playbackRate = RATE[s.voiceRate] || 1;
    a.preservesPitch = true;
    fileAudio = a;
    pendingResolve = resolve;
    // 이 말의 끝만 이 말을 풂: 멈춘 앞 말의 늦은 끝 · 오류(pause 뒤 play() 의 AbortError)가 다음 말을 일찍 끝내지 않게
    const end = () => { if (pendingResolve === resolve) finishPending(); };
    a.onended = end;
    a.onerror = end;
    a.play().catch(end);
  });
}

function speakSynth(line, who, s) {
  if (!synth) return Promise.resolve();
  if (!voice) pickVoice();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(line);
    const prof = VOICE_PROFILE[who] || VOICE_PROFILE.narr;
    u.lang = 'ko-KR';
    if (voice) u.voice = voice;
    u.pitch = prof.pitch;
    u.rate = prof.rate * (RATE[s.voiceRate] || 1);
    u.volume = voiceVol(s, 0.2);
    pendingResolve = resolve;
    // synth.cancel() 뒤 앞 말의 onerror('interrupted')는 늦게 옴: 이 말의 것일 때만 풂
    const end = () => { if (pendingResolve === resolve) finishPending(); };
    u.onend = end;
    u.onerror = end;
    setTimeout(end, 1500 + line.length * 260);
    try { synth.speak(u); } catch (e) { end(); }
  });
}

export const tts = {
  async init() {
    try {
      const res = await fetch('./assets/voice/manifest.json', { cache: 'no-store' });
      if (res.ok) voiceManifest = (await res.json()).lines || {};
    } catch (e) {
      voiceManifest = {};
    }
  },

  available() {
    return Object.keys(voiceManifest).length > 0 || Boolean(synth && synth.getVoices().length);
  },

  fileCount() { return Object.keys(voiceManifest).length; },

  /**
   * 말하기. 끝나면 resolve.
   * force: '버튼으로만' 설정에서도 다시 듣기 버튼처럼 직접 요청한 경우
   */
  speak(text, who = 'narr', opts = {}) {
    seqId += 1;
    return play(text, who, opts);
  },

  /**
   * 여러 문장을 차례로 읽기. 바뀌는 문장(결과 화면 요약 등)을 조각으로 나누면
   * 조각마다 미리 만든 음성 파일을 쓸 수 있습니다. 다른 speak·stop 이 오면 멈춥니다.
   */
  async speakSeq(parts, who = 'sys', opts = {}) {
    const my = ++seqId;
    for (const part of parts) {
      if (my !== seqId) return;
      await play(part, who, opts);
    }
  },

  stop() {
    seqId += 1;
    halt();
  },

  /** 지금 읽는 말이 얼마나 지났는지(0~1, 문장마다 나눠 읽을 때는 말 전체에서). 파일로 읽고 있지 않으면 null (엔딩 크레디트가 말에 맞춰 떠오름) */
  progress() {
    const d = fileAudio?.duration;
    const p = d > 0 && Number.isFinite(d) ? fileAudio.currentTime / d : null;
    return partSpan ? partSpan[0] + (p || 0) * partSpan[1] : p;
  },
};

function play(text, who, { force = false } = {}) {
  const s = store.settings();
  // 읽지 않는 새 말(소리 끄기 · 빈 말)도 앞 말은 멈춤: 지난 말이 다음 장면 위로 이어지지 않게. '버튼으로만'의 저절로 읽기는 학생이 누른 다시 듣기를 끊지 않음
  if (s.voice === 'off') { halt(); return Promise.resolve(); }
  if (!force && s.voice !== 'auto') return Promise.resolve();
  const line = speakable(text).trim();
  if (!line) { halt(); return Promise.resolve(); }
  halt();
  const path = voiceManifest[voiceKey(who, text)];
  if (path) return speakFile(path, s);
  // 여러 문장을 한 번에 이어 붙인 말(작업대의 '우유가 빠졌어요. 에스프레소는 빼요.' 등)은 통째로는 파일이 없음:
  // 문장마다 나눠 그 문장의 음성 파일로 차례로 읽고, 파일이 없는 문장만 브라우저 음성(2026-11-06 사용자 '음성 소리가 다르다', 검수 13.63)
  const parts = sentencesOf(line);
  if (parts.length > 1 && parts.some((p) => voiceManifest[voiceKey(who, p)])) return playParts(parts, who, s);
  return speakSynth(line, who, s);
}

/** 문장마다 차례로: 파일이 있으면 파일, 없으면 브라우저 음성. 다른 말 · 멈춤이 오면(seqId · halt) 그만 */
async function playParts(parts, who, s) {
  const my = seqId;
  const total = parts.reduce((n, p) => n + p.length, 0);
  let at = 0;
  for (const p of parts) {
    if (my !== seqId) return;
    partSpan = [at / total, p.length / total];
    at += p.length;
    const path = voiceManifest[voiceKey(who, p)];
    await (path ? speakFile(path, s) : speakSynth(p, who, s));
  }
}

let partSpan = null; // playParts 가 읽는 문장의 자리 [시작, 길이] (말 전체 = 1)

function halt() {
  partSpan = null;
  if (fileAudio) {
    fileAudio.onended = null;
    fileAudio.onerror = null;
    try { fileAudio.pause(); } catch (e) { /* 무시 */ }
    fileAudio = null;
  }
  if (synth) {
    try { synth.cancel(); } catch (e) { /* 무시 */ }
  }
  finishPending();
}
