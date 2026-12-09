// Chuẩn dữ liệu episode.json & bộ sinh Prompt AI cho Xưởng Hoạt Hình 2.5D/3D
(function () {
  function stripFences(raw) {
    let t = String(raw || '').trim();
    const m = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (m) t = m[1].trim();
    const iObj = t.indexOf('{');
    const iArr = t.indexOf('[');
    if (iObj >= 0 && (iArr < 0 || iObj < iArr)) {
      const j = t.lastIndexOf('}');
      if (j > iObj) return t.slice(iObj, j + 1);
    } else if (iArr >= 0) {
      const j = t.lastIndexOf(']');
      if (j > iArr) return t.slice(iArr, j + 1);
    }
    return t;
  }

  function matchChar(nameOrIdx, chars) {
    if (typeof nameOrIdx === 'number' && chars[nameOrIdx]) return nameOrIdx;
    const q = String(nameOrIdx || '').trim().toLowerCase();
    if (!q) return -1;
    const stem = q.replace(/\.[^.]+$/, '');
    let idx = chars.findIndex(c => (c.fileName || '').toLowerCase() === q || (c.name || '').toLowerCase() === stem);
    if (idx >= 0) return idx;
    idx = chars.findIndex(c => (c.fileName || '').toLowerCase().includes(stem) || (c.name || '').toLowerCase().includes(stem));
    return idx;
  }

  function matchBg(bgName, customBgs) {
    if (!bgName) return 'lab';
    const q = String(bgName).trim();
    if (q.startsWith('custom:')) return q;
    const ql = q.toLowerCase();
    const stem = ql.replace(/\.[^.]+$/, '');
    const found = customBgs.find(b =>
      (b.fileName || '').toLowerCase() === ql ||
      (b.name || '').toLowerCase() === stem ||
      (b.fileName || '').toLowerCase().includes(stem)
    );
    return found ? ('custom:' + found.id) : q;
  }

  function buildPrompt({ chars = [], sfxUser = [], sfxBuiltin = [], bgs = [], lang = 'vi-VN' }) {
    const charList = chars.length
      ? chars.map(c => c.fileName || c.name).join(', ')
      : '(chưa có file trong characters/ - có thể để trống hoặc dùng "hand")';
    const sfxList = sfxUser.length
      ? sfxUser.join(', ')
      : '(chưa có file trong sfx/)';
    const bgList = bgs.length
      ? bgs.map(b => b.fileName || b.name).join(', ')
      : '(chưa có ảnh trong backgrounds/ - dùng màu/địa hình 3D tự sinh)';

    return [
      'Bạn là đạo diễn & biên kịch hoạt hình 2.5D/3D (sa bàn người que).',
      'Hãy chuyển kịch bản của tôi thành DUY NHẤT một JSON hợp lệ theo chuẩn `episode.json` dưới đây (KHÔNG giải thích thêm, KHÔNG bọc ngoài JSON).',
      '',
      '### 1. TÀI NGUYÊN HIỆN CÓ TRÊN Ổ CỨNG (BẮT BUỘC DÙNG ĐÚNG TÊN FILE NẾU KHỚP):',
      `- Nhân vật (characters/): ${charList}`,
      `- Âm thanh riêng (sfx/): ${sfxList}`,
      `- Âm thanh có sẵn (SFX ID): ${sfxBuiltin.slice(0, 35).join(', ')}`,
      `- Ảnh nền tùy chỉnh (backgrounds/): ${bgList}`,
      '',
      '### 2. CẤU TRÚC JSON `episode.json`:',
      '{',
      '  "title": "Tên tập phim",',
      `  "lang": "${lang}",`,
      '  "scenes": [',
      '    {',
      '      "dur": 4.2,',
      '      "text": "Lời thoại hoặc lời dẫn chuyện của cảnh này.",',
      '      "subtitle": "Phụ đề hiển thị (tùy chọn, mặc định lấy theo text)",',
      '      "title": "Tiêu đề lớn (tùy chọn, chỉ dùng ở cảnh mở đầu/chuyển chương)",',
      '      "label": "Nhãn chú thích ngắn (tùy chọn)",',
      '      "trn": "cut | fade | dip_black | whip | zoom | flash",',
      '      "env": {',
      '        "terrain": "grass | sand | stone | palace | map | dark",',
      '        "lighting": "day | sunset | night | dramatic",',
      '        "weather": "none | rain | snow | embers | dust",',
      '        "fog": 0.015,',
      '        "bg": "tên_file_trong_backgrounds_hoặc_để_trống",',
      '        "midBg": "tên_file_lớp_trung_cảnh_trong_backgrounds_(tùy_chọn)",',
      '        "props": [ { "type": "mountain|hill|castle_wall|watchtower|pagoda_roof|temple_pillar|palace_throne|water_pond|bridge|pine_tree|round_tree|palm_tree|bamboo|map_table|campfire|torch|tent|banner|wooden_fence|crate|barrel|rock|pyramid|house|city_building|streetlamp|ship|cloud|bookshelf|desk", "x": -5, "z": -7, "s": 1 } ],',
      '        "arrows": [ { "from": [-3, 1], "to": [3, -1], "color": "#d9402f" } ]',
      '      },',
      '      "camera": {',
      '        "shot": "wide | closeup | low_angle | over_shoulder | top_map",',
      '        "move": "push_in | pull_out | pan_left | pan_right | orbit | handheld_shake | static"',
      '      },',
      '      "actors": [',
      '        {',
      '          "char": "tên_file_png_trong_characters",',
      '          "x": -1.8,',
      '          "z": 0,',
      '          "scale": 1.0,',
      '          "flip": false,',
      '          "motion": "talk_bounce | pop_in | shake | run_across | none",',
      '          "pose": "neutral | happy | angry | shocked | sad | pointing | fighting"',
      '        }',
      '      ],',
      '      "sfx": [',
      '        { "file": "tên_file_sfx_hoặc_id", "at": 0.2, "vol": 0.7 }',
      '      ]',
      '    }',
      '  ]',
      '}',
      '',
      '### 3. QUY TẮC DỰNG VIDEO DÀI 15–20 PHÚT:',
      '- Chia nhỏ kịch bản thành nhiều cảnh ngắn (mỗi cảnh 1–2 câu, dài 3–6 giây) để giữ nhịp độ nhanh và sinh động.',
      '- Liên tục thay đổi góc máy (`shot`), chuyển động (`move`), địa hình (`terrain`) và ánh sáng (`lighting`) theo cảm xúc câu chuyện.',
      '- Nếu là cảnh chiến thuật/bản đồ, dùng `terrain: "map"`, `shot: "top_map"` và thêm `arrows` để vẽ mũi tên 3D.',
      '- Chỉ trả về JSON thuần hợp lệ.'
    ].join('\n');
  }

  function parseEpisodeJson(rawText, helpers) {
    const { chars = [], customBgs = [], sfxResolve, sfxDur, estDur, norm } = helpers;
    const clean = stripFences(rawText);
    const data = JSON.parse(clean);
    const rawScenes = Array.isArray(data) ? data : (data.scenes || data.S || []);
    if (!Array.isArray(rawScenes) || !rawScenes.length) {
      throw new Error('JSON không có danh sách scenes hợp lệ.');
    }

    let matchedActors = 0;
    let matchedSfx = 0;
    const scenes = rawScenes.map((sc, idx) => {
      // Nếu đã là format nội bộ (có items)
      if (Array.isArray(sc.items)) return norm(sc);

      const text = String(sc.text || sc.narr || '').trim();
      const subText = String(sc.subtitle || text).trim();
      const dur = Number(sc.dur) > 0 ? Math.round(Number(sc.dur) * 10) / 10 : (text ? estDur(text) : 3.5);

      const envIn = sc.env || {};
      const camIn = sc.camera || {};
      const actorsIn = Array.isArray(sc.actors) ? sc.actors : [];

      const items = [];
      if (sc.title) {
        items.push({ tr: 'chu', k: 'title', s: 0.2, e: Math.max(1.2, Math.min(dur, dur * 0.75)), text: String(sc.title), fx: 'pop_in' });
      }
      if (sc.label) {
        items.push({ tr: 'chu', k: 'label', s: 0.4, e: Math.max(1.2, dur - 0.2), text: String(sc.label), fx: 'slide_left' });
      }
      if (subText) {
        items.push({ tr: 'loi', s: 0.15, e: Math.max(0.8, dur - 0.15), text: subText });
      }

      const mainAct = actorsIn[0] || {};
      const mainCharIdx = matchChar(mainAct.char ?? sc.char, chars);
      const actPose = mainAct.pose || sc.pose || 'neutral';
      const actMotion = mainAct.motion || sc.motion || 'talk_bounce';
      items.push({ tr: 'act', s: 0, e: dur, pose: actPose, motion: actMotion });

      const resolvedActors = actorsIn.map(a => {
        const ci = matchChar(a.char, chars);
        if (ci >= 0) matchedActors++;
        return {
          char: ci >= 0 ? ci : a.char,
          x: Number(a.x) || 0,
          z: Number(a.z) || 0,
          scale: Number(a.scale) || 1,
          flip: !!a.flip,
          motion: a.motion || 'talk_bounce',
          pose: a.pose || 'neutral'
        };
      });

      if (Array.isArray(sc.sfx)) {
        for (const sx of sc.sfx) {
          const fname = typeof sx === 'string' ? sx : (sx.file || sx.id || '');
          const resolved = sfxResolve ? sfxResolve(fname) : null;
          if (!resolved) continue;
          matchedSfx++;
          const at = Math.max(0, Math.min(dur - 0.2, Number(sx.at) || 0));
          const sd = sfxDur ? sfxDur(resolved) : 1.2;
          items.push({
            tr: 'sfx',
            s: Math.round(at * 10) / 10,
            e: Math.round(Math.min(dur, at + Math.min(sd, 2.5)) * 10) / 10,
            sfx: resolved,
            vol: sx.vol != null ? Number(sx.vol) : 0.7
          });
        }
      }

      const bgVal = matchBg(envIn.bg || sc.bg, customBgs);
      return norm({
        dur,
        bg: bgVal,
        pos: mainAct.x < -0.5 ? 'left' : (mainAct.x > 0.5 ? 'right' : (sc.pos || 'center')),
        char: mainCharIdx >= 0 ? mainCharIdx : -1,
        cam: camIn.move || sc.cam || 'push_in',
        shot: camIn.shot || sc.shot || 'wide',
        trn: sc.trn || (idx === 0 ? 'fade' : 'cut'),
        env: {
          terrain: envIn.terrain || 'grass',
          lighting: envIn.lighting || 'day',
          weather: envIn.weather || 'none',
          fog: envIn.fog != null ? Number(envIn.fog) : 0.015,
          bg: envIn.bg || '',
          midBg: envIn.midBg || '',
          props: Array.isArray(envIn.props) ? envIn.props : undefined,
          arrows: Array.isArray(envIn.arrows) ? envIn.arrows : undefined
        },
        actors: resolvedActors,
        items
      });
    });

    return {
      title: data.title || '',
      lang: data.lang || '',
      scenes,
      stats: { count: scenes.length, matchedActors, matchedSfx }
    };
  }

  window.Episode = { buildPrompt, parseEpisodeJson };
})();
