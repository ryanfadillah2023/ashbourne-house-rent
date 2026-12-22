import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// A small house on a garden island for the landing page hero, drawn with Three.js.
//
// Realism without downloading any model or texture file:
//  - every surface gets a texture painted at runtime on a <canvas> (clay roof tiles, plaster,
//    grass, stone pavers, wood), plus a matching bump map so light catches the relief;
//  - image-based lighting from three's RoomEnvironment gives soft fill and real reflections
//    on the window glass;
//  - soft PCF shadows from a sun (light theme) or moon (dark theme).
//
// The `theme` prop picks the time of day: "light" = sunny day, "dark" = dusk with the windows
// and the street lamp lit. Switching theme blends the lighting over about a second.
// On load the house assembles itself; afterwards it turns slowly and can be dragged.
// With "prefers-reduced-motion" it renders once, fully built, and only redraws on drag or theme change.

const rand = (seed) => {
  // Small deterministic PRNG so textures look the same on every load
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

// Paint a texture on a canvas. Returns { map, bump } (bump is the grayscale relief, optional).
const paintTexture = (size, paint, { repeat = [1, 1], rotate = 0, bump = null } = {}) => {
  const make = (draw, isColor) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    draw(canvas.getContext("2d"), size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(...repeat);
    tex.center.set(0.5, 0.5);
    tex.rotation = rotate;
    tex.anisotropy = 4;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  return { map: make(paint, true), bump: bump ? make(bump, false) : null };
};

const speckle = (ctx, size, colors, count, maxR, seed) => {
  const r = rand(seed);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(r() * colors.length)];
    ctx.globalAlpha = 0.25 + r() * 0.5;
    ctx.beginPath();
    ctx.arc(r() * size, r() * size, 0.4 + r() * maxR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};

// Terracotta clay tiles in staggered courses, each tile a slightly different shade,
// with a dark lower lip so every course reads as an overlapping row.
const roofTiles = () => {
  const courses = 8;
  const perCourse = 7;
  const drawTiles = (ctx, size, asBump) => {
    const r = rand(11);
    const h = size / courses;
    const w = size / perCourse;
    ctx.fillStyle = asBump ? "#202020" : "#6e2b17";
    ctx.fillRect(0, 0, size, size);
    for (let row = 0; row < courses; row++) {
      const offset = row % 2 ? w / 2 : 0;
      for (let col = -1; col <= perCourse; col++) {
        const x = col * w + offset;
        const y = row * h;
        const grad = ctx.createLinearGradient(0, y, 0, y + h);
        if (asBump) {
          grad.addColorStop(0, "#5a5a5a");
          grad.addColorStop(0.82, "#e0e0e0");
          grad.addColorStop(1, "#151515");
        } else {
          const hue = 14 + r() * 8;
          const light = 36 + r() * 10;
          grad.addColorStop(0, `hsl(${hue} 52% ${light - 9}%)`);
          grad.addColorStop(0.75, `hsl(${hue} 56% ${light}%)`);
          grad.addColorStop(1, `hsl(${hue} 50% ${light - 16}%)`);
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 1, w - 3, h - 2, [2, 2, w * 0.18, w * 0.18]);
        ctx.fill();
      }
    }
    if (!asBump) speckle(ctx, size, ["#3b1a10", "#c77a52", "#8a4a2e"], 900, 1.2, 5);
  };
  return paintTexture(512, (ctx, s) => drawTiles(ctx, s, false), {
    repeat: [1.6, 1.6],
    rotate: Math.PI / 2,
    bump: (ctx, s) => drawTiles(ctx, s, true),
  });
};

const plaster = () =>
  paintTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = "#e9e4da";
      ctx.fillRect(0, 0, s, s);
      speckle(ctx, s, ["#d8d1c4", "#f4f1ea", "#cfc7b8"], 2200, 1.4, 3);
    },
    {
      repeat: [2, 2],
      bump: (ctx, s) => {
        ctx.fillStyle = "#808080";
        ctx.fillRect(0, 0, s, s);
        speckle(ctx, s, ["#5c5c5c", "#a8a8a8"], 2600, 1.2, 4);
      },
    }
  );

const grass = () =>
  paintTexture(
    512,
    (ctx, s) => {
      ctx.fillStyle = "#4f6b37";
      ctx.fillRect(0, 0, s, s);
      speckle(ctx, s, ["#3d5a2c", "#62813f", "#71904a", "#344d25", "#8a9a52"], 9000, 2.2, 7);
    },
    {
      repeat: [3, 3],
      bump: (ctx, s) => {
        ctx.fillStyle = "#777";
        ctx.fillRect(0, 0, s, s);
        speckle(ctx, s, ["#444", "#bbb"], 9000, 1.6, 8);
      },
    }
  );

const earth = () =>
  paintTexture(256, (ctx, s) => {
    const r = rand(21);
    for (let y = 0; y < s; y += 6) {
      ctx.fillStyle = `hsl(${22 + r() * 8} ${28 + r() * 10}% ${18 + r() * 9}%)`;
      ctx.fillRect(0, y, s, 6 + r() * 4);
    }
    speckle(ctx, s, ["#2a1d14", "#6b5240", "#857060"], 1400, 1.8, 9);
  }, { repeat: [4, 1] });

const pavers = () => {
  const draw = (ctx, s, asBump) => {
    const r = rand(31);
    ctx.fillStyle = asBump ? "#1c1c1c" : "#6d6a64";
    ctx.fillRect(0, 0, s, s);
    const rows = 6;
    const h = s / rows;
    for (let row = 0; row < rows; row++) {
      const w = s / 2;
      const offset = row % 2 ? w / 2 : 0;
      for (let col = -1; col < 3; col++) {
        const l = 58 + r() * 14;
        ctx.fillStyle = asBump ? "#d8d8d8" : `hsl(${30 + r() * 15} 6% ${l}%)`;
        ctx.beginPath();
        ctx.roundRect(col * w + offset + 3, row * h + 3, w - 6, h - 6, 5);
        ctx.fill();
      }
    }
    if (!asBump) speckle(ctx, s, ["#4f4c47", "#b7b2a8"], 900, 1.4, 12);
  };
  return paintTexture(256, (ctx, s) => draw(ctx, s, false), {
    repeat: [1, 2.6],
    bump: (ctx, s) => draw(ctx, s, true),
  });
};

const wood = () =>
  paintTexture(256, (ctx, s) => {
    const r = rand(41);
    ctx.fillStyle = "#5e3c26";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) {
      ctx.strokeStyle = `rgba(${30 + r() * 40}, ${18 + r() * 20}, ${10 + r() * 12}, ${0.25 + r() * 0.4})`;
      ctx.lineWidth = 0.6 + r() * 1.6;
      const x = r() * s;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + r() * 8 - 4, s / 3, x + r() * 8 - 4, (2 * s) / 3, x + r() * 6 - 3, s);
      ctx.stroke();
    }
  });

const foliage = (base, seed) =>
  paintTexture(256, (ctx, s) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, ["#23401f", "#3f6a35", "#5a8a45", "#1b3018"], 5000, 2.6, seed);
  }, { repeat: [2, 2] });

// Bumpy, smooth clump for tree crowns and bushes. The bump depends only on the vertex direction,
// so vertices shared by neighbouring triangles move together and the surface never cracks.
const wobble = (x, y, z, seed) =>
  1 + 0.1 * Math.sin(x * 5.1 + seed) * Math.cos(y * 4.3 + seed * 0.7) + 0.07 * Math.sin(z * 6.7 + seed * 1.3);

const leafyBlob = (radius, seed) => {
  let geo = new THREE.IcosahedronGeometry(radius, 3);
  geo.deleteAttribute("normal");
  geo = mergeVertices(geo);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const d = v.clone().normalize();
    v.multiplyScalar(wobble(d.x, d.y, d.z, seed));
    pos.setXYZ(i, v.x, v.y * 0.9, v.z);
  }
  geo.computeVertexNormals();
  return geo;
};

const mesh = (geometry, mat, { x = 0, y = 0, z = 0, ry = 0, rz = 0 } = {}) => {
  const m = new THREE.Mesh(geometry, mat);
  m.position.set(x, y, z);
  m.rotation.set(0, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

const box = (w, h, d, mat, pos) => mesh(new THREE.BoxGeometry(w, h, d), mat, pos);

// Gable roof with its ridge along Z: a triangular wall piece, two tiled slabs with an overhang,
// fascia boards along the eaves and a ridge cap.
const gableRoof = (width, depth, height, mats) => {
  const group = new THREE.Group();
  const half = width / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-half, 0);
  shape.lineTo(half, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const gable = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  gable.translate(0, 0, -depth / 2);
  group.add(mesh(gable, mats.wall));

  const overhang = 0.3;
  const eaveX = half + overhang;
  const eaveY = -height * (overhang / half);
  const length = Math.hypot(eaveX, height - eaveY);
  const angle = Math.atan2(height, half);
  for (const side of [-1, 1]) {
    group.add(
      box(length, 0.12, depth + overhang * 2, mats.roof, {
        x: (side * eaveX) / 2,
        y: (height + eaveY) / 2 + 0.07,
        rz: -side * angle,
      })
    );
    // Fascia board along the eave
    group.add(box(0.06, 0.16, depth + overhang * 2, mats.trimLight, { x: side * eaveX, y: eaveY + 0.02 }));
  }
  const ridge = mesh(new THREE.CylinderGeometry(0.09, 0.09, depth + overhang * 2, 10), mats.roofDark, {
    y: height + 0.13,
  });
  ridge.rotation.x = Math.PI / 2;
  group.add(ridge);
  return group;
};

const addWindow = (parent, mats, { x, y, z, w = 0.62, h = 0.72, ry = 0 }) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  g.add(box(w + 0.12, h + 0.12, 0.06, mats.trimLight)); // frame
  const pane = box(w, h, 0.08, mats.glass);
  pane.castShadow = false;
  g.add(pane);
  g.add(box(0.035, h, 0.1, mats.trimLight)); // mullion
  g.add(box(w, 0.035, 0.1, mats.trimLight)); // transom
  g.add(box(w + 0.22, 0.06, 0.16, mats.trimLight, { y: -h / 2 - 0.08, z: 0.05 })); // sill
  parent.add(g);
};

const pineTree = (mats, scale, seed) => {
  const tree = new THREE.Group();
  tree.add(mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.7, 8), mats.trunk, { y: 0.35 }));
  [
    [0.8, 1.1, 0.95],
    [0.62, 0.95, 1.5],
    [0.42, 0.85, 2.0],
    [0.22, 0.6, 2.4],
  ].forEach(([r, h, y], i) => {
    const cone = new THREE.ConeGeometry(r, h, 12, 3);
    const pos = cone.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      if (pos.getY(k) < h / 2 - 0.01) {
        const a = Math.atan2(pos.getZ(k), pos.getX(k));
        const n = 1 + 0.12 * Math.sin(a * 5 + seed + i) + 0.05 * Math.sin(a * 11 + seed);
        pos.setX(k, pos.getX(k) * n);
        pos.setZ(k, pos.getZ(k) * n);
      }
    }
    cone.computeVertexNormals();
    tree.add(mesh(cone, i % 2 ? mats.pine : mats.pineDark, { y }));
  });
  tree.scale.setScalar(scale);
  return tree;
};

const roundTree = (mats, scale, seed) => {
  const tree = new THREE.Group();
  tree.add(mesh(new THREE.CylinderGeometry(0.07, 0.12, 1.0, 8), mats.trunk, { y: 0.5 }));
  tree.add(mesh(leafyBlob(0.7, seed), mats.leaf, { y: 1.45 }));
  tree.add(mesh(leafyBlob(0.48, seed + 1), mats.leafDark, { x: 0.38, y: 1.15, z: 0.22 }));
  tree.add(mesh(leafyBlob(0.42, seed + 2), mats.leaf, { x: -0.32, y: 1.2, z: -0.2 }));
  tree.scale.setScalar(scale);
  return tree;
};

// The Ashbourne mark (same drawing as BrandMark.jsx, 32-unit SVG box, y pointing down) as
// extruded shapes: the roof-shaped A, the window and the wave. `height` is the mark's height in metres.
const brandMarkGeometry = (height, depth) => {
  const k = height / 26; // the A spans y = 3..29 in the SVG
  const pt = (x, y) => new THREE.Vector2((x - 16) * k, (29 - y) * k);
  const polygon = (points) => new THREE.Shape(points.map(([x, y]) => pt(x, y)));

  const letter = polygon([[3, 29], [16, 3], [29, 29], [24.8, 29], [16, 11.4], [7.2, 29]]);
  const pane = polygon([[14.5, 15], [17.5, 15], [17.5, 18], [14.5, 18]]);

  // Wave: M10 22.6 q3-2.4 6 0 t6 0, stroked 2 units wide. Sample both quadratic segments and
  // offset each point along the curve normal to get a closed outline.
  const segments = [
    [[10, 22.6], [13, 20.2], [16, 22.6]],
    [[16, 22.6], [19, 25], [22, 22.6]],
  ];
  const top = [];
  const bottom = [];
  segments.forEach(([p0, c, p1], s) => {
    for (let i = s ? 1 : 0; i <= 12; i++) {
      const t = i / 12;
      const u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0];
      const y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1];
      const dx = 2 * u * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]);
      const dy = 2 * u * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
      const len = Math.hypot(dx, dy);
      top.push([x + dy / len, y - dx / len]);
      bottom.push([x - dy / len, y + dx / len]);
    }
  });
  const wave = polygon([...top, ...bottom.reverse()]);

  return new THREE.ExtrudeGeometry([letter, pane, wave], {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.25,
    bevelSize: height * 0.008,
    bevelSegments: 2,
  });
};

const LIGHT_COLOR = "#ffb768";

const buildScene = () => {
  const tex = { roof: roofTiles(), wall: plaster(), grass: grass(), earth: earth(), path: pavers(), wood: wood() };
  const leafTex = foliage("#3c6531", 51);
  const pineTex = foliage("#2c4f2a", 61);

  const std = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...opts });
  const mats = {
    wall: std({ map: tex.wall.map, bumpMap: tex.wall.bump, bumpScale: 0.6, roughness: 0.92 }),
    roof: std({ map: tex.roof.map, bumpMap: tex.roof.bump, bumpScale: 2.2, roughness: 0.72 }),
    roofDark: std({ color: "#7a3520", roughness: 0.7 }),
    trimLight: std({ color: "#f3f1ec", roughness: 0.6 }),
    trim: std({ color: "#3a3a40", roughness: 0.5, metalness: 0.3 }),
    door: std({ map: tex.wood.map, roughness: 0.6 }),
    brass: std({ color: "#c9a25b", roughness: 0.3, metalness: 1 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#1e2a36",
      roughness: 0.04,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      emissive: new THREE.Color(LIGHT_COLOR),
      emissiveIntensity: 0,
    }),
    lamp: std({ color: "#f5efe2", emissive: new THREE.Color(LIGHT_COLOR), emissiveIntensity: 0, roughness: 0.3 }),
    grass: std({ map: tex.grass.map, bumpMap: tex.grass.bump, bumpScale: 1.2, roughness: 0.95 }),
    earth: std({ map: tex.earth.map, roughness: 1 }),
    stone: std({ map: tex.path.map, bumpMap: tex.path.bump, bumpScale: 1.5, roughness: 0.88 }),
    step: std({ color: "#a29d95", roughness: 0.85 }),
    leaf: std({ map: leafTex.map, roughness: 0.9 }),
    leafDark: std({ map: leafTex.map, color: "#a9b8a0", roughness: 0.9 }),
    pine: std({ map: pineTex.map, roughness: 0.9 }),
    pineDark: std({ map: pineTex.map, color: "#b7c4b0", roughness: 0.9 }),
    trunk: std({ map: tex.wood.map, color: "#9a8070", roughness: 0.95 }),
  };

  const world = new THREE.Group();
  const steps = []; // [object, start (s), duration (s), "drop" | "pop"]

  // Island: grass top on an earth base
  const island = new THREE.Group();
  island.add(mesh(new THREE.CylinderGeometry(4.9, 4.75, 0.3, 64), mats.grass, { y: -0.15 }));
  island.add(mesh(new THREE.CylinderGeometry(4.75, 3.5, 1.0, 64), mats.earth, { y: -0.8 }));
  world.add(island);
  steps.push([island, 0, 0.7, "pop"]);

  const path = box(0.95, 0.05, 2.6, mats.stone, { x: -0.4, y: 0.02, z: 2.75 });
  world.add(path);
  steps.push([path, 0.45, 0.4, "pop"]);

  // Main house: plinth + body + gable roof (ridge along Z, gable end facing the camera)
  const main = new THREE.Group();
  main.position.set(-0.4, 0, 0);
  main.add(box(3.7, 0.22, 2.9, mats.step, { y: 0.11 }));
  main.add(box(3.6, 2.2, 2.8, mats.wall, { y: 1.1 }));
  const mainRoof = gableRoof(3.6, 2.8, 1.35, mats);
  mainRoof.position.y = 2.2;
  main.add(mainRoof);
  main.add(box(0.9, 1.5, 0.06, mats.trimLight, { y: 0.79, z: 1.41 })); // door frame
  main.add(box(0.74, 1.38, 0.08, mats.door, { y: 0.75, z: 1.43 }));
  main.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), mats.brass, { x: 0.25, y: 0.75, z: 1.49 }));
  main.add(box(1.2, 0.12, 0.5, mats.step, { y: 0.06, z: 1.65 }));
  main.add(box(1.25, 0.06, 0.55, mats.trimLight, { y: 1.62, z: 1.6 })); // door canopy
  addWindow(main, mats, { x: -1.12, y: 1.25, z: 1.41 });
  addWindow(main, mats, { x: 1.05, y: 1.25, z: 1.41 });
  addWindow(main, mats, { x: 0, y: 2.75, z: 1.41, w: 0.48, h: 0.42 });
  addWindow(main, mats, { x: -0.9, y: 1.25, z: -1.41, ry: Math.PI });
  addWindow(main, mats, { x: 0.9, y: 1.25, z: -1.41, ry: Math.PI });
  addWindow(main, mats, { x: -1.81, y: 1.25, z: 0.5, ry: -Math.PI / 2 });
  addWindow(main, mats, { x: -1.81, y: 1.25, z: -0.6, ry: -Math.PI / 2 });
  main.add(box(0.42, 1.25, 0.42, mats.wall, { x: -1.0, y: 3.15, z: -0.55 }));
  main.add(box(0.52, 0.08, 0.52, mats.trim, { x: -1.0, y: 3.8, z: -0.55 }));
  world.add(main);
  steps.push([main, 0.55, 0.65, "drop"]);

  // Side wing with its ridge along X
  const wing = new THREE.Group();
  wing.position.set(2.3, 0, 0.3);
  wing.add(box(2.1, 0.22, 2.3, mats.step, { y: 0.11 }));
  wing.add(box(2.0, 1.6, 2.2, mats.wall, { y: 0.8 }));
  const wingRoof = gableRoof(2.2, 2.0, 0.9, mats);
  wingRoof.rotation.y = Math.PI / 2;
  wingRoof.position.y = 1.6;
  wing.add(wingRoof);
  addWindow(wing, mats, { x: 0, y: 0.85, z: 1.11, w: 0.95, h: 0.7 });
  addWindow(wing, mats, { x: 1.01, y: 0.85, z: 0, ry: Math.PI / 2 });
  addWindow(wing, mats, { x: 0, y: 0.85, z: -1.11, ry: Math.PI });
  world.add(wing);
  steps.push([wing, 0.8, 0.6, "drop"]);

  // Low garden fence along the back edge
  const fence = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = -2.35 + i * 0.22;
    fence.add(box(0.07, 0.5, 0.07, mats.trimLight, { x: Math.sin(a) * 4.45, y: 0.25, z: Math.cos(a) * 4.45 }));
  }
  world.add(fence);
  steps.push([fence, 1.15, 0.4, "pop"]);

  // Garden
  [
    [pineTree(mats, 1.05, 70), -3.3, -1.6],
    [pineTree(mats, 0.8, 74), -2.5, -3.1],
    [roundTree(mats, 1.0, 80), 3.5, -2.2],
    [roundTree(mats, 0.8, 84), 3.3, 2.6],
    [pineTree(mats, 0.7, 78), -3.6, 1.6],
  ].forEach(([tree, x, z], i) => {
    tree.position.set(x, 0, z);
    tree.rotation.y = i * 1.3;
    world.add(tree);
    steps.push([tree, 1.25 + i * 0.1, 0.5, "pop"]);
  });

  [
    [-1.6, 1.75, 0.34],
    [0.9, 1.8, 0.3],
    [3.0, 1.75, 0.32],
    [-2.6, -0.2, 0.28],
    [1.45, 1.75, 0.22],
  ].forEach(([x, z, r], i) => {
    const bush = mesh(leafyBlob(r, 90 + i), i % 2 ? mats.leafDark : mats.leaf, { x, y: r * 0.75, z });
    world.add(bush);
    steps.push([bush, 1.55 + i * 0.07, 0.4, "pop"]);
  });

  // Street lamp by the path, with a real light for the dusk scene
  const lamp = new THREE.Group();
  lamp.position.set(0.55, 0, 3.55);
  lamp.add(mesh(new THREE.CylinderGeometry(0.035, 0.06, 1.5, 10), mats.trim, { y: 0.75 }));
  lamp.add(mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.06, 12), mats.trim, { y: 1.72 }));
  lamp.add(mesh(new THREE.SphereGeometry(0.11, 16, 12), mats.lamp, { y: 1.6 }));
  const lampLight = new THREE.PointLight(LIGHT_COLOR, 0, 5, 2);
  lampLight.position.y = 1.55;
  lamp.add(lampLight);
  world.add(lamp);
  steps.push([lamp, 1.8, 0.4, "pop"]);

  // Name sign by the path: a charcoal slab on a stone plinth with the brass Ashbourne mark
  // standing proud of its face, turned towards the camera.
  const sign = new THREE.Group();
  sign.position.set(-1.45, 0, 3.5);
  sign.rotation.y = 0.55;
  sign.add(box(0.96, 0.08, 0.28, mats.step, { y: 0.04 }));
  sign.add(box(0.82, 0.6, 0.16, mats.trim, { y: 0.38 }));
  sign.add(box(0.86, 0.04, 0.2, mats.trim, { y: 0.7 })); // capping
  sign.add(mesh(brandMarkGeometry(0.4, 0.025), mats.brass, { y: 0.18, z: 0.081 }));
  // Small ground light that washes up over the brass when the house lights come on at dusk
  const signLight = new THREE.PointLight(LIGHT_COLOR, 0, 1.4, 2);
  signLight.position.set(0, 0.1, 0.38);
  sign.add(signLight);
  world.add(sign);
  steps.push([sign, 1.85, 0.4, "pop"]);

  // Warm light spilling out of the front windows at dusk
  const porchLight = new THREE.PointLight(LIGHT_COLOR, 0, 4, 2);
  porchLight.position.set(-0.4, 1.3, 2.2);
  world.add(porchLight);

  for (const [object] of steps) {
    object.userData.restY = object.position.y;
    object.userData.restScale = object.scale.x;
  }

  const textures = [
    ...Object.values(tex).flatMap((t) => [t.map, t.bump]),
    leafTex.map,
    pineTex.map,
  ].filter(Boolean);

  return { world, steps, mats, lampLight, porchLight, signLight, textures };
};

// Lighting for each time of day. Values are blended by `night` (0 = day, 1 = dusk).
const DAY = {
  hemiSky: new THREE.Color("#d6e6ff"),
  hemiGround: new THREE.Color("#6d5b45"),
  hemi: 0.9,
  sunColor: new THREE.Color("#fff2df"),
  sun: 3.1,
  sunPos: new THREE.Vector3(7, 10, 5),
  env: 0.55,
  exposure: 1.0,
  glass: new THREE.Color("#2b4256"),
};
const NIGHT = {
  hemiSky: new THREE.Color("#5c6b96"),
  hemiGround: new THREE.Color("#1f1813"),
  hemi: 0.55,
  sunColor: new THREE.Color("#9fb3ff"),
  sun: 0.9,
  sunPos: new THREE.Vector3(-6, 8, 6),
  env: 0.18,
  exposure: 1.1,
  glass: new THREE.Color("#1a1410"),
};

const LIGHTS_ON_AT = 2.0; // seconds after start
const LIGHTS_FADE = 0.9;
const BUILD_END = LIGHTS_ON_AT + LIGHTS_FADE;

const HouseScene = ({ className = "", theme = "dark" }) => {
  const containerRef = useRef(null);
  const apiRef = useRef(null);
  const initialTheme = useRef(theme);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap; // soft edges come from shadow.radius (r180+)
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = "pan-y"; // vertical swipes still scroll the page on phones
    canvas.style.cursor = "grab";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const target = new THREE.Vector3(0, 1.0, 0);

    // Image-based lighting: soft fill from every direction and reflections in the glass
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envMap = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envMap;
    roomEnv.dispose?.();
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight("#ffffff", "#000000", 1);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight("#ffffff", 1);
    sun.castShadow = true;
    const shadowSize = window.innerWidth >= 1024 ? 2048 : 1024; // lighter on phones
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    scene.add(sun);

    const { world, steps, mats, lampLight, porchLight, signLight, textures } = buildScene();
    world.rotation.y = -0.55;
    scene.add(world);

    // Time of day: `night` eases toward `nightTarget`
    let nightTarget = initialTheme.current === "light" ? 0 : 1;
    let night = nightTarget;
    let buildGlow = 0;

    const applyLighting = () => {
      const k = night;
      hemi.color.copy(DAY.hemiSky).lerp(NIGHT.hemiSky, k);
      hemi.groundColor.copy(DAY.hemiGround).lerp(NIGHT.hemiGround, k);
      hemi.intensity = THREE.MathUtils.lerp(DAY.hemi, NIGHT.hemi, k);
      sun.color.copy(DAY.sunColor).lerp(NIGHT.sunColor, k);
      sun.intensity = THREE.MathUtils.lerp(DAY.sun, NIGHT.sun, k);
      sun.position.copy(DAY.sunPos).lerp(NIGHT.sunPos, k);
      scene.environmentIntensity = THREE.MathUtils.lerp(DAY.env, NIGHT.env, k);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(DAY.exposure, NIGHT.exposure, k);
      mats.glass.color.copy(DAY.glass).lerp(NIGHT.glass, k);

      const glow = buildGlow * k;
      mats.glass.emissiveIntensity = 1.6 * glow;
      mats.lamp.emissiveIntensity = 2.4 * glow;
      lampLight.intensity = 6 * glow;
      porchLight.intensity = 3 * glow;
      signLight.intensity = 1.6 * glow;
    };

    const applyBuild = (t) => {
      for (const [object, start, duration, kind] of steps) {
        const p = Math.min(1, Math.max(0, (t - start) / duration));
        object.visible = t >= start;
        if (kind === "drop") {
          object.position.y = object.userData.restY + (1 - (1 - (1 - p) ** 3)) * 4;
        } else {
          const back = 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
          object.scale.setScalar(Math.max(0.0001, object.userData.restScale * back));
        }
      }
      buildGlow = 1 - (1 - Math.min(1, Math.max(0, (t - LIGHTS_ON_AT) / LIGHTS_FADE))) ** 3;
      applyLighting();
    };

    const render = () => renderer.render(scene, camera);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Step back on narrow screens so the whole island stays in frame
      const distance = camera.aspect < 1 ? 21.5 : camera.aspect < 1.2 ? 20.5 : 19.5;
      camera.position.set(0.62, 0.45, 0.65).normalize().multiplyScalar(distance);
      camera.lookAt(target);
      camera.updateProjectionMatrix();
      if (reduceMotion) render();
    };

    // Dragging turns the island; it keeps a little momentum after release
    let dragging = false;
    let lastX = 0;
    let velocity = 0;
    const onPointerDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      velocity = 0;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onPointerMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      velocity = dx * 0.008;
      world.rotation.y += velocity;
      if (reduceMotion) render();
    };
    const onPointerUp = (e) => {
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = "grab";
      if (reduceMotion) velocity = 0;
    };
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    let frame = 0;
    let disposed = false;
    let startLoop = () => {};

    if (reduceMotion) {
      applyBuild(Infinity);
      render();
    } else {
      // Animate only while the hero is on screen and the tab is visible
      let elapsed = 0;
      let last = 0; // timestamp of the previous frame, 0 while paused
      let onScreen = true;

      const tick = () => {
        frame = 0;
        if (disposed || !onScreen || document.hidden) {
          last = 0;
          return;
        }
        const now = performance.now();
        // Real time drives the build (slow devices still finish on time); long gaps are capped.
        const dt = last ? Math.min((now - last) / 1000, 0.25) : 0;
        last = now;
        elapsed += dt;
        if (elapsed <= BUILD_END + 0.1) applyBuild(elapsed);

        if (night !== nightTarget) {
          const step = dt * 1.2; // about 0.8 s for a full day/night change
          night = Math.abs(nightTarget - night) <= step ? nightTarget : night + Math.sign(nightTarget - night) * step;
          applyLighting();
        }

        if (!dragging) {
          if (Math.abs(velocity) > 0.0005) {
            world.rotation.y += velocity;
            velocity *= 0.94;
          } else if (elapsed > 0.9) {
            world.rotation.y += Math.min(dt, 0.05) * 0.12;
          }
        }
        render();
        frame = requestAnimationFrame(tick);
      };
      startLoop = () => {
        if (!frame && !disposed) frame = requestAnimationFrame(tick);
      };

      applyBuild(0);
      const intersection = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) startLoop();
      });
      intersection.observe(container);
      document.addEventListener("visibilitychange", startLoop);
      startLoop();

      container._cleanupMotion = () => {
        intersection.disconnect();
        document.removeEventListener("visibilitychange", startLoop);
      };
    }

    apiRef.current = {
      setTheme: (value) => {
        nightTarget = value === "light" ? 0 : 1;
        if (reduceMotion) {
          night = nightTarget;
          applyLighting();
          render();
        } else {
          startLoop();
        }
      },
    };

    return () => {
      disposed = true;
      apiRef.current = null;
      cancelAnimationFrame(frame);
      container._cleanupMotion?.();
      delete container._cleanupMotion;
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);

      // Free GPU memory: geometries, materials and textures first, then the renderer, then the context.
      const materials = new Set();
      scene.traverse((object) => {
        if (object.isMesh) {
          object.geometry.dispose();
          materials.add(object.material);
        }
      });
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envMap.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove(); // React StrictMode mounts twice; without this a second canvas would stay
    };
  }, []);

  useEffect(() => {
    apiRef.current?.setTheme(theme);
  }, [theme]);

  const label =
    theme === "light"
      ? "3D model of a small house with a garden and a brass Ashbourne name sign, on a sunny day. Drag to turn it."
      : "3D model of a small house with a garden and a lit Ashbourne name sign at dusk, windows lit. Drag to turn it.";

  return <div ref={containerRef} className={className} role="img" aria-label={label} />;
};

export default HouseScene;
