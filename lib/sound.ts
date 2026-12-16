let ctx: AudioContext | null = null;
let muted = false;
let volume = 1;
export const setVolume = (v: number) => { volume = v; };
export const setMuted = (m: boolean) => { muted = m; };

export const needsTap = () => !muted && volume > 0 && ctx?.state !== "running";

export function unlock() {
  if (!ctx || ctx.state === "closed") ctx = new AudioContext();
  if (ctx.state === "running") return;
  void ctx.resume();
  const silent = ctx.createBufferSource();
  silent.buffer = ctx.createBuffer(1, 1, 22050);
  silent.connect(ctx.destination);
  silent.start();
}

function tone(from: number, to: number, dur: number, type: OscillatorType = "sine", vol = 0.12, delay = 0) {
  if (muted || !volume || !ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * volume), t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  click: () => tone(900, 620, 0.045, "triangle", 0.07),
  open: () => { tone(300, 560, 0.1, "sine", 0.09); tone(600, 880, 0.08, "triangle", 0.04, 0.05); },
  close: () => { tone(560, 300, 0.1, "sine", 0.09); },
  pop: () => { tone(320, 720, 0.14); tone(640, 1150, 0.16, "sine", 0.07, 0.07); },
  pick: () => tone(1700, 1300, 0.035, "triangle", 0.06),
  drop: () => { tone(190, 75, 0.13, "sine", 0.3); tone(520, 260, 0.05, "triangle", 0.09); },
  done: () => { tone(700, 330, 0.16); tone(460, 200, 0.2, "sine", 0.08, 0.08); },
};
