// 소리는 버튼을 눌렀을 때만 켜져요.
const Sound = (() => {
  let ctx, gain, src, on = false, job = 0;
  const bufs = {}, $ = id => document.getElementById(id);
  const load = async url => bufs[url] ||= await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
  async function play() {
    const me = ++job, t = BGM[0];
    if (src) { const s = src, g = gain; src = null; g.gain.setTargetAtTime(0, ctx.currentTime, .25); setTimeout(() => s.stop(), 1200); }
    if (!on || !t) return;
    let b; try { b = await load(t.file); } catch { $('sound').lastElementChild.textContent = '음악을 못 불러왔어요'; return; }
    if (me !== job || !on) return;
    gain = ctx.createGain(); gain.gain.value = 0; gain.gain.setTargetAtTime(t.vol ?? .7, ctx.currentTime, .8); gain.connect(ctx.destination);
    src = ctx.createBufferSource(); src.buffer = b; src.loop = true; src.loopStart = t.loop || 0; src.loopEnd = t.end || b.duration; src.connect(gain); src.start();
  }
  function paint() {
    $('sound').setAttribute('aria-pressed', on); $('sound').lastElementChild.textContent = on ? 'BGM 끄기' : 'BGM 켜기';
  }
  $('sound').onclick = () => { ctx ||= new (window.AudioContext || webkitAudioContext)(); ctx.resume(); on = !on; paint(); play(); };
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : on && ctx.resume(); });
  return { async fx(name, vol = .6) {
    if (!on) return;
    try { const b = await load(`audio/${name}.mp3`), s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = vol; s.buffer = b; s.connect(g).connect(ctx.destination); s.start(); } catch {}
  } };
})();
