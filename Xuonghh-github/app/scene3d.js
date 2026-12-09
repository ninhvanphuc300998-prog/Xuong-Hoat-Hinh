import * as THREE from '../node_modules/three/build/three.module.js';

// Động cơ dựng cảnh 2.5D/3D động (Three.js) cho Xưởng Hoạt Hình
const STICKER_CACHE = new Map();
const TERRAIN_TEX_CACHE = new Map();
const BG_TEX_CACHE = new Map();

function makeStickerTexture(img) {
  const key = img.src || img;
  if (STICKER_CACHE.has(key)) return STICKER_CACHE.get(key);

  const iw = img.naturalWidth || img.width || 256;
  const ih = img.naturalHeight || img.height || 256;
  const maxSide = 768;
  const sc = Math.min(1, maxSide / Math.max(iw, ih));
  const dw = Math.max(16, Math.round(iw * sc));
  const dh = Math.max(16, Math.round(ih * sc));
  const pad = Math.max(10, Math.round(Math.min(dw, dh) * 0.045));

  const sil = document.createElement('canvas');
  sil.width = dw + pad * 2;
  sil.height = dh + pad * 2;
  const sctx = sil.getContext('2d');
  sctx.drawImage(img, pad, pad, dw, dh);
  sctx.globalCompositeOperation = 'source-in';
  sctx.fillStyle = '#ffffff';
  sctx.fillRect(0, 0, sil.width, sil.height);

  const out = document.createElement('canvas');
  out.width = sil.width;
  out.height = sil.height;
  const ctx = out.getContext('2d');
  const steps = 16;
  const r = Math.max(4, Math.round(pad * 0.68));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    ctx.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.drawImage(sil, 0, 0);
  ctx.drawImage(img, pad, pad, dw, dh);

  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const info = { texture: tex, aspect: out.width / out.height };
  STICKER_CACHE.set(key, info);
  return info;
}

function makeTerrainTexture(type) {
  if (TERRAIN_TEX_CACHE.has(type)) return TERRAIN_TEX_CACHE.get(type);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const x = c.getContext('2d');
  let seed = 1337;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  if (type === 'grass') {
    x.fillStyle = '#4f7a3d';
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) {
      x.fillStyle = rnd() > 0.5 ? 'rgba(96,148,68,0.45)' : 'rgba(42,74,30,0.4)';
      x.fillRect(rnd() * 512, rnd() * 512, 4 + rnd() * 6, 2 + rnd() * 10);
    }
  } else if (type === 'sand') {
    x.fillStyle = '#d4b475';
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) {
      x.strokeStyle = rnd() > 0.5 ? 'rgba(240,214,158,0.35)' : 'rgba(166,130,72,0.3)';
      x.lineWidth = 3 + rnd() * 5;
      x.beginPath();
      const y = rnd() * 512;
      x.moveTo(0, y);
      x.bezierCurveTo(170, y - 16, 340, y + 16, 512, y);
      x.stroke();
    }
  } else if (type === 'stone') {
    x.fillStyle = '#5a5d64';
    x.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 8; r++) {
      for (let col = 0; col < 8; col++) {
        const shade = 75 + Math.floor(rnd() * 32);
        x.fillStyle = `rgb(${shade},${shade + 2},${shade + 6})`;
        x.fillRect(col * 64 + 3, r * 64 + 3, 58, 58);
      }
    }
  } else if (type === 'palace') {
    x.fillStyle = '#3b2420';
    x.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        x.fillStyle = (r + col) % 2 === 0 ? '#7a2c24' : '#c89e4c';
        x.fillRect(col * 128 + 3, r * 128 + 3, 122, 122);
        x.strokeStyle = '#f2d07b';
        x.lineWidth = 2;
        x.strokeRect(col * 128 + 8, r * 128 + 8, 112, 112);
      }
    }
  } else if (type === 'map') {
    x.fillStyle = '#dfd0ab';
    x.fillRect(0, 0, 512, 512);
    x.strokeStyle = 'rgba(92,70,40,0.28)';
    x.lineWidth = 1.5;
    for (let i = 0; i <= 512; i += 32) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.stroke();
      x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke();
    }
    x.strokeStyle = 'rgba(130,90,45,0.45)';
    x.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      x.beginPath();
      x.arc(256, 256, 55 + k * 42, 0, Math.PI * 2);
      x.stroke();
    }
  } else {
    x.fillStyle = '#25211c';
    x.fillRect(0, 0, 512, 512);
    x.strokeStyle = 'rgba(242,182,50,0.12)';
    x.lineWidth = 1;
    for (let i = 0; i <= 512; i += 64) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.stroke();
      x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  TERRAIN_TEX_CACHE.set(type, tex);
  return tex;
}

function getBgTexture(img) {
  if (!img) return null;
  const key = img.src || img;
  if (BG_TEX_CACHE.has(key)) return BG_TEX_CACHE.get(key);
  const tex = new THREE.CanvasTexture(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  BG_TEX_CACHE.set(key, tex);
  return tex;
}

const LIGHT_PRESETS = {
  day:      { sky: 0x8ec5e8, amb: 0xdbeeff, ambI: 0.85, sun: 0xfff4d6, sunI: 1.5, pos: [6, 12, 8], fog: 0.012 },
  night:    { sky: 0x0b1326, amb: 0x415a8a, ambI: 0.55, sun: 0x99bbff, sunI: 1.15, pos: [-5, 11, 6], fog: 0.022 },
  sunset:   { sky: 0x4a2338, amb: 0xffb38a, ambI: 0.7,  sun: 0xff7b39, sunI: 1.7, pos: [-8, 6, 7], fog: 0.018 },
  dramatic: { sky: 0x151210, amb: 0x6b5d4d, ambI: 0.45, sun: 0xffe4a8, sunI: 1.9, pos: [3, 13, 5], fog: 0.024 }
};

/* ---------- Kho 28+ vật thể sa bàn 3D tối giản ---------- */
const M = (color, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough }, extra));
const addM = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, shadow = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  if (shadow) { m.castShadow = true; m.receiveShadow = true; }
  g.add(m);
  return m;
};

const PROP_FACTORIES = {
  mountain(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.ConeGeometry(2.8 * sc, 5.2 * sc, 6), M(0x636b78, 0.92), 0, 2.6 * sc, 0);
    addM(g, new THREE.ConeGeometry(1.05 * sc, 1.9 * sc, 6), M(0xf0f4f8, 0.7), 0, 4.3 * sc, 0);
    return g;
  },
  hill(sc = 1) {
    const g = new THREE.Group();
    const m = addM(g, new THREE.SphereGeometry(2.4 * sc, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4a7d39, 0.9), 0, 0, 0);
    m.scale.set(1.5, 0.55, 1.1);
    return g;
  },
  castle_wall(sc = 1) {
    const g = new THREE.Group();
    const stone = M(0x6f737d, 0.9);
    addM(g, new THREE.BoxGeometry(4.4 * sc, 2.6 * sc, 0.9 * sc), stone, 0, 1.3 * sc, 0);
    for (let i = -2; i <= 2; i++) {
      addM(g, new THREE.BoxGeometry(0.55 * sc, 0.5 * sc, 0.95 * sc), stone, i * 0.92 * sc, 2.85 * sc, 0);
    }
    return g;
  },
  watchtower(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.95 * sc, 1.15 * sc, 4.4 * sc, 8), M(0x696d78, 0.9), 0, 2.2 * sc, 0);
    addM(g, new THREE.ConeGeometry(1.35 * sc, 1.6 * sc, 8), M(0x8c2f27, 0.8), 0, 5.1 * sc, 0);
    return g;
  },
  pagoda_roof(sc = 1) {
    const g = new THREE.Group();
    const red = M(0x962c22, 0.75);
    const roof = M(0x2d323b, 0.7);
    for (const px of [-1.2 * sc, 1.2 * sc]) addM(g, new THREE.CylinderGeometry(0.14 * sc, 0.16 * sc, 2.5 * sc, 8), red, px, 1.25 * sc, 0);
    addM(g, new THREE.ConeGeometry(2.3 * sc, 1.0 * sc, 4), roof, 0, 2.9 * sc, 0, 0, Math.PI / 4, 0);
    addM(g, new THREE.ConeGeometry(1.6 * sc, 0.85 * sc, 4), roof, 0, 3.65 * sc, 0, 0, Math.PI / 4, 0);
    return g;
  },
  temple_pillar(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(1.1 * sc, 0.4 * sc, 1.1 * sc), M(0x888b94, 0.85), 0, 0.2 * sc, 0);
    addM(g, new THREE.CylinderGeometry(0.32 * sc, 0.38 * sc, 4.6 * sc, 12), M(0xc49a45, 0.55), 0, 2.7 * sc, 0);
    addM(g, new THREE.BoxGeometry(1.0 * sc, 0.35 * sc, 1.0 * sc), M(0xd6b05c, 0.55), 0, 5.1 * sc, 0);
    return g;
  },
  palace_throne(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(2.2 * sc, 0.35 * sc, 1.8 * sc), M(0x8a1c1c, 0.8), 0, 0.175 * sc, 0);
    addM(g, new THREE.BoxGeometry(1.1 * sc, 0.7 * sc, 0.9 * sc), M(0xd9ae48, 0.45), 0, 0.7 * sc, 0);
    addM(g, new THREE.BoxGeometry(1.1 * sc, 1.8 * sc, 0.22 * sc), M(0xc7942e, 0.45), 0, 1.6 * sc, -0.35 * sc);
    return g;
  },
  water_pond(sc = 1) {
    const g = new THREE.Group();
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(2.8 * sc, 24),
      new THREE.MeshStandardMaterial({ color: 0x2c7da0, roughness: 0.18, metalness: 0.35 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.02;
    water.receiveShadow = true;
    g.add(water);
    return g;
  },
  bridge(sc = 1) {
    const g = new THREE.Group();
    const wood = M(0x7d4e29, 0.88);
    addM(g, new THREE.BoxGeometry(3.4 * sc, 0.22 * sc, 1.1 * sc), wood, 0, 0.45 * sc, 0);
    for (const px of [-1.4 * sc, 0, 1.4 * sc]) {
      addM(g, new THREE.BoxGeometry(0.14 * sc, 0.85 * sc, 0.14 * sc), wood, px, 0.8 * sc, 0.48 * sc);
    }
    return g;
  },
  pine_tree(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.16 * sc, 0.24 * sc, 1.6 * sc, 8), M(0x5c3a21, 0.9), 0, 0.8 * sc, 0);
    const leaf = M(0x2f5e27, 0.85);
    addM(g, new THREE.ConeGeometry(1.1 * sc, 2.0 * sc, 9), leaf, 0, 2.3 * sc, 0);
    addM(g, new THREE.ConeGeometry(0.8 * sc, 1.6 * sc, 9), leaf, 0, 3.2 * sc, 0);
    return g;
  },
  round_tree(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.18 * sc, 0.24 * sc, 1.8 * sc, 8), M(0x633e22, 0.9), 0, 0.9 * sc, 0);
    addM(g, new THREE.DodecahedronGeometry(1.05 * sc, 1), M(0x478236, 0.85), 0, 2.4 * sc, 0);
    return g;
  },
  palm_tree(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.12 * sc, 0.2 * sc, 2.8 * sc, 8), M(0x825b36, 0.9), 0, 1.4 * sc, 0, 0, 0, 0.08);
    const leaf = M(0x4f8a36, 0.8);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addM(g, new THREE.ConeGeometry(0.28 * sc, 1.3 * sc, 5), leaf, Math.cos(a) * 0.45 * sc - 0.15, 2.7 * sc, Math.sin(a) * 0.45 * sc, 0.8, a, 0);
    }
    return g;
  },
  bamboo(sc = 1) {
    const g = new THREE.Group();
    const bm = M(0x5b913b, 0.75);
    for (const [bx, bz, h] of [[-0.25, 0, 3.2], [0.15, 0.12, 2.8], [0.32, -0.1, 3.5]]) {
      addM(g, new THREE.CylinderGeometry(0.06 * sc, 0.07 * sc, h * sc, 6), bm, bx * sc, (h * sc) / 2, bz * sc);
    }
    return g;
  },
  map_table(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(2.6 * sc, 0.85 * sc, 1.7 * sc), M(0x593a20, 0.85), 0, 0.42 * sc, 0);
    addM(g, new THREE.BoxGeometry(2.3 * sc, 0.08 * sc, 1.4 * sc), M(0xdfd0ab, 0.9), 0, 0.88 * sc, 0);
    return g;
  },
  campfire(sc = 1) {
    const g = new THREE.Group();
    const log = M(0x4a2e19, 0.95);
    addM(g, new THREE.CylinderGeometry(0.08 * sc, 0.08 * sc, 0.9 * sc, 6), log, 0, 0.12 * sc, 0, Math.PI / 2, 0.5, 0);
    addM(g, new THREE.CylinderGeometry(0.08 * sc, 0.08 * sc, 0.9 * sc, 6), log, 0, 0.12 * sc, 0, Math.PI / 2, -0.5, 0);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.28 * sc, 0.7 * sc, 6),
      new THREE.MeshBasicMaterial({ color: 0xff7722 })
    );
    flame.position.y = 0.42 * sc;
    g.add(flame);
    const pt = new THREE.PointLight(0xff8833, 2.2, 8);
    pt.position.y = 0.8 * sc;
    g.add(pt);
    return g;
  },
  torch(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.06 * sc, 0.08 * sc, 2.0 * sc, 6), M(0x52341b, 0.9), 0, 1.0 * sc, 0);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.18 * sc, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff9922 }));
    fl.position.y = 2.1 * sc;
    g.add(fl);
    return g;
  },
  tent(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.ConeGeometry(1.45 * sc, 1.8 * sc, 4), M(0xc7b28b, 0.9), 0, 0.9 * sc, 0, 0, Math.PI / 4, 0);
    return g;
  },
  banner(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.05 * sc, 0.05 * sc, 3.2 * sc, 6), M(0x4a321d, 0.8), 0, 1.6 * sc, 0);
    addM(g, new THREE.BoxGeometry(0.85 * sc, 1.3 * sc, 0.05 * sc), M(0xc9302c, 0.7), 0.45 * sc, 2.4 * sc, 0);
    return g;
  },
  wooden_fence(sc = 1) {
    const g = new THREE.Group();
    const wood = M(0x6e4726, 0.9);
    for (const px of [-0.9 * sc, 0, 0.9 * sc]) addM(g, new THREE.BoxGeometry(0.16 * sc, 0.95 * sc, 0.16 * sc), wood, px, 0.47 * sc, 0);
    addM(g, new THREE.BoxGeometry(2.1 * sc, 0.12 * sc, 0.1 * sc), wood, 0, 0.72 * sc, 0);
    return g;
  },
  crate(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(0.95 * sc, 0.95 * sc, 0.95 * sc), M(0x7a5430, 0.85), 0, 0.475 * sc, 0);
    return g;
  },
  barrel(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.42 * sc, 0.42 * sc, 0.95 * sc, 10), M(0x6e4220, 0.85), 0, 0.475 * sc, 0);
    return g;
  },
  rock(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.DodecahedronGeometry(0.75 * sc, 0), M(0x5e626b, 0.92), 0, 0.45 * sc, 0);
    return g;
  },
  pyramid(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.ConeGeometry(2.8 * sc, 3.8 * sc, 4), M(0xc9a055, 0.85), 0, 1.9 * sc, 0, 0, Math.PI / 4, 0);
    return g;
  },
  house(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(2.2 * sc, 1.6 * sc, 1.8 * sc), M(0xd9ccb2, 0.9), 0, 0.8 * sc, 0);
    addM(g, new THREE.ConeGeometry(1.75 * sc, 1.15 * sc, 4), M(0x9c422c, 0.85), 0, 2.15 * sc, 0, 0, Math.PI / 4, 0);
    return g;
  },
  city_building(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(2.0 * sc, 4.8 * sc, 1.8 * sc), M(0x49505c, 0.8), 0, 2.4 * sc, 0);
    return g;
  },
  streetlamp(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.06 * sc, 0.09 * sc, 3.1 * sc, 8), M(0x282a2e, 0.6), 0, 1.55 * sc, 0);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22 * sc, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe082 }));
    bulb.position.y = 3.2 * sc;
    g.add(bulb);
    return g;
  },
  ship(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(3.2 * sc, 0.9 * sc, 1.2 * sc), M(0x633c1e, 0.88), 0, 0.45 * sc, 0);
    addM(g, new THREE.CylinderGeometry(0.06 * sc, 0.08 * sc, 2.8 * sc, 6), M(0x472a14, 0.9), 0, 1.8 * sc, 0);
    addM(g, new THREE.BoxGeometry(1.3 * sc, 1.5 * sc, 0.06 * sc), M(0xf0ead8, 0.8), 0, 2.0 * sc, 0.1 * sc);
    return g;
  },
  cloud(sc = 1) {
    const g = new THREE.Group();
    const cm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (const [cx, cy, r] of [[-0.6, 0, 0.55], [0, 0.2, 0.7], [0.65, 0, 0.5]]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r * sc, 10, 8), cm);
      m.position.set(cx * sc, 5.8 + cy * sc, 0);
      g.add(m);
    }
    return g;
  },
  bookshelf(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(2.0 * sc, 3.0 * sc, 0.6 * sc), M(0x5e3b20, 0.85), 0, 1.5 * sc, 0);
    return g;
  },
  desk(sc = 1) {
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(2.2 * sc, 0.85 * sc, 1.0 * sc), M(0x704929, 0.8), 0, 0.425 * sc, 0);
    return g;
  }
};

function autoPropsFor(terrain, bgId, text) {
  const t = `${terrain} ${bgId || ''} ${text || ''}`.toLowerCase();
  if (/palace|king|queen|throne|lau_dai|hoàng|vua/.test(t) || terrain === 'palace') {
    return [
      { type: 'temple_pillar', x: -6.2, z: -4.8, s: 1 },
      { type: 'temple_pillar', x: 6.2, z: -4.8, s: 1 },
      { type: 'banner', x: -4.2, z: -6.2, s: 1.1 },
      { type: 'banner', x: 4.2, z: -6.2, s: 1.1 },
      { type: 'palace_throne', x: 0, z: -8.8, s: 1.2 },
      { type: 'torch', x: -2.8, z: -7.5, s: 1 },
      { type: 'torch', x: 2.8, z: -7.5, s: 1 }
    ];
  }
  if (/castle|medieval|war|battle|soldier|crushed|ham_tru_an|chiến/.test(t)) {
    return [
      { type: 'castle_wall', x: -5.4, z: -8.5, s: 1.1 },
      { type: 'castle_wall', x: 5.4, z: -8.5, s: 1.1 },
      { type: 'watchtower', x: -7.2, z: -9.5, s: 1.0 },
      { type: 'banner', x: -3.8, z: -5.2, s: 1.1 },
      { type: 'campfire', x: 4.2, z: -4.6, s: 1.1 },
      { type: 'tent', x: 6.2, z: -7.0, s: 1.1 }
    ];
  }
  if (/temple|pagoda|chùa|đình|lunar_temple/.test(t)) {
    return [
      { type: 'pagoda_roof', x: 0, z: -9.2, s: 1.3 },
      { type: 'bamboo', x: -5.5, z: -5.5, s: 1.2 },
      { type: 'bamboo', x: 5.8, z: -5.8, s: 1.2 },
      { type: 'water_pond', x: -4.5, z: -8.2, s: 0.9 },
      { type: 'bridge', x: -4.5, z: -8.0, s: 0.9 }
    ];
  }
  if (/ship|sea|ocean|bien|tau|boat|river/.test(t)) {
    return [
      { type: 'water_pond', x: 0, z: -8.5, s: 2.6 },
      { type: 'ship', x: -4.8, z: -7.8, s: 1.15 },
      { type: 'bridge', x: 4.8, z: -5.2, s: 1.1 },
      { type: 'cloud', x: -5.0, z: -10.0, s: 1.2 },
      { type: 'cloud', x: 5.2, z: -11.0, s: 1.0 }
    ];
  }
  if (/map|tax|strategy|sa bàn/.test(t) || terrain === 'map') {
    return [
      { type: 'map_table', x: -4.6, z: -5.2, s: 1.1 },
      { type: 'banner', x: 4.8, z: -5.8, s: 1.0 },
      { type: 'tent', x: -6.5, z: -8.5, s: 1.1 },
      { type: 'campfire', x: 5.4, z: -7.8, s: 1.0 }
    ];
  }
  if (terrain === 'sand' || /desert|egypt|sa_mac/.test(t)) {
    return [
      { type: 'pyramid', x: -6.6, z: -10.5, s: 1.25 },
      { type: 'pyramid', x: 6.4, z: -9.5, s: 0.95 },
      { type: 'palm_tree', x: -4.8, z: -5.5, s: 1.1 },
      { type: 'palm_tree', x: 5.2, z: -6.0, s: 1.0 },
      { type: 'rock', x: 3.8, z: -4.5, s: 1.1 }
    ];
  }
  if (/city|london|street|thanh_pho|office|phong_hop|email|loan/.test(t) || terrain === 'stone') {
    return [
      { type: 'city_building', x: -6.4, z: -9.0, s: 1.1 },
      { type: 'city_building', x: 6.4, z: -9.0, s: 1.0 },
      { type: 'streetlamp', x: -4.2, z: -4.8, s: 1.0 },
      { type: 'streetlamp', x: 4.2, z: -4.8, s: 1.0 },
      { type: 'crate', x: -5.2, z: -4.2, s: 0.95 },
      { type: 'barrel', x: 5.2, z: -4.4, s: 1.0 }
    ];
  }
  if (/library|thu_vien|lab|school|lop_hoc/.test(t)) {
    return [
      { type: 'bookshelf', x: -5.6, z: -6.5, s: 1.15 },
      { type: 'bookshelf', x: 5.6, z: -6.5, s: 1.15 },
      { type: 'desk', x: -4.4, z: -4.6, s: 1.0 },
      { type: 'desk', x: 4.4, z: -4.6, s: 1.0 }
    ];
  }
  if (terrain === 'dark') {
    return [
      { type: 'streetlamp', x: -4.6, z: -5.0, s: 1.0 },
      { type: 'streetlamp', x: 4.6, z: -5.0, s: 1.0 },
      { type: 'rock', x: -6.0, z: -7.5, s: 1.2 },
      { type: 'rock', x: 6.0, z: -7.5, s: 1.2 }
    ];
  }
  // grass / farm / peasant / village / forest
  return [
    { type: 'hill', x: -6.5, z: -11.5, s: 1.3 },
    { type: 'hill', x: 6.5, z: -12.0, s: 1.4 },
    { type: 'house', x: -5.8, z: -8.2, s: 1.1 },
    { type: 'pine_tree', x: 5.6, z: -6.2, s: 1.15 },
    { type: 'round_tree', x: -4.6, z: -5.4, s: 1.05 },
    { type: 'wooden_fence', x: -4.4, z: -4.0, s: 1.0 },
    { type: 'wooden_fence', x: 4.4, z: -4.0, s: 1.0 },
    { type: 'cloud', x: -4.5, z: -11.5, s: 1.1 },
    { type: 'cloud', x: 4.8, z: -12.0, s: 1.0 }
  ];
}

class DynamicScene3D {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1920;
    this.canvas.height = 1080;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true
    });
    this.renderer.setSize(1920, 1080, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 120);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x332d26, 0.8);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff4d6, 1.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.width = 2048;
    this.sun.shadow.mapSize.height = 2048;
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 40;
    this.sun.shadow.camera.left = -12;
    this.sun.shadow.camera.right = 12;
    this.sun.shadow.camera.top = 12;
    this.sun.shadow.camera.bottom = -12;
    this.sun.shadow.bias = -0.0005;
    this.scene.add(this.sun);

    this.floorMat = new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0.05 });
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(52, 52), this.floorMat);
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    this.scene.add(this.floor);

    // Lớp ảnh nền 2D chính (Z = -16) và lớp trung cảnh thị sai (Z = -10.5)
    this.bgMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, fog: false });
    this.bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(42, 23.625), this.bgMat);
    this.bgPlane.position.set(0, 6.8, -16.0);
    this.scene.add(this.bgPlane);

    this.midMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, fog: false });
    this.midPlane = new THREE.Mesh(new THREE.PlaneGeometry(30, 16.875), this.midMat);
    this.midPlane.position.set(0, 5.2, -10.8);
    this.midPlane.visible = false;
    this.scene.add(this.midPlane);

    this.propsGroup = new THREE.Group();
    this.actorsGroup = new THREE.Group();
    this.scene.add(this.propsGroup);
    this.scene.add(this.actorsGroup);

    this.particleCount = 450;
    this.particleSeeds = new Float32Array(this.particleCount * 3);
    let s = 4242;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < this.particleCount * 3; i += 3) {
      this.particleSeeds[i] = (rnd() - 0.5) * 24;
      this.particleSeeds[i + 1] = rnd() * 12;
      this.particleSeeds[i + 2] = (rnd() - 0.5) * 18 - 1;
    }
    this.particlePos = new Float32Array(this.particleCount * 3);
    this.particleGeo = new THREE.BufferGeometry();
    this.particleGeo.setAttribute('position', new THREE.BufferAttribute(this.particlePos, 3));
    this.particleMat = new THREE.PointsMaterial({ size: 0.12, transparent: true, opacity: 0.8 });
    this.particles = new THREE.Points(this.particleGeo, this.particleMat);
    this.scene.add(this.particles);

    this._curTerrain = '';
    this._curPropKey = '';
  }

  setSize(w, h) {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }
  }

  _syncProps(terrain, env, textHint) {
    const customProps = Array.isArray(env.props) ? env.props : null;
    const key = terrain + '|' + (env.bgId || '') + '|' + (textHint || '').slice(0, 40) + '|' + JSON.stringify(customProps || []) + '|' + JSON.stringify(env.arrows || []);
    if (this._curPropKey === key) return;
    this._curPropKey = key;
    while (this.propsGroup.children.length) this.propsGroup.remove(this.propsGroup.children[0]);

    const list = customProps || autoPropsFor(terrain, env.bgId, textHint);
    for (const p of list) {
      const fn = PROP_FACTORIES[p.type || p];
      if (!fn) continue;
      const obj = fn(p.s || 1);
      // KHÓA AN TOÀN BỐ CỤC: mọi vật thể bối cảnh luôn lùi ra hậu cảnh (Z <= -3.5)
      // và tránh chắn trục giữa gần nhân vật
      let px = Number(p.x) || 0;
      let pz = Math.min(-3.5, Number(p.z) || -6.0);
      if (pz > -5.0 && Math.abs(px) < 2.2) px = px < 0 ? -3.2 : 3.2;
      obj.position.set(px, 0, pz);
      if (p.ry) obj.rotation.y = p.ry;
      this.propsGroup.add(obj);
    }

    if (Array.isArray(env.arrows)) {
      for (const ar of env.arrows) {
        const from = new THREE.Vector3(ar.from?.[0] ?? -3, 0.14, Math.min(-3.2, ar.from?.[1] ?? -4));
        const to = new THREE.Vector3(ar.to?.[0] ?? 3, 0.14, Math.min(-3.2, ar.to?.[1] ?? -4));
        const dir = new THREE.Vector3().subVectors(to, from);
        const len = dir.length();
        if (len < 0.2) continue;
        const color = new THREE.Color(ar.color || '#d9402f');
        const arrow = new THREE.ArrowHelper(dir.normalize(), from, len, color, Math.min(0.9, len * 0.28), 0.45);
        this.propsGroup.add(arrow);
      }
    }
  }

  _updateParticles(weather, absTime) {
    if (!weather || weather === 'none') {
      this.particles.visible = false;
      return;
    }
    this.particles.visible = true;
    const pos = this.particlePos;
    const seeds = this.particleSeeds;
    if (weather === 'rain') {
      this.particleMat.color.setHex(0xaad4ff);
      this.particleMat.size = 0.09;
      this.particleMat.opacity = 0.72;
      for (let i = 0; i < this.particleCount * 3; i += 3) {
        pos[i] = seeds[i] - ((absTime * 2.2) % 6);
        pos[i + 1] = ((seeds[i + 1] - absTime * 11) % 12 + 12) % 12;
        pos[i + 2] = seeds[i + 2];
      }
    } else if (weather === 'snow') {
      this.particleMat.color.setHex(0xffffff);
      this.particleMat.size = 0.14;
      this.particleMat.opacity = 0.88;
      for (let i = 0; i < this.particleCount * 3; i += 3) {
        pos[i] = seeds[i] + Math.sin(absTime * 1.4 + i) * 0.45;
        pos[i + 1] = ((seeds[i + 1] - absTime * 2.1) % 12 + 12) % 12;
        pos[i + 2] = seeds[i + 2];
      }
    } else if (weather === 'embers') {
      this.particleMat.color.setHex(0xff7722);
      this.particleMat.size = 0.13;
      this.particleMat.opacity = 0.9;
      for (let i = 0; i < this.particleCount * 3; i += 3) {
        pos[i] = seeds[i] + Math.sin(absTime * 2 + i) * 0.5;
        pos[i + 1] = (seeds[i + 1] + absTime * 2.4) % 11;
        pos[i + 2] = seeds[i + 2];
      }
    } else {
      this.particleMat.color.setHex(0xf2dfb6);
      this.particleMat.size = 0.08;
      this.particleMat.opacity = 0.45;
      for (let i = 0; i < this.particleCount * 3; i += 3) {
        pos[i] = seeds[i] + Math.sin(absTime * 0.6 + i) * 0.6;
        pos[i + 1] = (seeds[i + 1] + Math.cos(absTime * 0.5 + i) * 0.4 + 12) % 12;
        pos[i + 2] = seeds[i + 2];
      }
    }
    this.particleGeo.attributes.position.needsUpdate = true;
  }

  _updateCamera(shot, move, p, absTime) {
    const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    let basePos = [0, 3.0, 10.2];
    let lookAt = [0, 1.8, 0];

    if (shot === 'closeup') { basePos = [0, 2.3, 5.6]; lookAt = [0, 2.0, 0]; }
    else if (shot === 'low_angle') { basePos = [0.6, 1.2, 7.6]; lookAt = [0, 2.35, 0]; }
    else if (shot === 'over_shoulder') { basePos = [-3.0, 2.5, 6.8]; lookAt = [0.8, 1.9, -0.5]; }
    else if (shot === 'top_map') { basePos = [0, 10.2, 6.8]; lookAt = [0, 0.2, -1.5]; }

    let dx = 0, dy = 0, dz = 0;
    if (move === 'push_in') dz = -2.2 * ease;
    else if (move === 'pull_out') dz = 2.4 * ease;
    else if (move === 'pan_left') dx = -2.4 * (ease - 0.5);
    else if (move === 'pan_right') dx = 2.4 * (ease - 0.5);
    else if (move === 'orbit') {
      const ang = (ease - 0.5) * 0.45;
      const rx = basePos[0] * Math.cos(ang) - basePos[2] * Math.sin(ang);
      const rz = basePos[0] * Math.sin(ang) + basePos[2] * Math.cos(ang);
      basePos[0] = rx; basePos[2] = rz;
    } else if (move === 'handheld_shake' || move === 'shake') {
      dx = Math.sin(absTime * 23) * 0.14;
      dy = Math.cos(absTime * 19) * 0.1;
    }

    this.camera.position.set(basePos[0] + dx, basePos[1] + dy, basePos[2] + dz);
    this.camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  }

  render(opts) {
    const {
      width = 1920, height = 1080,
      lt = 0, dur = 4, absTime = 0,
      env = {}, camera = {}, bgImg = null, midBgImg = null, textHint = '', actors = []
    } = opts || {};

    this.setSize(width, height);

    const lp = LIGHT_PRESETS[env.lighting || 'day'] || LIGHT_PRESETS.day;
    this.scene.background = new THREE.Color(lp.sky);
    const fogDensity = env.fog != null ? Number(env.fog) : lp.fog;
    this.scene.fog = fogDensity > 0 ? new THREE.FogExp2(lp.sky, fogDensity) : null;
    this.hemi.color.setHex(lp.amb);
    this.hemi.intensity = lp.ambI;
    this.sun.color.setHex(lp.sun);
    this.sun.intensity = lp.sunI;
    this.sun.position.set(lp.pos[0], lp.pos[1], lp.pos[2]);

    const terrain = env.terrain || 'grass';
    if (this._curTerrain !== terrain) {
      this._curTerrain = terrain;
      this.floorMat.map = makeTerrainTexture(terrain);
      this.floorMat.needsUpdate = true;
    }

    const bgTex = getBgTexture(bgImg);
    if (bgTex) {
      this.bgPlane.visible = true;
      if (this.bgMat.map !== bgTex) {
        this.bgMat.map = bgTex;
        this.bgMat.needsUpdate = true;
      }
    } else {
      this.bgPlane.visible = false;
    }

    const midTex = getBgTexture(midBgImg);
    if (midTex) {
      this.midPlane.visible = true;
      if (this.midMat.map !== midTex) {
        this.midMat.map = midTex;
        this.midMat.needsUpdate = true;
      }
    } else {
      this.midPlane.visible = false;
    }

    this._syncProps(terrain, env, textHint);

    // KHÓA AN TOÀN BỐ CỤC: Nhân vật luôn ở lớp tiền cảnh (Z >= -1.2) và chân chạm sàn (Y = 0)
    while (this.actorsGroup.children.length) this.actorsGroup.remove(this.actorsGroup.children[0]);
    for (const act of actors) {
      if (!act || !act.img) continue;
      const { texture, aspect } = makeStickerTexture(act.img);
      const h = 3.2 * (act.scale || 1);
      const w = h * aspect;
      const geo = new THREE.PlaneGeometry(w, h);
      const mat = new THREE.MeshStandardMaterial({
        map: texture,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.75,
        metalness: 0.02
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;

      let px = act.x || 0;
      let pz = Math.max(-1.2, Math.min(2.2, act.z || 0));
      let rotZ = 0;
      let sx = act.flip ? -1 : 1;
      let sy = 1;
      let hopY = 0;

      const mot = act.motion || '';
      if (mot === 'talk_bounce' || mot === 'bounce' || act.speaking) {
        const b = Math.abs(Math.sin(absTime * 11));
        hopY += b * 0.14;
        sy = 1 + b * 0.04;
        sx *= 1 - b * 0.025;
      }
      if (mot === 'shake') {
        px += Math.sin(absTime * 38) * 0.08;
        rotZ = Math.sin(absTime * 30) * 0.05;
      } else if (mot === 'pop_in') {
        const k = Math.min(1, lt / 0.28);
        const pop = k < 1 ? (1 + Math.sin(k * Math.PI) * 0.18) * k : 1;
        sx *= pop; sy *= pop;
      } else if (mot === 'slide_left' || mot === 'run_across') {
        const k = Math.min(1, lt / Math.max(0.5, dur));
        px += (k - 0.5) * 4.5;
        hopY += Math.abs(Math.sin(absTime * 14)) * 0.12;
      }

      // Chân luôn chạm sàn Y = 0 (tâm nằm tại h * sy / 2 + hopY)
      const py = (h * sy) / 2 + hopY;
      mesh.position.set(px, py, pz);
      mesh.rotation.z = rotZ;
      mesh.scale.set(sx, sy, 1);
      this.actorsGroup.add(mesh);
    }

    this._updateParticles(env.weather || 'none', absTime);
    const p = dur > 0 ? Math.max(0, Math.min(1, lt / dur)) : 0;
    this._updateCamera(camera.shot || 'wide', camera.move || 'push_in', p, absTime);

    this.renderer.render(this.scene, this.camera);
    return this.canvas;
  }
}

let _inst = null;
window.Scene3D = {
  PROP_TYPES: Object.keys(PROP_FACTORIES),
  render(opts) {
    if (!_inst) _inst = new DynamicScene3D();
    return _inst.render(opts);
  }
};
