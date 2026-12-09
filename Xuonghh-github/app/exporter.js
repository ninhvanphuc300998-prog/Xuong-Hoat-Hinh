// Bộ xuất video dài 15–20 phút shot-by-shot bằng FFmpeg cho Xưởng Hoạt Hình
(function () {
  function encodeWavStereo(audioBuf) {
    const sr = audioBuf.sampleRate;
    const len = audioBuf.length;
    const ch0 = audioBuf.getChannelData(0);
    const ch1 = audioBuf.numberOfChannels > 1 ? audioBuf.getChannelData(1) : ch0;
    const buf = new ArrayBuffer(44 + len * 4);
    const dv = new DataView(buf);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); dv.setUint32(4, 36 + len * 4, true); ws(8, 'WAVE');
    ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
    dv.setUint16(22, 2, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true);
    dv.setUint16(32, 4, true); dv.setUint16(34, 16, true);
    ws(36, 'data'); dv.setUint32(40, len * 4, true);
    let off = 44;
    for (let i = 0; i < len; i++) {
      const l = Math.max(-1, Math.min(1, ch0[i]));
      const r = Math.max(-1, Math.min(1, ch1[i]));
      dv.setInt16(off, l < 0 ? l * 0x8000 : l * 0x7fff, true);
      dv.setInt16(off + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
      off += 4;
    }
    return new Uint8Array(buf);
  }

  async function mixSceneAudio(s, snap, helpers) {
    const { firstLoi, sfxBuf, VVOL, SVOL } = helpers;
    const voice = snap.AUD[s.uid];
    const sfxItems = (s.items || []).filter(it => it.tr === 'sfx' && sfxBuf(it.sfx));
    if (!voice && !sfxItems.length) return null;

    const sr = 48000;
    const len = Math.max(sr, Math.ceil(s.dur * sr));
    const oc = new OfflineAudioContext(2, len, sr);
    const vg = oc.createGain(); vg.gain.value = VVOL; vg.connect(oc.destination);
    const sg = oc.createGain(); sg.gain.value = SVOL; sg.connect(oc.destination);

    if (voice && voice.buf) {
      const loi = firstLoi(s);
      const st = loi ? loi.s : 0.2;
      const src = oc.createBufferSource();
      src.buffer = voice.buf;
      src.connect(vg);
      src.start(Math.max(0, st));
    }

    for (const it of sfxItems) {
      const b = sfxBuf(it.sfx);
      if (!b) continue;
      const src = oc.createBufferSource();
      const g2 = oc.createGain();
      const v = (it.vol == null ? 0.6 : it.vol) * 1;
      const st = Math.max(0, it.s);
      const end = Math.min(s.dur, st + Math.min(b.duration, Math.max(0.1, it.e - it.s)));
      src.buffer = b;
      g2.gain.setValueAtTime(v, st);
      g2.gain.setValueAtTime(v, Math.max(st, end - 0.04));
      g2.gain.linearRampToValueAtTime(0, Math.max(st + 0.001, end));
      src.connect(g2); g2.connect(sg);
      src.start(st);
      src.stop(end + 0.02);
    }

    const rendered = await oc.startRendering();
    return encodeWavStereo(rendered);
  }

  async function run(ctx) {
    const {
      S, chars, customBgs, AUD, USFX,
      $, prepareVoices, renderSnap, withSnap,
      buildCues, saveSubs, saveTimeline,
      xWait, firstLoi, sfxBuf, VVOL, SVOL, toast,
      setExporting, getFlags, setFlags
    } = ctx;

    const ff = window.desktopApp && window.desktopApp.ffmpeg;
    if (!ff) return false;
    if (!S.length) return true;
    if (!(await prepareVoices())) return true;

    const H = +$('qRes').value || 1080;
    const fps = +$('qFps').value || 30;
    const W = Math.round(H * 16 / 9);
    const qMode = $('qQ').value;
    const crf = qMode === 'high' ? 16 : qMode === 'fast' ? 24 : 20;

    const begin = await ff.beginExport({
      width: W, height: H, fps, crf,
      defaultName: `xuong-hoat-hinh-${H}p-${fps}fps.mp4`
    });
    if (!begin || begin.canceled) return true;

    const jobId = begin.jobId;
    const snap = {
      S: JSON.parse(JSON.stringify(S)),
      chars: chars.slice(),
      bgs: customBgs.slice(),
      AUD: Object.assign({}, AUD),
      USFX: Object.assign({}, USFX),
      sub: $('qBurn').value === 'on'
    };

    const ec = document.createElement('canvas');
    ec.width = W; ec.height = H;
    const ex = ec.getContext('2d');

    setExporting(true);
    setFlags(false, '');
    $('xpn').hidden = false;
    $('xp').textContent = 'Tạm dừng';
    $('xt').textContent = 'Đang xuất MP4 bằng FFmpeg (shot-by-shot)';

    const totalFrames = snap.S.reduce((a, s) => a + Math.max(1, Math.round(s.dur * fps)), 0);
    let doneFrames = 0;
    let tCursor = 0;
    let finishedScenes = 0;
    const t0 = performance.now();

    try {
      for (let i = 0; i < snap.S.length; i++) {
        await xWait();
        const flags = getFlags();
        if (flags.cancel === 'cancel' || flags.cancel === 'save') break;

        const s = snap.S[i];
        const wavData = await withSnap(snap, () => mixSceneAudio(s, snap, { firstLoi, sfxBuf, VVOL, SVOL }));
        await ff.beginShot({ jobId, shotIndex: i, wavData });

        const nFrames = Math.max(1, Math.round(s.dur * fps));
        for (let f = 0; f < nFrames; f++) {
          await xWait();
          const fl = getFlags();
          if (fl.cancel === 'cancel' || fl.cancel === 'save') break;

          const tt = tCursor + f / fps;
          renderSnap(snap, ec, ex, tt);
          const blob = await new Promise(res => ec.toBlob(res, 'image/jpeg', 0.93));
          const buf = new Uint8Array(await blob.arrayBuffer());
          await ff.writeFrame({ jobId, data: buf });

          doneFrames++;
          if (f % 3 === 0 || f === nFrames - 1) {
            const pct = Math.min(100, (doneFrames / Math.max(1, totalFrames)) * 100);
            $('xb').style.width = pct.toFixed(1) + '%';
            const elSec = ((performance.now() - t0) / 1000).toFixed(0);
            $('xs').textContent = `Cảnh ${i + 1}/${snap.S.length} · Khung ${doneFrames}/${totalFrames} (${pct.toFixed(1)}%) · ${elSec}s`;
            await new Promise(r => setTimeout(r, 0));
          }
        }

        await ff.endShot({ jobId });
        finishedScenes++;
        tCursor += s.dur;
        if (getFlags().cancel === 'save') break;
      }

      if (getFlags().cancel === 'cancel' || finishedScenes === 0) {
        await ff.cancelExport({ jobId });
        toast('Đã hủy xuất video.');
      } else {
        $('xs').textContent = 'Đang ghép nối các cảnh bằng FFmpeg...';
        const out = await ff.finishExport({ jobId });
        const cues = buildCues(snap.S, finishedScenes);
        const baseName = out.outPath.split(/[/\\]/).pop().replace(/\.[^.]+$/, '');
        await saveSubs(cues, baseName, $('qSub').value);
        await saveTimeline(snap, baseName, $('qTl').value, finishedScenes);
        toast(`Xuất xong ${out.count} cảnh: ${out.outPath}`);
      }
    } catch (err) {
      await ff.cancelExport({ jobId }).catch(() => {});
      toast('Lỗi xuất FFmpeg: ' + (err.message || err));
    } finally {
      setExporting(false);
      $('xpn').hidden = true;
      $('xb').style.width = '0%';
    }
    return true;
  }

  window.FFmpegExporter = { run };
})();
