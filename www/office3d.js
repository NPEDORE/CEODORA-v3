/* =====================================================================
 * CEODORA v3.1 — Realistic Architectural Cutaway 3D Corporate Office
 * Focus: 100% authentic high-detail INTERIOR — zero exterior clutter!
 *  - Clean minimalist architectural studio backdrop (Day / Night)
 *  - Real interior walls, baseboards, aluminum-framed glass partitions
 *  - 6 fully furnished corporate rooms + marble corridor + Pantry +
 *    Reception desk + Elevator bay + Swinging Double Glass Exit Doors
 *  - Night Shift (API Saver): 14 off-duty staff physically walk down the
 *    corridor, OPEN the double glass exit doors, and leave the office!
 *  - Day Shift: doors open and all 19 staff return to their workstations
 * ===================================================================== */
(function (global) {
  'use strict';

  const NIGHT_CREW = ['01', '04', '07', '09', '12'];
  const HAIR_TONES = [0x1e293b, 0x2c1f16, 0x3f2e21, 0x0f172a, 0x4a3728, 0x334155];

  // Building footprint: x [-14.0 .. +14.0] (28m wide), z [-8.2 .. +8.2] (16.4m deep)
  // Each room defines a clear open walking aisleX aligned straight with its doorway!
  const ROOM_LAYOUT = [
    { id: 'chairman',  cx: -9.8,  cz: -4.7, w: 8.2,  d: 6.8, floor: 0xc9a882, floorDark: 0x362a1e, accent: 0xb45309, label: 'Văn phòng Chủ tịch',   door: { x: -8.3,  z: -1.3 }, aisleX: -8.3,  tab: 'overview' },
    { id: 'meeting',   cx: 3.15,  cz: -4.7, w: 17.5, d: 6.8, floor: 0xd0d7e3, floorDark: 0x1c2338, accent: 0x4f46e5, label: 'Phòng Họp Hội đồng',   door: { x: -1.6,  z: -1.3 }, aisleX: -1.6,  tab: 'meeting' },
    { id: 'secretary', cx: -10.8, cz: 4.7,  w: 6.2,  d: 6.8, floor: 0xe6e1d6, floorDark: 0x2d2820, accent: 0xd97706, label: 'Phòng Thư Ký',         door: { x: -10.8, z: 1.3 },  aisleX: -10.7, tab: 'secretary' },
    { id: 'data',      cx: -4.2,  cz: 4.7,  w: 6.8,  d: 6.8, floor: 0xcad6e2, floorDark: 0x172636, accent: 0x0284c7, label: 'Dữ liệu & Tin Google', door: { x: -4.2,  z: 1.3 },  aisleX: -4.2,  tab: 'news' },
    { id: 'research',  cx: 3.45,  cz: 4.7,  w: 8.3,  d: 6.8, floor: 0xe2dfe4, floorDark: 0x28212c, accent: 0xe11d48, label: 'Phân tích & Rủi ro',   door: { x: 2.18,  z: 1.3 },  aisleX: 2.18,  tab: 'agents' },
    { id: 'ops',       cx: 10.8,  cz: 4.7,  w: 6.2,  d: 6.8, floor: 0xd8d0c2, floorDark: 0x26241f, accent: 0x059669, label: 'Vốn & Kế toán',        door: { x: 10.75, z: 1.3 },  aisleX: 10.75, tab: 'capital' }
  ];

  // Exact chair-seat coordinates aligned directly on top of EVERY ergonomic chair (facing -Z toward monitor!)
  const DESKS = {
    '12': { x: -9.5,  z: -3.7,  room: 'chairman',  face: Math.PI, rowZ: -3.1 },
    '07': { x: -11.9, z: 3.78,  room: 'secretary', face: Math.PI, rowZ: 4.18 },
    '10': { x: -9.4,  z: 5.38,  room: 'secretary', face: Math.PI, rowZ: 5.78 },
    '01': { x: -5.8,  z: 3.78,  room: 'data',      face: Math.PI, rowZ: 4.22 },
    '09': { x: -2.6,  z: 3.78,  room: 'data',      face: Math.PI, rowZ: 4.22 },
    '16': { x: -4.2,  z: 5.58,  room: 'data',      face: Math.PI, rowZ: 6.0  },
    '02': { x: 0.9,   z: 3.33,  room: 'research',  face: Math.PI, rowZ: 3.75 },
    '03': { x: 3.45,  z: 3.33,  room: 'research',  face: Math.PI, rowZ: 3.75 },
    '04': { x: 6.0,   z: 3.33,  room: 'research',  face: Math.PI, rowZ: 3.75 },
    '05': { x: 0.9,   z: 5.13,  room: 'research',  face: Math.PI, rowZ: 5.55 },
    '08': { x: 3.45,  z: 5.13,  room: 'research',  face: Math.PI, rowZ: 5.55 },
    '11': { x: 6.0,   z: 5.13,  room: 'research',  face: Math.PI, rowZ: 5.55 },
    '13': { x: 0.9,   z: 6.83,  room: 'research',  face: Math.PI, rowZ: 7.25 },
    '14': { x: 3.45,  z: 6.83,  room: 'research',  face: Math.PI, rowZ: 7.25 },
    '15': { x: 6.0,   z: 6.83,  room: 'research',  face: Math.PI, rowZ: 7.25 },
    '06': { x: 9.3,   z: 3.78,  room: 'ops',       face: Math.PI, rowZ: 4.25 },
    '17': { x: 12.2,  z: 3.78,  room: 'ops',       face: Math.PI, rowZ: 4.25 },
    '18': { x: 9.3,   z: 5.98,  room: 'ops',       face: Math.PI, rowZ: 6.42 },
    '19': { x: 12.2,  z: 5.98,  room: 'ops',       face: Math.PI, rowZ: 6.42 }
  };

  // Fixed real-world corporate break windows (hour*60 + minute)
  const BREAK_WINDOWS = [
    { start: 10 * 60 + 15, end: 10 * 60 + 30, label: 'Giải lao sáng (10:15–10:30)' },
    { start: 12 * 60,      end: 13 * 60 + 30, label: 'Nghỉ trưa (12:00–13:30)' },
    { start: 15 * 60 + 15, end: 15 * 60 + 30, label: 'Giải lao chiều (15:15–15:30)' }
  ];

  // Authentic short Vietnamese office dialogue pairs when two coworkers meet
  const CHAT_PAIRS = [
    ['Cà phê không?', 'Ok, ít đường nhé!'],
    ['Chào bạn nhé!', 'Chúc ngày làm việc tốt!'],
    ['Báo cáo xong chưa?', 'Đang rà lại số liệu.'],
    ['Nghỉ tay chút đi.', 'Ừ, uống ngụm nước đã.'],
    ['Hôm nay thị trường sao?', 'Đợi tín hiệu API thực tế!'],
    ['Khi nào Chủ tịch họp?', 'Sẵn sàng khi có thông báo.']
  ];

  // Main double glass entrance / exit door on east end of corridor
  const EXIT_DOOR = { x: 14.0, z: 0.0 };
  const EXIT_OUTSIDE = { x: 15.9, z: 0.0 };

  const IDLE_NOTES = {
    '01': ['Chuẩn hóa nguồn Cấp 1', 'Kiểm As-of Date'],
    '02': ['Mổ xẻ BCTC quý', 'Soát DuPont ROE'],
    '03': ['Phân tích khung D/H1', 'Đo R:R ≥ 1:2'],
    '04': ['Gác cổng HARD VETO', 'Rà rủi ro danh mục'],
    '05': ['Phân bổ Core/Satellite', 'Giữ tiền mặt đệm'],
    '06': ['Theo dõi độ sâu sổ lệnh', 'Ưu tiên lệnh LO'],
    '07': ['Trực tuyến hồ sơ', 'Sẵn sàng trình sếp'],
    '08': ['Theo dõi Fed/NHNN', 'Đánh giá tỷ giá'],
    '09': ['Quét tin Google', 'Kiểm tra Priced-in'],
    '10': ['3 phương án khẩu vị', 'Soạn checklist'],
    '11': ['Theo dõi Basis VN30F', 'Tính Beta danh mục'],
    '12': ['Điều phối CIO', 'Đánh giá chế độ Risk'],
    '13': ['Kiểm thử chiến lược', 'Rà slippage'],
    '14': ['Lịch GDKHQ & Cổ tức', 'Tính pha loãng EPS'],
    '15': ['Bóc tách Alpha/Beta', 'Hậu kiểm kỷ luật'],
    '16': ['Chỉ số XNK & SCFI', 'Dữ liệu thay thế'],
    '17': ['Đối soát NAV & T+2', 'Kiểm margin an toàn'],
    '18': ['Rà pháp chế & IR', 'Soi nghị quyết HĐQT'],
    '19': ['Tính phí & thuế', 'Điểm hòa vốn P_BE']
  };

  function getRoom(id) { return ROOM_LAYOUT.find(function (r) { return r.id === id; }); }
  function hexToInt(hex) { return typeof hex === 'number' ? hex : (parseInt(String(hex || '#4f46e5').replace('#', ''), 16) || 0x4f46e5); }

  function getMeetingSeats3D(count) {
    const cx = 3.2, cz = -4.6, rx = 5.4, rz = 1.85;
    const out = [];
    for (let i = 0; i < Math.max(1, count); i++) {
      const a = (Math.PI * 2 * i) / count - Math.PI / 2;
      out.push({ x: cx + Math.cos(a) * rx, z: cz + Math.sin(a) * rz });
    }
    return out;
  }

  // STRICT orthogonal aisle-and-doorway pathfinding (ZERO clipping through desks or walls!)
  function buildPath3D(fromX, fromZ, fromRoom, toX, toZ, toRoom) {
    const pts = [];
    const midZ = 0.2;
    const rF = getRoom(fromRoom), rT = getRoom(toRoom);
    const fromRowZ = fromZ > 1.8 ? fromZ + 0.42 : (fromZ < -2.0 ? Math.min(-2.1, fromZ + 0.52) : fromZ);
    const toRowZ = toZ > 1.8 ? toZ + 0.42 : (toZ < -2.0 ? Math.min(-2.1, toZ + 0.52) : toZ);

    if (fromRoom === toRoom && fromRoom !== 'exit' && fromRoom !== 'corridor') {
      if (Math.abs(fromZ - toZ) < 0.3) { pts.push({ x: toX, z: toZ }); return pts; }
      const ax = rF ? rF.aisleX : fromX;
      pts.push({ x: fromX, z: fromRowZ });
      pts.push({ x: ax, z: fromRowZ });
      pts.push({ x: ax, z: toRowZ });
      pts.push({ x: toX, z: toRowZ });
      pts.push({ x: toX, z: toZ });
      return pts;
    }

    if (fromRoom === 'exit') {
      pts.push({ x: EXIT_DOOR.x - 0.6, z: midZ });
    } else if (rF) {
      pts.push({ x: fromX, z: fromRowZ });
      pts.push({ x: rF.aisleX, z: fromRowZ });
      pts.push({ x: rF.door.x, z: rF.door.z });
      pts.push({ x: rF.door.x, z: midZ });
    } else {
      pts.push({ x: fromX, z: midZ });
    }

    if (toRoom === 'exit') {
      pts.push({ x: EXIT_DOOR.x - 0.5, z: midZ });
      pts.push({ x: EXIT_OUTSIDE.x, z: midZ });
      return pts;
    }
    if (rT) {
      pts.push({ x: rT.door.x, z: midZ });
      pts.push({ x: rT.door.x, z: rT.door.z });
      pts.push({ x: rT.aisleX, z: toRowZ });
      pts.push({ x: toX, z: toRowZ });
    } else {
      pts.push({ x: toX, z: midZ });
    }
    pts.push({ x: toX, z: toZ });
    return pts;
  }

  // Procedural canvas textures for ultra-realistic wood planks, carpet & marble tiles
  function makeWoodTexture(baseHex, lineHex) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.035)';
      ctx.fillRect(0, y, 256, 32);
      ctx.strokeStyle = lineHex; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
      const off = ((y / 32) % 2) * 64;
      for (let x = off; x < 256; x += 128) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke(); }
    }
    const tex = new window.THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = window.THREE.RepeatWrapping; tex.repeat.set(2, 2);
    return tex;
  }

  function makeTileTexture(baseHex, lineHex, count) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
    const step = 256 / (count || 4);
    ctx.strokeStyle = lineHex; ctx.lineWidth = 1.3;
    for (let i = 0; i <= 256; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
    const tex = new window.THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = window.THREE.RepeatWrapping; tex.repeat.set(2, 2);
    return tex;
  }

  function createOffice3D(container, opts) {
    opts = opts || {};
    const THREE = global.THREE;
    if (!THREE) return null;

    container.innerHTML = '';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6ebf2);

    const width = Math.max(320, container.clientWidth || 960);
    const height = Math.max(320, container.clientHeight || 520);
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.5, 160);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const labelLayer = document.createElement('div');
    labelLayer.className = 'hq3d-labels';
    container.appendChild(labelLayer);

    // ===== Clean Architectural Studio Orbit Camera =====
    let camTheta = -0.22, camPhi = 0.84, camRadius = 32;
    let targetTheta = camTheta, targetPhi = camPhi, targetRadius = camRadius;
    const camTarget = new THREE.Vector3(0.0, 0.4, 0.2);
    let dragging = false, dragDist = 0, lastPx = 0, lastPy = 0;

    function updateCamera() {
      camTheta += (targetTheta - camTheta) * 0.14;
      camPhi += (targetPhi - camPhi) * 0.14;
      camRadius += (targetRadius - camRadius) * 0.14;
      camera.position.set(
        camTarget.x + camRadius * Math.sin(camPhi) * Math.sin(camTheta),
        camTarget.y + camRadius * Math.cos(camPhi),
        camTarget.z + camRadius * Math.sin(camPhi) * Math.cos(camTheta)
      );
      camera.lookAt(camTarget);
    }
    updateCamera();

    // ===== Crisp Architectural Lighting =====
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.95);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xfffcf5, 1.05);
    keyLight.position.set(-16, 26, 18);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -20; keyLight.shadow.camera.right = 20;
    keyLight.shadow.camera.top = 15; keyLight.shadow.camera.bottom = -15;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xe0ecff, 0.38);
    fillLight.position.set(18, 16, -14);
    scene.add(fillLight);

    // ===== Shared Realistic Corporate Materials =====
    const M = {
      slab: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 }),
      corridor: new THREE.MeshStandardMaterial({ map: makeTileTexture('#f1f5f9', '#dce2ea', 6), roughness: 0.3, metalness: 0.05 }),
      wall: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.65 }),
      wallCap: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 }),
      baseboard: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 }),
      frame: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 }),
      silver: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.8 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.24, roughness: 0.06, metalness: 0.05 }),
      frost: new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, roughness: 0.4 }),
      walnut: new THREE.MeshStandardMaterial({ color: 0x6c4628, roughness: 0.48 }),
      oak: new THREE.MeshStandardMaterial({ color: 0xc69e73, roughness: 0.55 }),
      laminate: new THREE.MeshStandardMaterial({ color: 0xf1f3f5, roughness: 0.45 }),
      meshBlack: new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.82 }),
      leather: new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.42 }),
      leatherCream: new THREE.MeshStandardMaterial({ color: 0xe5dfd5, roughness: 0.65 }),
      acoustic: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 }),
      monFrame: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 }),
      scrBlue: new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.72 }),
      scrGreen: new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x047857, emissiveIntensity: 0.68 }),
      scrAmber: new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.65 }),
      scrRed: new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0xbe123c, emissiveIntensity: 0.68 }),
      lampBulb: new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfbbf24, emissiveIntensity: 0.25 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.82, roughness: 0.25 }),
      ceramic: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }),
      plantGreen: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 })
    };

    const nightDeskLights = [];
    const roomFloorMeshes = {};
    const roomLights = {};
    const roomClickTargets = [];

    function box(w, h, d, x, y, z, material, parent, cast, recv) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      m.position.set(x, y, z);
      if (cast !== false) m.castShadow = true;
      if (recv !== false) m.receiveShadow = true;
      (parent || scene).add(m);
      return m;
    }

    // ===== Clean Architectural Floor Slab (No Exterior Clutter!) =====
    box(28.6, 0.55, 17.0, 0, -0.2, 0, M.slab, scene, false, true);
    // Subtle dark architectural shadow base beneath slab
    box(29.0, 0.08, 17.4, 0, -0.5, 0, new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.16 }), scene, false, false);
    // Central polished marble corridor floor
    box(28.0, 0.06, 2.6, 0, 0.1, 0, M.corridor, scene, false, true);

    // 6 Textured Interior Room Floors
    const texMap = {
      chairman: makeWoodTexture('#c8a77e', 'rgba(90,60,30,0.22)'),
      meeting: makeTileTexture('#cfd6e3', 'rgba(100,116,139,0.22)', 8),
      secretary: makeTileTexture('#e7e3da', 'rgba(120,113,108,0.18)', 4),
      data: makeTileTexture('#c8d5e1', 'rgba(30,58,138,0.16)', 8),
      research: makeTileTexture('#e1dfe5', 'rgba(100,116,139,0.18)', 6),
      ops: makeWoodTexture('#d8c9b4', 'rgba(100,75,45,0.2)')
    };

    ROOM_LAYOUT.forEach(function (r) {
      const fm = new THREE.MeshStandardMaterial({ map: texMap[r.id], color: 0xffffff, roughness: r.id === 'meeting' ? 0.9 : 0.5 });
      const mesh = box(r.w, 0.08, r.d, r.cx, 0.1, r.cz, fm, scene, false, true);
      mesh.userData = { type: 'room', roomId: r.id, tab: r.tab };
      roomFloorMeshes[r.id] = { mesh: mesh, dayColor: 0xffffff, nightColor: r.id === 'chairman' || r.id === 'secretary' || r.id === 'data' ? 0x6b7280 : 0x3b4252 };
      roomClickTargets.push(mesh);

      const pl = new THREE.PointLight(0xfff4d6, 0.18, 12);
      pl.position.set(r.cx, 3.4, r.cz);
      scene.add(pl);
      roomLights[r.id] = pl;
    });

    // ===== Architectural Cutaway Exterior Walls + Aluminum Glass Partitions =====
    function glassPartition(x, z, w, d, h) {
      const g = new THREE.Group();
      box(w, h, d, x, 0.14 + h / 2, z, M.glass, g, false, false);
      // Frosted privacy band across middle
      box(w, 0.48, d + 0.01, x, 0.14 + h * 0.46, z, M.frost, g, false, false);
      // Top & bottom aluminum rails
      box(w, 0.08, d + 0.04, x, 0.14 + h, z, M.frame, g, false, false);
      box(w, 0.1, d + 0.04, x, 0.18, z, M.frame, g, false, false);
      scene.add(g);
    }

    // Back solid cutaway wall (north) with dark architectural top cap & baseboards
    box(28.4, 2.75, 0.28, 0, 1.48, -8.24, M.wall);
    box(28.46, 0.08, 0.34, 0, 2.86, -8.24, M.wallCap, scene, false, false);
    box(28.0, 0.14, 0.08, 0, 0.18, -8.07, M.baseboard, scene, false, false);
    // West solid cutaway wall
    box(0.28, 2.75, 16.76, -14.14, 1.48, 0, M.wall);
    box(0.34, 0.08, 16.82, -14.14, 2.86, 0, M.wallCap, scene, false, false);
    // East wall split for MAIN DOUBLE GLASS ENTRANCE/EXIT DOOR (z: -1.1 .. +1.1 open!)
    box(0.28, 2.75, 7.1, 14.14, 1.48, -4.65, M.wall);
    box(0.34, 0.08, 7.1, 14.14, 2.86, -4.65, M.wallCap, scene, false, false);
    box(0.28, 2.75, 7.1, 14.14, 1.48, 4.65, M.wall);
    box(0.34, 0.08, 7.1, 14.14, 2.86, 4.65, M.wallCap, scene, false, false);
    // Low cutaway south wall so every desk inside is crystal-clear from front
    box(28.4, 0.42, 0.24, 0, 0.32, 8.22, M.wall);
    box(28.46, 0.07, 0.28, 0, 0.54, 8.22, M.wallCap, scene, false, false);

    // Interior room divider walls & glass corridor walls (leaving clean doorways!)
    // North row divider between Chairman & Meeting
    box(0.18, 2.35, 6.8, -5.65, 1.28, -4.7, M.wall);
    box(0.22, 0.06, 6.8, -5.65, 2.46, -4.7, M.wallCap, scene, false, false);
    // South row dividers
    glassPartition(-7.65, 4.7, 0.08, 6.8, 1.85);
    glassPartition(-0.75, 4.7, 0.08, 6.8, 1.85);
    glassPartition(7.65, 4.7, 0.08, 6.8, 1.85);

    // North glass wall facing corridor (exact doorway gaps aligned with ROOM_LAYOUT doors!)
    glassPartition(-11.6, -1.3, 4.8, 0.08, 1.9);
    glassPartition(-6.52, -1.3, 1.75, 0.08, 1.9);
    glassPartition(-4.0,  -1.3, 3.2, 0.08, 1.9);
    glassPartition(5.8,   -1.3, 12.2, 0.08, 1.9);
    // South glass wall facing corridor (exact doorway gaps aligned with ROOM_LAYOUT doors!)
    glassPartition(-12.8, 1.3, 2.2, 0.08, 1.65);
    glassPartition(-8.6,  1.3, 2.2, 0.08, 1.65);
    glassPartition(-6.4,  1.3, 2.2, 0.08, 1.65);
    glassPartition(-2.0,  1.3, 2.2, 0.08, 1.65);
    glassPartition(0.32,  1.3, 2.13, 0.08, 1.65);
    glassPartition(5.32,  1.3, 4.67, 0.08, 1.65);
    glassPartition(8.6,   1.3, 2.2, 0.08, 1.65);
    glassPartition(12.9,  1.3, 2.0, 0.08, 1.65);

    // ===== Swinging Double Glass MAIN EXIT DOORS (for employees leaving at night!) =====
    const doorPivotN = new THREE.Group(); doorPivotN.position.set(14.05, 0.14, -1.08);
    box(0.08, 2.2, 1.04, 0, 1.1, 0.52, M.glass, doorPivotN, false, false);
    box(0.11, 2.24, 0.08, 0, 1.12, 0.04, M.frame, doorPivotN, false, false);
    box(0.11, 2.24, 0.08, 0, 1.12, 1.0, M.frame, doorPivotN, false, false);
    box(0.14, 0.48, 0.06, -0.09, 1.05, 0.88, M.silver, doorPivotN, false, false);
    scene.add(doorPivotN);

    const doorPivotS = new THREE.Group(); doorPivotS.position.set(14.05, 0.14, 1.08);
    box(0.08, 2.2, 1.04, 0, 1.1, -0.52, M.glass, doorPivotS, false, false);
    box(0.11, 2.24, 0.08, 0, 1.12, -0.04, M.frame, doorPivotS, false, false);
    box(0.11, 2.24, 0.08, 0, 1.12, -1.0, M.frame, doorPivotS, false, false);
    box(0.14, 0.48, 0.06, -0.09, 1.05, -0.88, M.silver, doorPivotS, false, false);
    scene.add(doorPivotS);

    // Welcome mat & EXIT header sign
    box(1.1, 0.02, 2.0, 13.3, 0.14, 0, new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.95 }), scene, false, true);
    box(0.1, 0.28, 1.1, 13.95, 2.48, 0, new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x059669, emissiveIntensity: 0.7 }), scene, false, false);

    // ===== Helper: Authentic Ergonomic Office Chair =====
    function addErgonomicChair(x, z, rotY, colorMat, parent) {
      const g = new THREE.Group();
      g.position.set(x, 0.14, z);
      if (rotY) g.rotation.y = rotY;
      // 5-star chrome base
      box(0.54, 0.05, 0.07, 0, 0.05, 0, M.silver, g, false, false);
      box(0.07, 0.05, 0.54, 0, 0.05, 0, M.silver, g, false, false);
      // Cylinder post
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.38, 8), M.frame);
      post.position.y = 0.24; g.add(post);
      // Seat cushion + backrest + armrests
      box(0.52, 0.08, 0.5, 0, 0.44, 0, colorMat || M.meshBlack, g);
      box(0.5, 0.62, 0.08, 0, 0.76, 0.24, colorMat || M.meshBlack, g);
      box(0.06, 0.06, 0.34, -0.26, 0.6, 0.04, M.frame, g, false, false);
      box(0.06, 0.06, 0.34, 0.26, 0.6, 0.04, M.frame, g, false, false);
      (parent || scene).add(g);
    }

    // ===== Helper: Detailed Corporate Workstation =====
    function addWorkstation(x, z, rotY, o) {
      o = o || {};
      const g = new THREE.Group(); g.position.set(x, 0.14, z); if (rotY) g.rotation.y = rotY;
      const w = o.w || 1.75, d = o.d || 0.86;
      // Tabletop + T-legs + modesty panel + under-desk drawer pedestal
      box(w, 0.06, d, 0, 0.74, 0, o.top || M.laminate, g);
      box(0.07, 0.72, d - 0.16, -w / 2 + 0.1, 0.36, 0, M.frame, g);
      box(0.07, 0.72, d - 0.16, w / 2 - 0.1, 0.36, 0, M.frame, g);
      box(w - 0.2, 0.38, 0.04, 0, 0.52, -d / 2 + 0.08, M.acoustic, g);
      if (o.pedestal !== false) box(0.38, 0.56, d - 0.2, w / 2 - 0.32, 0.28, 0.02, M.wall, g);
      // Monitor arm + angled dual or triple monitors
      const scrList = o.triple ? [-0.52, 0, 0.52] : (o.dual ? [-0.32, 0.32] : [0]);
      scrList.forEach(function (mx, idx) {
        const mg = new THREE.Group(); mg.position.set(mx, 1.06, -0.2);
        if (scrList.length > 1) mg.rotation.y = idx === 0 ? 0.18 : (idx === scrList.length - 1 ? -0.18 : 0);
        box(0.56, 0.34, 0.04, 0, 0, 0, M.monFrame, mg);
        box(0.52, 0.3, 0.02, 0, 0, 0.022, idx === 1 ? M.scrGreen : (o.scrMat || M.scrBlue), mg, false, false);
        g.add(mg);
      });
      // Keyboard + mouse + coffee mug
      box(0.42, 0.02, 0.14, 0, 0.78, 0.16, M.frame, g, false, false);
      box(0.06, 0.025, 0.09, 0.32, 0.78, 0.17, M.silver, g, false, false);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 8), M.ceramic);
      mug.position.set(-0.56, 0.81, 0.18); g.add(mug);
      // Desk lamp (glows warmly at night!)
      if (o.lamp) {
        box(0.04, 0.34, 0.04, w / 2 - 0.18, 0.94, -0.14, M.brass, g, false, false);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 10), M.lampBulb);
        shade.position.set(w / 2 - 0.18, 1.12, -0.14); g.add(shade);
        const lpl = new THREE.PointLight(0xffd27a, 0.0, 5.2);
        lpl.position.set(w / 2 - 0.18, 1.25, -0.1); g.add(lpl);
        nightDeskLights.push(lpl);
      }
      if (o.chair !== false) addErgonomicChair(0, 0.68, 0, o.chairMat || M.meshBlack, g);
      scene.add(g);
    }

    function addIndoorPlant(x, z, s) {
      s = s || 1;
      const g = new THREE.Group(); g.position.set(x, 0.14, z); g.scale.setScalar(s);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.52, 12), M.ceramic);
      pot.position.y = 0.26; pot.castShadow = true; g.add(pot);
      box(0.07, 0.6, 0.07, 0, 0.68, 0, M.walnut, g);
      const f1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), M.plantGreen); f1.position.set(0, 1.15, 0); f1.castShadow = true; g.add(f1);
      const f2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 })); f2.position.set(0.22, 0.96, 0.14); g.add(f2);
      scene.add(g);
    }

    // ===== ROOM 1: VĂN PHÒNG CHỦ TỊCH (Executive Corner Suite) =====
    box(5.0, 0.025, 3.8, -10.2, 0.15, -4.7, new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.95 }), scene, false, true);
    // Floor-to-ceiling walnut bookcase along north wall with colorful binders
    box(5.4, 2.2, 0.45, -10.0, 1.24, -7.8, M.walnut);
    const bCols = [0x1e3a8a, 0x0f766e, 0xb45309, 0x991b1b, 0x334155, 0x4338ca];
    [0.6, 1.15, 1.7].forEach(function (by) {
      for (let bx = -12.3; bx <= -7.7; bx += 0.34) {
        box(0.22, 0.36, 0.3, bx, by, -7.68, new THREE.MeshStandardMaterial({ color: bCols[Math.abs(Math.round(bx * 7 + by * 3)) % bCols.length] }), scene, false, false);
      }
    });
    // Framed award trophy + wall art on west wall
    const trophy = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.44, 12), M.brass);
    trophy.position.set(-12.3, 2.1, -7.65); scene.add(trophy);
    box(0.08, 1.35, 2.2, -13.94, 1.68, -4.8, M.frame, scene, false, false);
    box(0.04, 1.15, 1.98, -13.89, 1.68, -4.8, new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 }), scene, false, false);
    // L-shaped Executive Desk + 2 visitor chairs
    addWorkstation(-10.2, -5.2, 0, { w: 2.9, d: 1.15, top: M.walnut, dual: true, scrMat: M.scrAmber, lamp: true, chairMat: M.leather });
    addErgonomicChair(-10.9, -3.7, Math.PI, M.leatherCream);
    addErgonomicChair(-9.5, -3.7, Math.PI, M.leatherCream);
    // Executive Leather Sofa + glass coffee table
    box(2.5, 0.44, 0.92, -12.2, 0.38, -2.5, M.leatherCream);
    box(2.5, 0.46, 0.22, -12.2, 0.72, -2.14, M.leatherCream);
    box(1.2, 0.34, 0.62, -12.2, 0.32, -3.55, M.glass);
    addIndoorPlant(-13.2, -7.2, 1.15);

    // ===== ROOM 2: PHÒNG HỌP HỘI ĐỒNG (Executive Glass Boardroom) =====
    // Acoustic wood-slat accent wall + animated 4K LED Boardroom Chart Display
    for (let sx = -4.2; sx <= 10.6; sx += 0.38) {
      box(0.16, 2.55, 0.08, sx, 1.42, -8.04, M.oak, scene, false, false);
    }
    const scrCanvas = document.createElement('canvas'); scrCanvas.width = 512; scrCanvas.height = 176;
    const scrCtx = scrCanvas.getContext('2d'); const scrTex = new THREE.CanvasTexture(scrCanvas);
    box(7.8, 2.25, 0.14, 3.2, 1.65, -7.94, M.monFrame);
    const ledScreen = new THREE.Mesh(new THREE.BoxGeometry(7.4, 1.98, 0.05), new THREE.MeshBasicMaterial({ map: scrTex }));
    ledScreen.position.set(3.2, 1.65, -7.84); scene.add(ledScreen);

    function refreshBoardroomScreen(t) {
      scrCtx.fillStyle = '#0f172a'; scrCtx.fillRect(0, 0, 512, 176);
      scrCtx.fillStyle = '#38bdf8'; scrCtx.font = 'bold 19px sans-serif';
      scrCtx.fillText(nightMode ? 'CEODORA • CA ĐÊM (5/19 TRỰC)' : 'PHÒNG HỌP HỘI ĐỒNG • VNINDEX', 24, 34);
      const cols = ['#6366f1', '#10b981', '#0ea5e9', '#f59e0b', '#e11d48'];
      for (let i = 0; i < 12; i++) {
        const h = 34 + Math.sin(t * 2 + i * 0.7) * 26 + 38;
        scrCtx.fillStyle = cols[i % cols.length]; scrCtx.fillRect(28 + i * 38, 154 - h, 24, h);
      }
      scrTex.needsUpdate = true;
    }

    // Large Walnut Stadium Boardroom Table + central cable trough + spider mic + water bottles
    const tableMain = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.1, 32), M.walnut);
    tableMain.scale.set(1.08, 1, 0.36); tableMain.position.set(3.2, 0.9, -4.6); tableMain.castShadow = true; tableMain.receiveShadow = true; scene.add(tableMain);
    box(3.8, 0.03, 0.28, 3.2, 0.96, -4.6, M.frame, scene, false, false);
    box(0.45, 0.06, 0.45, 3.2, 0.99, -4.6, M.silver, scene, false, false);
    box(0.7, 0.74, 0.55, 0.6, 0.5, -4.6, M.frame); box(0.7, 0.74, 0.55, 5.8, 0.5, -4.6, M.frame);
    // Water bottles & pads around conference table
    getMeetingSeats3D(11).forEach(function (s, idx) {
      addErgonomicChair(s.x, s.z, Math.atan2(-4.6 - s.z, 3.2 - s.x) - Math.PI / 2, M.meshBlack);
      const bx = 3.2 + (s.x - 3.2) * 0.72, bz = -4.6 + (s.z + 4.6) * 0.62;
      if (idx % 2 === 0) {
        const btl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 6), M.glass);
        btl.position.set(bx, 1.05, bz); scene.add(btl);
      }
    });
    // Sideboard credenza along east end
    box(0.65, 0.85, 3.4, 11.4, 0.56, -4.6, M.walnut);
    addIndoorPlant(-4.8, -7.2, 1.05); addIndoorPlant(11.1, -7.2, 1.05);

    // ===== ROOM 3: PHÒNG THƯ KÝ (Thảo My) =====
    addWorkstation(-11.9, 3.1, 0, { w: 2.2, d: 0.9, dual: true, scrMat: M.scrAmber, lamp: true, chairMat: M.oak });
    addWorkstation(-9.4, 4.7, 0, { w: 1.7, d: 0.85, chairMat: M.meshBlack });
    // Multifunction Commercial Printer / Copier Station
    box(1.1, 0.95, 0.85, -13.0, 0.62, 6.9, M.wall);
    box(0.95, 0.35, 0.7, -13.0, 1.25, 6.9, M.frame);
    // Full-height filing cabinets
    box(3.4, 1.65, 0.65, -9.8, 0.96, 7.6, M.laminate);
    box(3.3, 0.05, 0.05, -9.8, 1.4, 7.26, M.silver, scene, false, false);
    box(3.3, 0.05, 0.05, -9.8, 0.9, 7.26, M.silver, scene, false, false);
    addIndoorPlant(-13.3, 2.2, 0.85);

    // ===== ROOM 4: DỮ LIỆU & TIN GOOGLE (SOC / Server Room) =====
    // 3 Detailed 42U Black Server Rack Towers with glowing horizontal LED blades
    [-6.0, -4.2, -2.4].forEach(function (rx, idx) {
      box(1.18, 2.25, 0.92, rx, 1.26, 7.35, M.monFrame);
      [0.8, 1.15, 1.5, 1.85, 2.15].forEach(function (ly, li) {
        box(0.92, 0.12, 0.04, rx, ly, 6.87, (idx + li) % 3 === 0 ? M.scrGreen : (li % 2 === 0 ? M.scrBlue : M.scrAmber), scene, false, false);
      });
    });
    addWorkstation(-5.8, 3.1, 0, { w: 2.0, d: 0.88, triple: true, scrMat: M.scrBlue, lamp: true });
    addWorkstation(-2.6, 3.1, 0, { w: 2.0, d: 0.88, triple: true, scrMat: M.scrGreen });
    // Dedicated desk for Agent 16 (Dữ liệu Thay thế)
    addWorkstation(-4.2, 4.9, 0, { w: 1.8, d: 0.82, dual: true, scrMat: M.scrBlue });

    // ===== ROOM 5: PHÂN TÍCH & RỦI RO (3x3 Research Pod + HARD VETO Plaque) =====
    [0.9, 3.45, 6.0].forEach(function (rx) {
      [2.65, 4.45, 6.15].forEach(function (rz, row) {
        addWorkstation(rx, rz, 0, { w: 1.72, d: 0.78, dual: row === 0, scrMat: (rx === 6.0 && row === 0) ? M.scrRed : M.scrBlue, pedestal: false, chairMat: M.meshBlack });
      });
    });
    // Low acoustic fabric divider strips between research rows
    box(7.0, 0.42, 0.06, 3.45, 1.04, 2.22, M.acoustic, scene, false, false);
    box(7.0, 0.42, 0.06, 3.45, 1.04, 4.02, M.acoustic, scene, false, false);
    // Bold red HARD VETO indicator above Hoàng Nam (04)'s desk
    box(1.3, 0.28, 0.08, 6.0, 1.75, 2.18, new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.55 }), scene, false, false);
    // Office Water Cooler
    box(0.45, 1.0, 0.45, 7.1, 0.64, 7.5, M.ceramic);
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 12), M.glass);
    jug.position.set(7.1, 1.35, 7.5); scene.add(jug);

    // ===== ROOM 6: VỐN, KẾ TOÁN & PHÁP CHẾ =====
    addWorkstation(9.3, 3.1, 0, { w: 1.75, d: 0.84, dual: true, scrMat: M.scrGreen });
    addWorkstation(12.2, 3.1, 0, { w: 1.75, d: 0.84, dual: true, scrMat: M.scrAmber });
    addWorkstation(9.3, 5.3, 0, { w: 1.75, d: 0.84, scrMat: M.scrBlue });
    addWorkstation(12.2, 5.3, 0, { w: 1.75, d: 0.84, scrMat: M.scrGreen });
    box(4.8, 1.5, 0.5, 10.8, 0.9, 7.7, M.oak);
    addIndoorPlant(13.3, 2.1, 0.82);

    // ===== LOBBY PANTRY / ESPRESSO BAR (Built into corridor niche) =====
    box(2.1, 0.9, 0.72, 11.4, 0.58, -0.78, M.walnut);
    box(2.15, 0.06, 0.78, 11.4, 1.05, -0.78, M.ceramic);
    box(0.55, 0.52, 0.46, 10.9, 1.34, -0.78, M.frame); // espresso machine
    box(0.75, 1.55, 0.68, 12.95, 0.9, -0.82, M.silver); // mini office fridge

    // ===== Helper: Realistic Office Clock Texture (on Meeting Room wall) =====
    const clkCanvas = document.createElement('canvas'); clkCanvas.width = 128; clkCanvas.height = 128;
    const clkCtx = clkCanvas.getContext('2d'); const clkTex = new THREE.CanvasTexture(clkCanvas);
    const wallClock = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), M.frame);
    wallClock.rotation.x = Math.PI / 2; wallClock.position.set(-4.1, 2.15, -8.04); scene.add(wallClock);
    const wallClockFace = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), new THREE.MeshBasicMaterial({ map: clkTex }));
    wallClockFace.position.set(-4.1, 2.15, -7.99); scene.add(wallClockFace);

    function refreshWallClock() {
      const now = new Date();
      const s = now.getSeconds(), m = now.getMinutes(), h = now.getHours() % 12;
      clkCtx.fillStyle = '#ffffff'; clkCtx.beginPath(); clkCtx.arc(64, 64, 62, 0, Math.PI * 2); clkCtx.fill();
      clkCtx.strokeStyle = '#cbd5e1'; clkCtx.lineWidth = 3; clkCtx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        clkCtx.strokeStyle = i % 3 === 0 ? '#0f172a' : '#64748b';
        clkCtx.lineWidth = i % 3 === 0 ? 4 : 2;
        clkCtx.beginPath(); clkCtx.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); clkCtx.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); clkCtx.stroke();
      }
      const ha = ((h + m / 60) / 12) * Math.PI * 2 - Math.PI / 2;
      const ma = ((m + s / 60) / 60) * Math.PI * 2 - Math.PI / 2;
      const sa = (s / 60) * Math.PI * 2 - Math.PI / 2;
      clkCtx.strokeStyle = '#0f172a'; clkCtx.lineWidth = 5; clkCtx.beginPath(); clkCtx.moveTo(64, 64); clkCtx.lineTo(64 + Math.cos(ha) * 28, 64 + Math.sin(ha) * 28); clkCtx.stroke();
      clkCtx.strokeStyle = '#1e293b'; clkCtx.lineWidth = 3.5; clkCtx.beginPath(); clkCtx.moveTo(64, 64); clkCtx.lineTo(64 + Math.cos(ma) * 42, 64 + Math.sin(ma) * 42); clkCtx.stroke();
      clkCtx.strokeStyle = '#e11d48'; clkCtx.lineWidth = 2; clkCtx.beginPath(); clkCtx.moveTo(64, 64); clkCtx.lineTo(64 + Math.cos(sa) * 48, 64 + Math.sin(sa) * 48); clkCtx.stroke();
      clkCtx.fillStyle = '#0f172a'; clkCtx.beginPath(); clkCtx.arc(64, 64, 4, 0, Math.PI * 2); clkCtx.fill();
      clkTex.needsUpdate = true;
    }

    // ===== Indoor Luxury Aquarium Tank (near Lobby/Chairman) =====
    const aqGroup = new THREE.Group(); aqGroup.position.set(-7.1, 0.14, 0.0);
    // Actually place neatly in corridor niche opposite Meeting door (z: -0.92)
    aqGroup.position.set(-7.2, 0.14, -0.82);
    box(2.1, 0.78, 0.62, 0, 0.39, 0, M.walnut, aqGroup);
    const aqWater = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, 0.76, 0.5),
      new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.38, transparent: true, opacity: 0.62, roughness: 0.08 })
    );
    aqWater.position.set(0, 1.16, 0); aqGroup.add(aqWater);
    box(2.04, 0.06, 0.56, 0, 1.56, 0, M.frame, aqGroup, false, false);
    // Green aquarium plants
    [-0.65, -0.25, 0.35, 0.7].forEach(function (px) {
      const st = box(0.08, 0.32, 0.08, px, 0.94, -0.1, new THREE.MeshStandardMaterial({ color: 0x16a34a }), aqGroup, false, false);
      st.rotation.z = (px > 0 ? -0.15 : 0.15);
    });
    const aqFish = [];
    [0xf97316, 0xfef08a, 0xf43f5e, 0x38bdf8].forEach(function (fc, idx) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), new THREE.MeshStandardMaterial({ color: fc, emissive: fc, emissiveIntensity: 0.25 }));
      f.rotation.z = Math.PI / 2; aqGroup.add(f);
      aqFish.push({ mesh: f, phase: idx * 1.6, y: 1.0 + (idx % 3) * 0.14, speed: 0.8 + idx * 0.18 });
    });
    scene.add(aqGroup);

    // ===== 3 Cute Indoor Office Pets (Corgi "Bơ", Ginger Cat "Cam", Calico Cat "Miu") =====
    function buildDogMesh() {
      const g = new THREE.Group();
      const fur = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.82 });
      const white = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 });
      const nose = new THREE.MeshStandardMaterial({ color: 0x0f172a });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.56, 12), fur); body.rotation.x = Math.PI / 2; body.position.set(0, 0.3, 0); body.castShadow = true; g.add(body);
      const chest = new THREE.Mesh(new THREE.SphereGeometry(0.175, 10, 10), white); chest.position.set(0, 0.29, 0.24); g.add(chest);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), fur); head.position.set(0, 0.48, 0.36); head.castShadow = true; g.add(head);
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), white); snout.position.set(0, 0.44, 0.5); g.add(snout);
      const noseDot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), nose); noseDot.position.set(0, 0.46, 0.56); g.add(noseDot);
      [-0.1, 0.1].forEach(function (ex) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 6), fur); ear.position.set(ex, 0.66, 0.33); ear.rotation.z = ex < 0 ? 0.22 : -0.22; g.add(ear);
      });
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.22, 6), white); tail.position.set(0, 0.42, -0.34); tail.rotation.x = -0.5; g.add(tail);
      const legs = [[-0.11, 0.18], [0.11, 0.18], [-0.11, -0.18], [0.11, -0.18]].map(function (p) {
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.22, 8), white); l.position.set(p[0], 0.11, p[1]); l.castShadow = true; g.add(l); return l;
      });
      g.position.set(-10.8, 0.14, 0.2); scene.add(g);
      return { group: g, legs: legs, tail: tail, x: -10.8, z: 0.2, tx: -3.0, tz: 0.2, wait: 0, speed: 1.7 };
    }

    function buildCatMesh(colorHex, sx, sz) {
      const g = new THREE.Group();
      const fur = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.84 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.42, 10), fur); body.rotation.x = Math.PI / 2; body.position.set(0, 0.22, 0); body.castShadow = true; g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), fur); head.position.set(0, 0.36, 0.24); head.castShadow = true; g.add(head);
      [-0.075, 0.075].forEach(function (ex) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 5), fur); ear.position.set(ex, 0.5, 0.22); g.add(ear);
      });
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.34, 6), fur); tail.position.set(0, 0.34, -0.26); tail.rotation.x = -0.32; g.add(tail);
      const legs = [[-0.075, 0.13], [0.075, 0.13], [-0.075, -0.13], [0.075, -0.13]].map(function (p) {
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.16, 6), fur); l.position.set(p[0], 0.08, p[1]); g.add(l); return l;
      });
      g.position.set(sx, 0.14, sz); scene.add(g);
      return { group: g, legs: legs, tail: tail, x: sx, z: sz, tx: sx + 2, tz: sz, wait: 1.5, speed: 1.1 };
    }

    const dogBo = buildDogMesh();
    const catCam = buildCatMesh(0xf97316, -9.8, 2.2);
    const catMiu = buildCatMesh(0xe2e8f0, 4.8, 0.3);

    // ===== 19 REALISTIC, WELL-PROPORTIONED ARTICULATED 3D HUMANS =====
    const FEMALE_IDS = ['02', '07', '09', '10', '14', '15', '16', '17'];
    const agentsMeta = opts.getAgents ? opts.getAgents() : global.CEODORA_DATA.AGENTS_DEFAULT;
    const actors = [];
    const actorClickTargets = [];

    function buildHumanMesh(colorHex, hairHex, isFemale) {
      const g = new THREE.Group();
      const coat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.52 });
      const pants = new THREE.MeshStandardMaterial({ color: isFemale ? 0x334155 : 0x1e293b, roughness: 0.78 });
      const skin = new THREE.MeshStandardMaterial({ color: 0xfadcc0, roughness: 0.58 });
      const hair = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.72 });
      const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 });

      // Pivoted legs with knee-jointed lower shins + leather shoes (real seated posture!)
      function makeLeg(lx) {
        const hip = new THREE.Group(); hip.position.set(lx, 0.62, 0);
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.076, 0.3, 10), pants);
        thigh.position.y = -0.15; thigh.castShadow = true; hip.add(thigh);
        const knee = new THREE.Group(); knee.position.set(0, -0.3, 0);
        const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.064, 0.27, 10), pants);
        shin.position.y = -0.135; shin.castShadow = true; knee.add(shin);
        box(0.13, 0.08, 0.24, 0, -0.28, 0.05, shoeMat, knee, true, false);
        hip.add(knee);
        return { hip: hip, knee: knee };
      }
      const legLP = makeLeg(-0.115), legRP = makeLeg(0.115);
      const legL = legLP.hip, legR = legRP.hip;
      const shinL = legLP.knee, shinR = legRP.knee;
      g.add(legL); g.add(legR);

      // Hip / Belt
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.22, 0.1, 14), shoeMat);
      belt.scale.set(1.12, 1, 0.68); belt.position.y = 0.64; g.add(belt);

      // Tailored sculpted blazer torso
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 0.21 : 0.25, isFemale ? 0.175 : 0.2, 0.56, 14), coat);
      torso.scale.set(1.14, 1, 0.68); torso.position.y = 0.96; torso.castShadow = true; g.add(torso);

      // Crisp white shirt V-front + dark tie (male) or scarf accent (female)
      box(0.13, 0.28, 0.04, 0, 1.07, 0.145, M.ceramic, g, false, false);
      box(0.045, 0.22, 0.05, 0, 1.03, 0.155, isFemale ? M.scrAmber : M.frame, g, false, false);

      // Pivoted rounded arms with skin-toned hands!
      function makeArm(ax) {
        const piv = new THREE.Group(); piv.position.set(ax, 1.18, 0);
        const sh = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), coat); piv.add(sh);
        const slv = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.44, 10), coat);
        slv.position.y = -0.23; slv.castShadow = true; piv.add(slv);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skin);
        hand.position.y = -0.47; piv.add(hand);
        return piv;
      }
      const armL = makeArm(-0.29), armR = makeArm(0.29);
      g.add(armL); g.add(armR);

      // Neck + sculpted head + subtle eyes & nose!
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.08, 0.12, 10), skin);
      neck.position.y = 1.28; g.add(neck);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.205, 16, 16), skin);
      head.position.y = 1.49; head.castShadow = true; g.add(head);
      // Eyes facing +Z
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      [-0.065, 0.065].forEach(function (ex) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
        eye.position.set(ex, 1.5, 0.185); g.add(eye);
      });
      // Varied Hairstyles
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.218, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hair);
      hairCap.position.y = 1.515; g.add(hairCap);
      if (isFemale) {
        // Neat shoulder-length bob / ponytail bun at back
        const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.26, 12), hair);
        backHair.position.set(0, 1.42, -0.05); g.add(backHair);
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), hair);
        bun.position.set(0, 1.46, -0.22); g.add(bun);
      }

      // Carried items: Dossier folder & Coffee cup!
      const folder = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.06), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.32 }));
      folder.position.set(0.32, 0.88, 0.26); folder.visible = false; g.add(folder);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.1, 8), M.ceramic);
      cup.position.set(0.31, 0.88, 0.22); cup.visible = false; g.add(cup);

      return { group: g, legL: legL, legR: legR, shinL: shinL, shinR: shinR, armL: armL, armR: armR, folder: folder, cup: cup };
    }

    function applyPosture(actor, mode, t) {
      const r = actor.rig;
      if (mode === 'seated') {
        // Real seated posture cleanly centered on ergonomic chair cushion facing monitor!
        r.group.position.set(actor.x, 0.0, actor.z);
        r.legL.rotation.x = -1.48; r.legR.rotation.x = -1.48;
        r.shinL.rotation.x = 1.48; r.shinR.rotation.x = 1.48;
        const typeAnim = Math.sin(t * 7.5 + actor.stridePhase) * 0.06;
        r.armL.rotation.x = -1.02 + typeAnim;
        r.armR.rotation.x = r.folder.visible ? -0.82 : (-1.02 - typeAnim);
      } else if (mode === 'walk') {
        r.group.position.set(actor.x, 0.14, actor.z);
        const sw = Math.sin(t * 10.5 + actor.stridePhase) * 0.45;
        r.legL.rotation.x = sw; r.legR.rotation.x = -sw;
        r.shinL.rotation.x = sw > 0 ? 0.18 : 0.02;
        r.shinR.rotation.x = sw < 0 ? 0.18 : 0.02;
        r.armL.rotation.x = -sw * 0.55;
        r.armR.rotation.x = (r.folder.visible || r.cup.visible) ? -0.78 : sw * 0.55;
      } else {
        // Standing straight (chatting, coffee, water cooler, listening)
        r.group.position.set(actor.x, 0.14, actor.z);
        r.legL.rotation.x = 0; r.legR.rotation.x = 0;
        r.shinL.rotation.x = 0; r.shinR.rotation.x = 0;
        const gest = actor.chatting ? Math.sin(t * 4.5 + actor.stridePhase) * 0.25 - 0.35 : Math.sin(t * 2.2 + actor.stridePhase) * 0.05;
        r.armL.rotation.x = gest;
        r.armR.rotation.x = (r.folder.visible || r.cup.visible) ? -0.78 : -gest * 0.6;
      }
    }

    agentsMeta.forEach(function (a, idx) {
      const home = DESKS[a.id] || { x: 3, z: 5, room: 'research' };
      const hex = (global.CEODORA_DATA.AGENT_COLORS && global.CEODORA_DATA.AGENT_COLORS[a.id]) || '#4f46e5';
      const rig = buildHumanMesh(hexToInt(hex), HAIR_TONES[idx % HAIR_TONES.length], FEMALE_IDS.indexOf(a.id) >= 0);
      rig.group.position.set(home.x, 0.14, home.z);
      rig.group.traverse(function (o) { if (o.isMesh) o.userData = { type: 'agent', agentId: a.id }; });
      scene.add(rig.group);
      actorClickTargets.push(rig.group);

      const labelEl = document.createElement('div');
      labelEl.className = 'hq3d-badge';
      labelEl.style.borderColor = hex;
      labelEl.innerHTML = '<span class="hq3d-id">' + a.id + '</span><span class="hq3d-bub"></span>';
      labelEl.addEventListener('click', function (ev) { ev.stopPropagation(); if (opts.onAgentClick) opts.onAgentClick(actor); });
      labelLayer.appendChild(labelEl);

      const actor = {
        id: a.id, shortName: a.shortName || a.name.split(' (')[0], role: a.role || a.badge, color: hex,
        x: home.x, z: home.z, homeX: home.x, homeZ: home.z, homeFace: home.face || Math.PI,
        room: home.room, homeRoom: home.room,
        waypoints: [], rig: rig, labelEl: labelEl, bubbleEl: labelEl.querySelector('.hq3d-bub'),
        bubble: '', bubbleTimer: 0, offDuty: false, inMeeting: false,
        seated: true, onBreak: false, chatting: false, chatCooldown: 0, chatPauseTimer: 0,
        nextRoam: 4 + Math.random() * 6, stridePhase: Math.random() * Math.PI * 2, onArrive: null
      };
      rig.group.rotation.y = actor.homeFace;
      applyPosture(actor, 'seated', 0);
      actors.push(actor);
    });

    const roomLabels = ROOM_LAYOUT.map(function (r) {
      const el = document.createElement('div');
      el.className = 'hq3d-room-label';
      el.textContent = r.label;
      el.addEventListener('click', function (ev) { ev.stopPropagation(); if (opts.onRoomClick) opts.onRoomClick(r); });
      labelLayer.appendChild(el);
      return { room: r, el: el };
    });

    const exitLabel = document.createElement('div');
    exitLabel.className = 'hq3d-room-label exit';
    exitLabel.textContent = '🚪 Cửa ra vào';
    labelLayer.appendChild(exitLabel);

    function getActor(id) { return actors.find(function (a) { return a.id === id; }); }

    let doorOpenTarget = 0;
    let doorOpenCurr = 0;
    let doorCloseTimer = null;

    function pulseOpenDoors(durationMs) {
      doorOpenTarget = 1;
      if (doorCloseTimer) clearTimeout(doorCloseTimer);
      doorCloseTimer = setTimeout(function () { doorOpenTarget = 0; }, durationMs || 4200);
    }

    function sendActorTo(actor, tx, tz, targetRoom, o) {
      o = o || {};
      actor.waypoints = buildPath3D(actor.x, actor.z, actor.room, tx, tz, targetRoom);
      actor.targetRoom = targetRoom;
      actor.onArrive = o.onArrive || null;
      if (o.bubble) { actor.bubble = o.bubble; actor.bubbleTimer = o.bubbleTimer || 4.5; }
    }

    let nightMode = false, paused = false, speed = 1, elapsed = 0, rafId = null, lastTs = 0, labelsVisible = true, manualBreak = false;

    function setNightMode(isNight) {
      nightMode = !!isNight;
      scene.background.setHex(nightMode ? 0x0f1522 : 0xe6ebf2);
      hemiLight.intensity = nightMode ? 0.34 : 0.95;
      keyLight.intensity = nightMode ? 0.38 : 1.05;
      keyLight.color.setHex(nightMode ? 0x93c5fd : 0xfffcf5);
      fillLight.intensity = nightMode ? 0.16 : 0.38;
      M.lampBulb.emissiveIntensity = nightMode ? 2.2 : 0.25;
      nightDeskLights.forEach(function (l) { l.intensity = nightMode ? 1.45 : 0.0; });

      ROOM_LAYOUT.forEach(function (r) {
        const entry = roomFloorMeshes[r.id];
        const lit = !nightMode || r.id === 'chairman' || r.id === 'secretary' || r.id === 'data';
        if (entry) entry.mesh.material.color.setHex(nightMode ? entry.nightColor : entry.dayColor);
        if (roomLights[r.id]) roomLights[r.id].intensity = nightMode ? (lit ? 0.85 : 0.05) : 0.18;
      });

      pulseOpenDoors(5200);

      if (nightMode) {
        // 14 off-duty staff walk out through the double glass exit doors!
        actors.forEach(function (a) {
          if (NIGHT_CREW.indexOf(a.id) < 0 && !a.inMeeting) {
            a.offDuty = true;
            sendActorTo(a, EXIT_OUTSIDE.x, EXIT_OUTSIDE.z, 'exit', {
              bubble: 'Tan ca • Về nghỉ!', bubbleTimer: 4,
              onArrive: function (arr) { arr.rig.group.visible = false; arr.bubble = ''; }
            });
          } else {
            a.offDuty = false; a.rig.group.visible = true;
            a.bubble = 'Trực ca đêm (API Saver)'; a.bubbleTimer = 4.2;
          }
        });
        if (opts.onStatus) opts.onStatus('🌙 Ca đêm — 14 nhân viên đã mở cửa ra ngoài nghỉ, giữ 5/19 trực tuyến để tiết kiệm API!');
      } else {
        // All 14 staff walk back in through the glass doors to their desks!
        actors.forEach(function (a) {
          a.offDuty = false;
          if (!a.rig.group.visible) {
            a.x = EXIT_OUTSIDE.x; a.z = EXIT_OUTSIDE.z; a.room = 'exit';
            a.rig.group.position.set(a.x, 0.14, a.z);
            a.rig.group.visible = true;
          }
          if (!a.inMeeting && a.room !== a.homeRoom) {
            sendActorTo(a, a.homeX, a.homeZ, a.homeRoom, { bubble: 'Vào ca làm việc!', bubbleTimer: 3.2 });
          }
        });
        if (opts.onStatus) opts.onStatus('☀️ Ca ngày — Cửa mở đón đủ 19/19 nhân viên trở lại bàn làm việc.');
      }
    }

    function summonMeeting(mode, onReady) {
      const baseIds = global.CEODORA_DATA.MODE_AGENTS[mode || 'A'] || global.CEODORA_DATA.MODE_AGENTS.A;
      const ids = nightMode ? baseIds.filter(function (id) { return NIGHT_CREW.indexOf(id) >= 0; }) : baseIds;
      const seats = getMeetingSeats3D(ids.length);
      if (opts.onStatus) opts.onStatus('📣 Triệu tập ' + ids.length + ' nhân viên ' + (nightMode ? '(Ca đêm)' : '(Chế độ ' + (mode || 'A') + ')') + ' vào Phòng Họp...');
      actors.forEach(function (a) {
        const idx = ids.indexOf(a.id);
        if (idx >= 0) {
          if (!a.rig.group.visible) { a.x = EXIT_OUTSIDE.x; a.z = EXIT_OUTSIDE.z; a.room = 'exit'; a.rig.group.visible = true; pulseOpenDoors(3500); }
          a.offDuty = false; a.inMeeting = true;
          sendActorTo(a, seats[idx].x, seats[idx].z, 'meeting', { bubble: 'Vào phòng họp!', bubbleTimer: 2.5 });
        } else if (a.inMeeting) {
          a.inMeeting = false;
          sendActorTo(a, a.homeX, a.homeZ, a.homeRoom);
        }
      });
      setTimeout(function () { if (onReady) onReady(ids); }, 1800 / Math.max(0.5, speed));
    }

    function setMeetingThinking(active, text) {
      actors.forEach(function (a) { if (a.inMeeting) { a.bubble = active ? (text || 'Đang phân tích...') : ''; a.bubbleTimer = active ? 25 : 0; } });
    }

    function endMeeting() {
      actors.forEach(function (a) {
        if (a.inMeeting) {
          a.inMeeting = false;
          if (nightMode && NIGHT_CREW.indexOf(a.id) < 0) {
            a.offDuty = true; pulseOpenDoors(4500);
            sendActorTo(a, EXIT_OUTSIDE.x, EXIT_OUTSIDE.z, 'exit', { bubble: 'Tan ca!', bubbleTimer: 3, onArrive: function (arr) { arr.rig.group.visible = false; } });
          } else {
            sendActorTo(a, a.homeX, a.homeZ, a.homeRoom);
          }
        }
      });
    }

    function triggerNewsAlert(newsItem, onDelivered) {
      const tk = (newsItem && newsItem.ticker) || 'TIN MỚI';
      const ag09 = getActor('09'), ag07 = getActor('07');
      if (opts.onStatus) opts.onStatus('🌐 Phát hiện tin mới về ' + tk + ' — Phương Linh chuyển sang Phòng Thư Ký...');
      if (ag09) {
        ag09.rig.group.visible = true;
        sendActorTo(ag09, -11.2, 3.8, 'secretary', {
          bubble: 'Giao tin ' + tk + '!', bubbleTimer: 4,
          onArrive: function () {
            if (!ag07) { if (onDelivered) onDelivered(newsItem); return; }
            ag07.rig.folder.visible = true;
            if (opts.onStatus) opts.onStatus('📁 Thảo My đang mang hồ sơ ' + tk + ' lên Văn phòng Chủ tịch...');
            sendActorTo(ag09, ag09.homeX, ag09.homeZ, ag09.homeRoom);
            sendActorTo(ag07, -10.2, -3.5, 'chairman', {
              bubble: 'Báo cáo: ' + tk + '!', bubbleTimer: 6,
              onArrive: function () {
                if (opts.onStatus) opts.onStatus('🔔 Đã trình hồ sơ ' + tk + ' lên bàn Chủ tịch!');
                if (onDelivered) onDelivered(newsItem);
                setTimeout(function () { ag07.rig.folder.visible = false; if (!ag07.inMeeting) sendActorTo(ag07, ag07.homeX, ag07.homeZ, ag07.homeRoom); }, 4200);
              }
            });
          }
        });
      }
    }

    // ===== Orbit Controls & Click Raycasting =====
    const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
    renderer.domElement.addEventListener('pointerdown', function (e) { dragging = true; dragDist = 0; lastPx = e.clientX; lastPy = e.clientY; });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      const dx = e.clientX - lastPx, dy = e.clientY - lastPy;
      dragDist += Math.hypot(dx, dy); lastPx = e.clientX; lastPy = e.clientY;
      targetTheta -= dx * 0.0065;
      targetPhi = Math.max(0.32, Math.min(1.26, targetPhi - dy * 0.0055));
    });
    window.addEventListener('pointerup', function (e) {
      if (!dragging) return; dragging = false;
      if (dragDist < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hA = raycaster.intersectObjects(actorClickTargets, true);
        if (hA.length) { const ag = getActor(hA[0].object.userData.agentId); if (ag && opts.onAgentClick) return opts.onAgentClick(ag); }
        const hR = raycaster.intersectObjects(roomClickTargets, false);
        if (hR.length) { const rm = getRoom(hR[0].object.userData.roomId); if (rm && opts.onRoomClick) return opts.onRoomClick(rm); }
      }
    });
    renderer.domElement.addEventListener('wheel', function (e) { e.preventDefault(); targetRadius = Math.max(13, Math.min(48, targetRadius + e.deltaY * 0.024)); }, { passive: false });

    const tmpVec = new THREE.Vector3();
    function projectLabel(wx, wy, wz, el) {
      tmpVec.set(wx, wy, wz).project(camera);
      if (tmpVec.z > 1) { el.style.display = 'none'; return; }
      el.style.display = 'flex';
      el.style.left = ((tmpVec.x * 0.5 + 0.5) * container.clientWidth).toFixed(1) + 'px';
      el.style.top = ((-tmpVec.y * 0.5 + 0.5) * container.clientHeight).toFixed(1) + 'px';
    }

    let clockSecLast = -1;
    function step(dt) {
      elapsed += dt * speed;
      updateCamera();
      refreshBoardroomScreen(elapsed);
      const curSec = Math.floor(Date.now() / 1000);
      if (curSec !== clockSecLast) { clockSecLast = curSec; refreshWallClock(); }

      // Animate indoor aquarium fish swimming
      aqFish.forEach(function (f) {
        const t = elapsed * f.speed + f.phase;
        const x = Math.cos(t) * 0.72, z = Math.sin(t) * 0.14;
        f.mesh.position.set(x, f.y + Math.sin(t * 2) * 0.03, z);
        f.mesh.rotation.y = Math.atan2(-Math.sin(t) * 0.72, Math.cos(t) * 0.14) + Math.PI / 2;
      });

      // Animate indoor pets (staying strictly inside the office!)
      function movePet(pet, minX, maxX, minZ, maxZ) {
        const dx = pet.tx - pet.x, dz = pet.tz - pet.z, dist = Math.hypot(dx, dz);
        if (dist < 0.18) {
          pet.wait -= dt;
          if (pet.wait <= 0) {
            pet.wait = 2.8 + Math.random() * 5;
            pet.tx = minX + Math.random() * (maxX - minX);
            pet.tz = minZ + Math.random() * (maxZ - minZ);
          }
          pet.legs.forEach(function (l) { l.rotation.x = 0; });
        } else {
          pet.x += (dx / dist) * pet.speed * dt; pet.z += (dz / dist) * pet.speed * dt;
          pet.group.position.set(pet.x, 0.14, pet.z);
          pet.group.rotation.y = Math.atan2(dx, dz);
          pet.legs.forEach(function (l, i) { l.rotation.x = Math.sin(elapsed * 12 + (i % 2) * Math.PI) * 0.42; });
        }
        pet.tail.rotation.z = Math.sin(elapsed * (pet === dogBo ? 10 : 4)) * 0.35;
      }
      // Strict open corridor bounds for indoor pets (zero clipping through walls/desks/aquarium!)
      movePet(dogBo, -11.5, 9.6, -0.2, 0.72);
      movePet(catCam, -11.1, -10.3, 2.0, 6.2);
      movePet(catMiu, -2.5, 9.2, -0.2, 0.72);

      // Smooth swinging double glass doors
      doorOpenCurr += (doorOpenTarget - doorOpenCurr) * 0.12;
      doorPivotN.rotation.y = doorOpenCurr * 1.42;
      doorPivotS.rotation.y = -doorOpenCurr * 1.42;

      // Determine strict real-time corporate break window (or manual break toggle)
      const nowD = new Date();
      const nowMins = nowD.getHours() * 60 + nowD.getMinutes();
      const schedBreak = BREAK_WINDOWS.find(function (w) { return nowMins >= w.start && nowMins < w.end; });
      const isBreakNow = !nightMode && (manualBreak || !!schedBreak);

      const walkSpeed = 3.8 * speed;
      actors.forEach(function (a) {
        if (a.bubbleTimer > 0) { a.bubbleTimer -= dt; if (a.bubbleTimer <= 0) a.bubble = ''; }
        if (a.chatCooldown > 0) a.chatCooldown -= dt;
        if (a.chatPauseTimer > 0) {
          a.chatPauseTimer -= dt;
          a.chatting = true;
          applyPosture(a, 'stand', elapsed);
          if (a.chatPauseTimer <= 0) a.chatting = false;
          return;
        }

        if (a.waypoints.length > 0) {
          a.seated = false;
          const wp = a.waypoints[0], dx = wp.x - a.x, dz = wp.z - a.z, dist = Math.hypot(dx, dz);
          if (dist < walkSpeed * dt + 0.1) {
            a.x = wp.x; a.z = wp.z; a.waypoints.shift();
            if (a.waypoints.length === 0) {
              a.room = a.targetRoom || a.room;
              const cb = a.onArrive; a.onArrive = null;
              if (a.room === a.homeRoom && Math.hypot(a.x - a.homeX, a.z - a.homeZ) < 0.25 && !a.offDuty) {
                a.seated = true;
                a.rig.group.rotation.y = a.homeFace;
                applyPosture(a, 'seated', elapsed);
              }
              if (cb) cb(a);
            }
          } else {
            a.x += (dx / dist) * walkSpeed * dt; a.z += (dz / dist) * walkSpeed * dt;
            a.rig.group.rotation.y = Math.atan2(dx, dz);
            applyPosture(a, 'walk', elapsed);
          }
          return;
        }

        // Arrived / stationary state: either seated properly at desk OR standing during scheduled break!
        const atHomeDesk = !a.offDuty && !a.inMeeting && a.room === a.homeRoom && Math.hypot(a.x - a.homeX, a.z - a.homeZ) < 0.25;
        if (atHomeDesk) {
          a.seated = true;
          a.rig.group.rotation.y = a.homeFace;
          applyPosture(a, 'seated', elapsed);
        } else if (a.inMeeting) {
          a.seated = true;
          a.rig.group.rotation.y = Math.atan2(-4.6 - a.z, 3.2 - a.x);
          applyPosture(a, 'seated', elapsed);
        } else {
          a.seated = false;
          applyPosture(a, 'stand', elapsed);
        }

        // STRICT SCHEDULE: Only leave desk during scheduled Break Window (or manual Break button)!
        if (!a.offDuty && !a.inMeeting && !nightMode) {
          if (!isBreakNow && a.onBreak) {
            // Break ended -> everyone politely walks back to their chair!
            a.onBreak = false;
            sendActorTo(a, a.homeX, a.homeZ, a.homeRoom, { bubble: 'Quay lại làm việc', bubbleTimer: 2.8 });
          } else if (isBreakNow && atHomeDesk) {
            a.nextRoam -= dt * speed;
            if (a.nextRoam <= 0) {
              a.nextRoam = 5 + Math.random() * 12;
              // Limit max people on break strolling at once to 6 so corridor never crowds
              const activeBreakers = actors.filter(function (x) { return x.onBreak; }).length;
              if (activeBreakers < 6) {
                a.onBreak = true;
                const spotRoll = Math.random();
                if (spotRoll < 0.42) {
                  // Pantry Espresso coffee break along open corridor!
                  const px = 10.6 + (Math.random() - 0.5) * 1.1;
                  sendActorTo(a, px, 0.12, 'corridor', {
                    bubble: '☕ Pha cà phê giờ giải lao', bubbleTimer: 3.6,
                    onArrive: function (arr) { arr.rig.cup.visible = true; arr.rig.group.rotation.y = Math.PI; }
                  });
                } else if (spotRoll < 0.72) {
                  // Lobby corridor stroll & aquarium break
                  sendActorTo(a, -7.2 + (Math.random() - 0.5) * 2.2, 0.2, 'corridor', {
                    bubble: '🐠 Nghỉ giải lao ngắn', bubbleTimer: 3.6
                  });
                } else {
                  // Meet near center corridor (encourages coworker conversation!)
                  sendActorTo(a, -1.5 + Math.random() * 5.5, 0.18, 'corridor', {
                    bubble: 'Đi dạo giải lao chút', bubbleTimer: 3.2
                  });
                }
              }
            }
          } else if (isBreakNow && a.onBreak && !atHomeDesk && a.waypoints.length === 0) {
            a.nextRoam -= dt * speed;
            if (a.nextRoam <= 0) {
              a.onBreak = false; a.nextRoam = 8 + Math.random() * 10;
              sendActorTo(a, a.homeX, a.homeZ, a.homeRoom, {
                bubble: 'Về bàn tiếp tục việc', bubbleTimer: 2.6,
                onArrive: function (done) { setTimeout(function () { done.rig.cup.visible = false; }, 3500); }
              });
            }
          }
        }
      });

      // REAL PROXIMITY COWORKER CONVERSATIONS (two awake people meeting face-to-face!)
      if (!nightMode) {
        for (let i = 0; i < actors.length; i++) {
          const A = actors[i];
          if (!A.rig.group.visible || A.offDuty || A.seated || A.inMeeting || A.chatCooldown > 0 || A.chatPauseTimer > 0) continue;
          for (let j = i + 1; j < actors.length; j++) {
            const B = actors[j];
            if (!B.rig.group.visible || B.offDuty || B.seated || B.inMeeting || B.chatCooldown > 0 || B.chatPauseTimer > 0) continue;
            if (A.room === B.room && Math.hypot(A.x - B.x, A.z - B.z) < 1.85) {
              const pair = CHAT_PAIRS[Math.floor(Math.random() * CHAT_PAIRS.length)];
              A.waypoints = []; B.waypoints = [];
              A.rig.group.rotation.y = Math.atan2(B.x - A.x, B.z - A.z);
              B.rig.group.rotation.y = Math.atan2(A.x - B.x, A.z - B.z);
              A.bubble = pair[0]; A.bubbleTimer = 3.2;
              B.bubble = pair[1]; B.bubbleTimer = 3.2;
              A.chatPauseTimer = 3.2; B.chatPauseTimer = 3.2;
              A.chatCooldown = 20; B.chatCooldown = 20;
              break;
            }
          }
        }
      }
    }

    function updateProjectedLabels() {
      labelLayer.style.opacity = labelsVisible ? '1' : '0';
      roomLabels.forEach(function (rl) { projectLabel(rl.room.cx, 2.7, rl.room.cz - rl.room.d / 2 + 0.1, rl.el); });
      projectLabel(14.1, 2.95, 0, exitLabel);
      actors.forEach(function (a) {
        if (!a.rig.group.visible) { a.labelEl.style.display = 'none'; return; }
        projectLabel(a.x, 2.25, a.z, a.labelEl);
        if (a.bubble) { a.bubbleEl.textContent = a.bubble; a.bubbleEl.style.display = 'inline-block'; } else { a.bubbleEl.style.display = 'none'; }
      });
    }

    function loop(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
      if (!paused) step(dt);
      renderer.render(scene, camera);
      updateProjectedLabels();
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener('resize', function () {
      const nw = Math.max(320, container.clientWidth || 960), nh = Math.max(320, container.clientHeight || 520);
      camera.aspect = nw / nh; camera.updateProjectionMatrix(); renderer.setSize(nw, nh);
    });
    rafId = requestAnimationFrame(loop);

    return {
      is3D: true,
      setNightMode: setNightMode,
      toggleBreak: function () {
        manualBreak = !manualBreak;
        if (manualBreak) {
          actors.forEach(function (a) { a.nextRoam = 0.5 + Math.random() * 2.5; });
          if (opts.onStatus) opts.onStatus('☕ Giờ nghỉ giải lao — nhân viên đi theo lối hành lang pha cà phê & trò chuyện!');
        } else {
          actors.forEach(function (a) { if (a.onBreak) { a.onBreak = false; sendActorTo(a, a.homeX, a.homeZ, a.homeRoom, { bubble: 'Hết giờ giải lao!', bubbleTimer: 2.5 }); } });
          if (opts.onStatus) opts.onStatus('💼 Hết giờ giải lao — toàn bộ nhân viên quay lại ngồi làm việc.');
        }
        return manualBreak;
      },
      resetCamera: function () { targetTheta = -0.22; targetPhi = 0.84; targetRadius = 32; },
      toggleLabels: function () { labelsVisible = !labelsVisible; return labelsVisible; },
      summonMeeting: summonMeeting,
      setMeetingThinking: setMeetingThinking,
      endMeeting: endMeeting,
      triggerNewsAlert: triggerNewsAlert,
      setPaused: function (v) { paused = !!v; },
      setSpeed: function (v) { speed = Number(v) || 1; },
      clearSelection: function () {},
      destroy: function () { if (rafId) cancelAnimationFrame(rafId); renderer.dispose(); }
    };
  }

  global.CEODORA_OFFICE3D = { createOffice3D: createOffice3D, NIGHT_CREW: NIGHT_CREW };
})(window);
