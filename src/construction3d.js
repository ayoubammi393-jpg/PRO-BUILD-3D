import * as THREE from 'three';

let active = null;

export function updateSelectedConstructionObject(patch = {}) {
  if (active?.updateSelected) active.updateSelected(patch);
}
export function getConstructionSceneSnapshot() {
  return active?.getSnapshot ? active.getSnapshot() : [];
}
export function applyConstructionSceneSnapshot(snapshot = []) {
  if (active?.applySnapshot) active.applySnapshot(snapshot);
}

const finishes = {
  plaster: 0xd8d2c6,
  concrete: 0x888783,
  tile: 0xb9b1a2,
  wood: 0x8b5c35,
  ba13: 0xe4e0d5
};

function makeFinishTexture(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const palettes = {
    plaster: ['#d7d2c7', '#cfc9bd'], concrete: ['#85837f', '#777570'],
    tile: ['#c5beb1', '#b7afa2'], wood: ['#93643e', '#75492c'],
    ba13: ['#e6e2d8', '#d9d4ca']
  };
  const colors = palettes[kind] || palettes.plaster;
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, 512, 512);
  if (kind === 'tile') {
    const size = 128;
    for (let y = 0; y < 512; y += size) for (let x = 0; x < 512; x += size) {
      ctx.fillStyle = ((x + y) / size) % 2 ? '#c9c2b6' : '#bdb5a8';
      ctx.fillRect(x + 3, y + 3, size - 6, size - 6);
      ctx.strokeStyle = '#77736d';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
      ctx.strokeStyle = '#eee9df';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 7, y + 7, size - 14, size - 14);
    }
  } else if (kind === 'wood') {
    for (let y = 0; y < 512; y += 4) {
      ctx.strokeStyle = y % 28 < 4 ? '#5d3925' : (y % 16 < 4 ? '#b17b4c' : '#825333');
      ctx.lineWidth = y % 28 < 4 ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(0, y);
      ctx.bezierCurveTo(150, y - 4, 330, y + 5, 512, y - 2); ctx.stroke();
    }
    for (let x = 95; x < 512; x += 190) {
      ctx.strokeStyle = '#5e3d29'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, 170, 25, 8, 0, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (kind === 'ba13') {
    ctx.strokeStyle = '#b8b2a8'; ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 504, 504);
    ctx.strokeStyle = '#f5f1e9'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 512); ctx.stroke();
  }
  let seed = kind.length * 8191;
  for (let i = 0; i < 14000; i++) {
    seed = (seed * 16807) % 2147483647;
    const x = seed % 512;
    seed = (seed * 16807) % 2147483647;
    const y = seed % 512;
    ctx.fillStyle = i % 3 ? 'rgba(30,25,20,0.035)' : 'rgba(255,255,255,0.07)';
    ctx.fillRect(x, y, 1 + (i % 3), 1 + (i % 2));
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.repeat.set(2, 2);
  return texture;
}

export function initConstructionScene(host, config = {}) {
  if (!host) return;
  if (active?.dispose) active.dispose();
  host.innerHTML = '';
  const width = Math.max(1, Math.min(30, Number(config.width) || 5));
  const length = Math.max(1, Math.min(30, Number(config.length) || 4));
  const type = config.type || 'room';
  const shallowTypes = ['footing','column','beam','excavation'];
  const height = Math.max(shallowTypes.includes(type) ? 0.2 : 2, Math.min(8, Number(config.height) || 3));
  const finish = finishes[config.finish] ? config.finish : 'plaster';
  const cornerAngle = Math.max(45, Math.min(135, Number(config.angle) || 90));

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    host.innerHTML = '<div class="pb-3d-error">تعذر تشغيل الرسوم ثلاثية الأبعاد على هذا الجهاز أو المتصفح. جرّب تفعيل تسريع الرسوم.</div>';
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.setSize(host.clientWidth || 640, host.clientHeight || 380);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x17191d);
  scene.fog = new THREE.Fog(0x17191d, 18, 42);
  const camera = new THREE.PerspectiveCamera(42, (host.clientWidth || 640) / (host.clientHeight || 380), 0.1, 100);
  const target = new THREE.Vector3(0, height * 0.42, 0);
  let radius = Math.max(length, width) * 1.85 + 4;
  let theta = Math.PI / 4;
  let phi = Math.PI / 3.1;
  const updateCamera = () => {
    camera.position.set(
      target.x + radius * Math.sin(phi) * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * Math.sin(phi) * Math.cos(theta)
    );
    camera.lookAt(target);
  };
  updateCamera();

  scene.add(new THREE.HemisphereLight(0xe7efff, 0x55432d, 2.0));
  const sun = new THREE.DirectionalLight(0xffe2ad, 3.0);
  sun.position.set(-5, 10, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);
  const fill = new THREE.PointLight(0xd3e0ff, 35, 30);
  fill.position.set(3, height + 1, -2);
  scene.add(fill);

  const finishMap = makeFinishTexture(finish);
  const floorMat = new THREE.MeshStandardMaterial({ color: finish === 'tile' ? 0xffffff : 0xaaa397, map: finishMap, roughness: 0.78 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: finishMap, roughness: finish === 'tile' ? 0.35 : 0.88 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x34363b, roughness: 0.9 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xcaa34f, metalness: 0.62, roughness: 0.3 });
  const group = new THREE.Group();
  scene.add(group);

  const addBox = (w, h, d, x, y, z, material, cast = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const addGrid = (w, d, y) => {
    const grid = new THREE.GridHelper(Math.max(w, d) * 1.4, Math.max(10, Math.round(Math.max(w, d) * 2)), 0x92763d, 0x44464a);
    grid.position.y = y;
    group.add(grid);
  };

  if (type === 'room' || type === 'floor') {
    let outline = Array.isArray(config.outline) && config.outline.length >= 3
      ? config.outline.map(p => ({ x: Number(p.x), z: Number(p.z) })).filter(p => Number.isFinite(p.x) && Number.isFinite(p.z)).slice(0, 32)
      : null;
    if (outline && outline.length >= 3) {
      const minX = Math.min(...outline.map(p => p.x)), maxX = Math.max(...outline.map(p => p.x));
      const minZ = Math.min(...outline.map(p => p.z)), maxZ = Math.max(...outline.map(p => p.z));
      const centerX = (minX + maxX) / 2, centerZ = (minZ + maxZ) / 2;
      outline = outline.map(p => ({ x: p.x - centerX, z: p.z - centerZ }));
      const shape = new THREE.Shape();
      shape.moveTo(outline[0].x, outline[0].z);
      outline.slice(1).forEach(p => shape.lineTo(p.x, p.z));
      shape.closePath();
      const floorMesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.y = 0.005;
      floorMesh.receiveShadow = true;
      group.add(floorMesh);
      if (type === 'room') {
        const wallThickness = 0.14;
        outline.forEach((p, i) => {
          const next = outline[(i + 1) % outline.length];
          const dx = next.x - p.x, dz = next.z - p.z;
          const segmentLength = Math.hypot(dx, dz);
          if (segmentLength < 0.05) return;
          const angle = -Math.atan2(dz, dx);
          const midX = (p.x + next.x) / 2, midZ = (p.z + next.z) / 2;
          const segmentBox = (w, h, d, localX, y, material) => {
            const offsetX = localX * Math.cos(angle), offsetZ = -localX * Math.sin(angle);
            const part = addBox(w, h, d, midX + offsetX, y, midZ + offsetZ, material);
            part.rotation.y = angle;
            return part;
          };
          if (i === 0 && segmentLength > 1.8) {
            // Door opening with frame and a slightly recessed timber door leaf.
            const openingW = Math.min(1.0, segmentLength * 0.34), openingH = Math.min(2.1, height * 0.78);
            const sideW = (segmentLength - openingW) / 2;
            segmentBox(sideW, height, wallThickness, -segmentLength/2 + sideW/2, height/2, wallMat);
            segmentBox(sideW, height, wallThickness, segmentLength/2 - sideW/2, height/2, wallMat);
            segmentBox(openingW, height-openingH, wallThickness, 0, openingH+(height-openingH)/2, wallMat);
            const frameMat = new THREE.MeshStandardMaterial({color:0x68472b,roughness:0.48});
            segmentBox(0.055, openingH, 0.08, -openingW/2, openingH/2, frameMat);
            segmentBox(0.055, openingH, 0.08, openingW/2, openingH/2, frameMat);
            segmentBox(openingW, 0.055, 0.08, 0, openingH, frameMat);
            segmentBox(openingW-0.09, openingH-0.08, 0.035, 0, openingH/2, new THREE.MeshStandardMaterial({color:0x765033,roughness:0.58}));
          } else if (i === 1 && segmentLength > 1.6 && height > 1.8) {
            // Window opening, sill, lintel and blue-tinted glazing.
            const openingW = Math.min(1.35, segmentLength * 0.38), openingH = Math.min(1.0, height * 0.34);
            const sillY = Math.min(1.0, height * 0.3), openingTop = sillY + openingH;
            const sideW = (segmentLength - openingW) / 2;
            segmentBox(sideW, height, wallThickness, -segmentLength/2 + sideW/2, height/2, wallMat);
            segmentBox(sideW, height, wallThickness, segmentLength/2 - sideW/2, height/2, wallMat);
            segmentBox(openingW, sillY, wallThickness, 0, sillY/2, wallMat);
            segmentBox(openingW, Math.max(0.05,height-openingTop), wallThickness, 0, openingTop+(height-openingTop)/2, wallMat);
            const frameMat = new THREE.MeshStandardMaterial({color:0xd2c6aa,metalness:0.35,roughness:0.3});
            segmentBox(0.045, openingH, 0.08, -openingW/2, sillY+openingH/2, frameMat);
            segmentBox(0.045, openingH, 0.08, openingW/2, sillY+openingH/2, frameMat);
            segmentBox(openingW, 0.045, 0.08, 0, sillY, frameMat);
            segmentBox(openingW, 0.045, 0.08, 0, openingTop, frameMat);
            segmentBox(openingW-0.1, openingH-0.1, 0.025, 0, sillY+openingH/2, new THREE.MeshPhysicalMaterial({color:0x83b7c9,transparent:true,opacity:0.42,roughness:0.12,metalness:0.1}));
          } else {
            segmentBox(segmentLength, height, wallThickness, 0, height/2, wallMat);
          }
          segmentBox(segmentLength, 0.09, wallThickness + 0.015, 0, 0.045, darkMat);
        });
        // Perimeter ceiling rails and cross members follow the user-defined footprint.
        outline.forEach((p, i) => {
          const next = outline[(i + 1) % outline.length];
          const dx = next.x - p.x, dz = next.z - p.z;
          const segmentLength = Math.hypot(dx, dz);
          const rail = addBox(segmentLength, 0.045, 0.045,
            (p.x + next.x) / 2, height - 0.13, (p.z + next.z) / 2, goldMat, false);
          rail.rotation.y = -Math.atan2(dz, dx);
        });
        const ceilingShape = new THREE.Shape();
        ceilingShape.moveTo(outline[0].x, outline[0].z);
        outline.slice(1).forEach(p => ceilingShape.lineTo(p.x, p.z));
        ceilingShape.closePath();
        const ceiling = new THREE.Mesh(new THREE.ShapeGeometry(ceilingShape), new THREE.MeshStandardMaterial({ color: 0xe8e4db, roughness: 0.9, side: THREE.DoubleSide }));
        ceiling.rotation.x = -Math.PI / 2;
        ceiling.position.y = height - 0.2;
        ceiling.userData.ceilingPart = true;
        group.add(ceiling);
      }
    } else {
      addBox(length, 0.12, width, 0, -0.06, 0, floorMat);
    }
    if (type === 'room' && !(outline && outline.length >= 3)) {
      const t = 0.13;
      addBox(length, height, t, 0, height / 2, -width / 2, wallMat);
      const angledSideWall = addBox(t, height, width, -length / 2, height / 2, 0, wallMat);
      angledSideWall.rotation.y = (cornerAngle - 90) * Math.PI / 180;
      addBox(t, height, width, length / 2, height / 2, 0, wallMat);
      addBox(length, height, t, 0, height / 2, width / 2, wallMat);
      // Ceiling grid and suspended panels are real, individually modelled geometry.
      const panelCount = Math.max(2, Math.round(length / 0.6));
      const panelWidth = length / panelCount;
      for (let i = 0; i <= panelCount; i++) {
        const x = -length / 2 + i * panelWidth;
        addBox(0.035, 0.045, width, x, height - 0.12, 0, goldMat, false);
      }
      const crossCount = Math.max(2, Math.round(width / 0.6));
      for (let i = 0; i <= crossCount; i++) {
        const z = -width / 2 + i * width / crossCount;
        addBox(length, 0.035, 0.035, 0, height - 0.12, z, goldMat, false);
      }
      addBox(length, 0.09, width, 0, height - 0.2, 0, new THREE.MeshStandardMaterial({ color: 0xe8e4db, roughness: 0.9 }), false);
    }
    if ((finish === 'tile' || type === 'floor') && !(outline && outline.length >= 3)) {
      const tile = Math.min(0.6, Math.max(0.3, Math.min(length, width) / 8));
      for (let x = -length / 2 + tile; x < length / 2; x += tile) {
        addBox(0.012, 0.012, width, x, 0.012, 0, goldMat, false);
      }
      for (let z = -width / 2 + tile; z < width / 2; z += tile) {
        addBox(length, 0.012, 0.012, 0, 0.012, z, goldMat, false);
      }
    }
  } else if (type === 'ceiling') {
    addBox(length, 0.16, width, 0, 0, 0, darkMat);
    const nx = Math.max(2, Math.round(length / 0.6));
    const nz = Math.max(2, Math.round(width / 0.6));
    for (let i = 0; i <= nx; i++) addBox(0.035, 0.06, width, -length/2 + i*length/nx, 0.12, 0, goldMat, false);
    for (let i = 0; i <= nz; i++) addBox(length, 0.06, 0.035, 0, 0.12, -width/2 + i*width/nz, goldMat, false);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(length/nx - 0.045, 0.035, width/nz - 0.045), wallMat);
      panel.position.set(-length/2 + (i+0.5)*length/nx, 0.17, -width/2 + (j+0.5)*width/nz);
      panel.receiveShadow = true;
      group.add(panel);
    }
  } else if (type === 'masonry') {
    const wallHeight = height;
    addBox(length, 0.12, 0.24, 0, 0.06, 0, darkMat);
    const brickH = 0.22, brickL = 0.48, joint = 0.012;
    const rows = Math.max(1, Math.floor(wallHeight / brickH));
    for (let row = 0; row < rows; row++) {
      const offset = row % 2 ? brickL / 2 : 0;
      for (let x = -length / 2 - brickL; x < length / 2; x += brickL + joint) {
        const center = x + offset + brickL / 2;
        if (center < -length/2 || center > length/2) continue;
        addBox(Math.min(brickL, length), brickH - joint, 0.22, center, 0.12 + row * brickH, 0, row % 2 ? wallMat : floorMat);
      }
    }
    for (let y = 0; y <= rows; y++) addBox(length, 0.018, 0.27, 0, 0.12 + y * brickH, 0, goldMat, false);
  } else if (type === 'rebar') {
    const radiusBar = Math.max(0.018, Math.min(0.045, width / 140));
    const barMat = new THREE.MeshStandardMaterial({ color: 0x747b83, metalness: 0.82, roughness: 0.28 });
    const makeRod = (a, b, r = radiusBar) => {
      const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
      const delta = new THREE.Vector3().subVectors(end, start);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, delta.length(), 10), barMat);
      mesh.position.copy(start).add(end).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), delta.normalize());
      mesh.castShadow = true; group.add(mesh);
    };
    const spacing = Math.max(0.18, Math.min(0.35, Math.min(length,width)/12));
    for (let x=-length/2+0.12; x<=length/2-0.12; x+=spacing) {
      makeRod([x,0.18,-width/2+0.12],[x,0.18,width/2-0.12]);
      makeRod([x,0.27,-width/2+0.12],[x,0.27,width/2-0.12]);
    }
    for (let z=-width/2+0.12; z<=width/2-0.12; z+=spacing) {
      makeRod([-length/2+0.12,0.18,z],[length/2-0.12,0.18,z]);
      makeRod([-length/2+0.12,0.27,z],[length/2-0.12,0.27,z]);
    }
    addBox(length,0.08,width,0,0.02,0,darkMat,false);
  } else if (type === 'electrical' || type === 'plumbing') {
    addBox(length,height,0.16,0,height/2,0,wallMat);
    const pipeMat = new THREE.MeshStandardMaterial({color:type==='electrical'?0xd6a943:0x3b9db5,metalness:0.28,roughness:0.38});
    const points = [
      new THREE.Vector3(-length/2+0.25,0.35,0.105),
      new THREE.Vector3(-length/2+0.25,height*0.72,0.105),
      new THREE.Vector3(0,height*0.72,0.105),
      new THREE.Vector3(0,height*0.42,0.105),
      new THREE.Vector3(length/2-0.25,height*0.42,0.105),
      new THREE.Vector3(length/2-0.25,height*0.82,0.105)
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve,72,type==='electrical'?0.025:0.045,10,false),pipeMat);
    tube.castShadow = true; group.add(tube);
    points.forEach((p,i)=>{ if(i===0||i===2||i===4||i===5) addBox(0.14,0.14,0.09,p.x,p.y,0.16,goldMat); });
    if(type==='electrical') {
      for(let i=0;i<3;i++) addBox(0.08,0.12,0.06,-length/2+0.5+i*0.18,0.55,0.16,darkMat);
    }
  } else if (type === 'paint' || type === 'plaster' || type === 'insulation' || type === 'openings' || type === 'facade' || type === 'hvac') {
    const baseWall = new THREE.MeshStandardMaterial({color: type === 'paint' ? 0xd7c7a9 : 0x85817a, roughness: 0.86});
    const finishWall = new THREE.MeshStandardMaterial({color: type === 'paint' ? 0xd7b66b : 0xe1ddd4, roughness: 0.62});
    if (type === 'paint') {
      addBox(length, height, 0.22, 0, height/2, 0, baseWall);
      addBox(length*0.985, height*0.985, 0.035, 0, height/2, 0.13, finishWall, false);
      for (let x=-length/2+0.2; x<length/2; x+=Math.max(0.5,length/8)) addBox(0.012,height*0.96,0.012,x,height/2,0.155,goldMat,false);
      addBox(0.12,0.72,0.08,length*0.28,height*0.42,0.22,goldMat,false);
    } else if (type === 'plaster') {
      addBox(length,height,0.28,0,height/2,0,baseWall);
      addBox(length*0.985,height*0.985,0.045,0,height/2,0.17,finishWall,false);
      for(let y=0.2;y<height;y+=0.45) addBox(length*0.98,0.012,0.055,0,y,0.19,goldMat,false);
    } else if (type === 'insulation') {
      addBox(length,height,0.18,0,height/2,-0.08,baseWall);
      addBox(length*0.96,height*0.92,0.12,0,height/2,0.08,new THREE.MeshStandardMaterial({color:0xd5b85e,roughness:0.95}));
      for(let x=-length/2+0.18;x<length/2;x+=0.42) addBox(0.035,height*0.96,0.2,x,height/2,0.17,goldMat,false);
      addBox(length*0.98,height*0.98,0.035,0,height/2,0.23,finishWall,false);
    } else if (type === 'openings') {
      const openingW=Math.min(1.35,length*0.36), openingH=Math.min(1.2,height*0.4), sill=Math.min(0.95,height*0.28);
      addBox((length-openingW)/2,height,0.2,-(length+openingW)/4,height/2,0,baseWall);
      addBox((length-openingW)/2,height,0.2,(length+openingW)/4,height/2,0,baseWall);
      addBox(openingW,sill,0.2,0,sill/2,0,baseWall);
      addBox(openingW,Math.max(0.08,height-sill-openingH),0.2,0,sill+openingH+(height-sill-openingH)/2,0,baseWall);
      const glass=new THREE.MeshPhysicalMaterial({color:0x79b9d0,transparent:true,opacity:0.48,roughness:0.12});
      addBox(openingW-0.08,openingH-0.08,0.035,0,sill+openingH/2,0.11,glass,false);
      addBox(0.045,openingH,0.08,-openingW/2,sill+openingH/2,0.15,goldMat,false);
      addBox(0.045,openingH,0.08,openingW/2,sill+openingH/2,0.15,goldMat,false);
      addBox(openingW,0.045,0.08,0,sill+openingH,0.15,goldMat,false);
    } else if (type === 'facade') {
      addBox(length,height,0.22,0,height/2,0,baseWall);
      const count=Math.max(3,Math.round(length/0.65));
      for(let i=0;i<count;i++) addBox(length/count-0.035,height*0.94,0.06,-length/2+(i+0.5)*length/count,height/2,0.15,i%2?finishWall:goldMat,false);
      addBox(length,0.12,0.32,0,height+0.05,0.02,darkMat,false);
      addBox(length,0.12,0.32,0,0.06,0.02,darkMat,false);
    } else {
      addBox(length,height,width,0,height/2,0,baseWall);
      const ductMat=new THREE.MeshStandardMaterial({color:0xaeb7bf,metalness:0.55,roughness:0.38});
      addBox(length*0.72,0.24,0.28,0,height-0.24,-width*0.25,ductMat);
      addBox(0.28,0.28,width*0.5,length*0.36,height-0.24,0,ductMat);
      addBox(0.9,0.36,0.24,0.15,height*0.68,width*0.25,darkMat);
      for(let i=0;i<5;i++) addBox(0.7,0.018,0.035,0.15,height*0.68-0.1+i*0.05,width*0.25+0.14,goldMat,false);
    }
  } else if (type === 'roof') {
    const pitch = Math.atan(Math.max(0,Math.min(100,Number(config.pitch)||20))/100);
    const roofMaterial = new THREE.MeshStandardMaterial({color:0x77736b,metalness:0.35,roughness:0.55});
    const span = width / 2 / Math.cos(pitch);
    const left = addBox(length,0.14,span,0,height+width*0.18,-width/4,roofMaterial);
    left.rotation.x = pitch;
    const right = addBox(length,0.14,span,0,height+width*0.18,width/4,roofMaterial);
    right.rotation.x = -pitch;
    addBox(length+0.12,0.12,0.16,0,height+width*0.18,0,goldMat,false);
    for(let z=-width/2+0.18;z<width/2;z+=0.55) {
      const rafter=addBox(length,0.07,0.07,0,height+0.08,z,darkMat,false);
      rafter.position.y=height+0.08+Math.abs(z)*0.36;
    }
  } else if (type === 'footing' || type === 'column' || type === 'beam' || type === 'excavation') {
    const depth = Math.max(0.25, Math.min(8,height));
    if(type==='footing') {
      addBox(length,depth,width,0,depth/2,0,new THREE.MeshStandardMaterial({color:0x85847f,roughness:0.92}));
      addBox(length*0.62,0.28,width*0.62,0,depth+0.14,0,darkMat);
      addBox(length*0.42,0.32,width*0.42,0,depth+0.44,0,new THREE.MeshStandardMaterial({color:0x92918b,roughness:0.88}));
    } else if(type==='column') {
      addBox(length,depth,width,0,depth/2,0,new THREE.MeshStandardMaterial({color:0x888783,roughness:0.9}));
      const rebarMat = new THREE.MeshStandardMaterial({color:0x7c838b,metalness:0.8,roughness:0.3});
      for(const x of [-length*0.34,length*0.34]) for(const z of [-width*0.34,width*0.34]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,depth+0.35,8),rebarMat);
        bar.position.set(x,depth/2,z); group.add(bar);
      }
    } else if(type==='beam') {
      addBox(length,depth,width,0,depth/2,0,new THREE.MeshStandardMaterial({color:0x888783,roughness:0.9}));
      addBox(length+0.2,0.12,width+0.2,0,depth+0.06,0,darkMat);
    } else {
      addBox(length,0.12,width,0,-0.06,0,darkMat);
      addBox(length,depth,width,0,-depth/2,0,new THREE.MeshStandardMaterial({color:0x725b40,roughness:1}));
      for(let x=-length/2;x<=length/2;x+=Math.max(0.4,length/8)) addBox(0.025,depth,0.025,x,-depth/2,0,goldMat,false);
    }
  } else {
    addBox(length, height, 0.18, 0, height/2, 0, wallMat);
    const count = Math.max(2, Math.round(length / 0.6));
    for (let i = 0; i <= count; i++) addBox(0.035, height, 0.24, -length/2 + i*length/count, height/2, 0.02, goldMat, false);
    addBox(length, 0.035, 0.24, 0, height*0.33, 0.02, goldMat, false);
    addBox(length, 0.035, 0.24, 0, height*0.66, 0.02, goldMat, false);
  }
  addGrid(length, width, -0.13);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.2;
  floor.receiveShadow = true;
  scene.add(floor);

  let dragging = false, lastX = 0, lastY = 0, downX = 0, downY = 0;
  const activePointers = new Map();
  let pinchDistance = 0;
  let selectedMesh = null;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const selectionBox = new THREE.BoxHelper(new THREE.Mesh(new THREE.BoxGeometry(0.01,0.01,0.01)), 0xffd36b);
  selectionBox.visible = false;
  scene.add(selectionBox);
  const describeSelection = mesh => {
    if (!mesh) { config.onSelect?.(null); return; }
    mesh.geometry?.computeBoundingBox?.();
    const box = mesh.geometry?.boundingBox;
    const size = box ? box.getSize(new THREE.Vector3()) : new THREE.Vector3(1,1,1);
    mesh.userData.editorBaseSize = { x:size.x, y:size.y, z:size.z };
    config.onSelect?.({
      name: mesh.name || 'عنصر من المجسّم',
      width: size.x * mesh.scale.x, height: size.y * mesh.scale.y, depth: size.z * mesh.scale.z,
      x: mesh.position.x, y: mesh.position.y, z: mesh.position.z
    });
  };
  const distanceBetweenPointers = () => {
    const pts=[...activePointers.values()];
    return pts.length<2?0:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
  };
  const down = e => {
    activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    renderer.domElement.setPointerCapture?.(e.pointerId);
    if(activePointers.size===1){dragging=true;lastX=downX=e.clientX;lastY=downY=e.clientY;}
    if(activePointers.size===2){pinchDistance=distanceBetweenPointers();dragging=false;}
  };
  const move = e => {
    if(!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(activePointers.size>=2){
      const nextDistance=distanceBetweenPointers();
      if(pinchDistance>0&&nextDistance>0){radius=Math.max(2,Math.min(55,radius+(pinchDistance-nextDistance)*0.035));updateCamera();}
      pinchDistance=nextDistance;
      return;
    }
    if(!dragging) return;
    const dx=e.clientX-lastX,dy=e.clientY-lastY;
    if(Math.hypot(e.clientX-downX,e.clientY-downY)>5){theta-=dx*0.008;phi=Math.max(0.25,Math.min(1.48,phi+dy*0.008));updateCamera();}
    lastX=e.clientX;lastY=e.clientY;
  };
  const up = e => {
    const wasSingle=activePointers.size===1;
    activePointers.delete(e.pointerId);
    if(activePointers.size===0){
      dragging=false;pinchDistance=0;
      if(wasSingle&&Math.hypot(e.clientX-downX,e.clientY-downY)<=6){
        const rect=renderer.domElement.getBoundingClientRect();
        pointer.x=((e.clientX-rect.left)/rect.width)*2-1;
        pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
        raycaster.setFromCamera(pointer,camera);
        const candidates=group.children.filter(obj=>obj.isMesh&&obj.visible);
        const hit=raycaster.intersectObjects(candidates,false)[0]?.object||null;
        selectedMesh=hit;selectionBox.visible=!!hit;
        if(hit) selectionBox.setFromObject(hit);
        describeSelection(hit);
      }
    }else if(activePointers.size===1){
      const remaining=[...activePointers.values()][0];lastX=remaining.x;lastY=remaining.y;downX=remaining.x;downY=remaining.y;dragging=true;pinchDistance=0;
    }
  };
  const wheel = e => { e.preventDefault(); radius = Math.max(2, Math.min(55, radius + e.deltaY * 0.012)); updateCamera(); };
  renderer.domElement.addEventListener('pointerdown', down);
  renderer.domElement.addEventListener('pointermove', move);
  renderer.domElement.addEventListener('pointerup', up);
  renderer.domElement.addEventListener('pointercancel', up);
  renderer.domElement.addEventListener('wheel', wheel, { passive: false });

  const reset = () => { theta = Math.PI/4; phi = Math.PI/3.1; radius = Math.max(length, width)*1.85+4; updateCamera(); };
  const toggleCeiling = () => {
    const ceilingMeshes = group.children.filter(m => m.userData.ceilingPart);
    if (ceilingMeshes.length) ceilingMeshes.forEach(m => { m.visible = !m.visible; });
  };
  // Tag the top ceiling slab and suspended grid so the user can inspect the room.
  if (type === 'room') group.children.forEach(m => { if (m.position.y > height - 0.28) m.userData.ceilingPart = true; });
  const viewListener = e => {
    const preset=e.detail?.preset;
    const views={iso:[Math.PI/4,Math.PI/3.1],front:[0,Math.PI/2.15],side:[Math.PI/2,Math.PI/2.15],top:[0,0.16]};
    if(views[preset]){[theta,phi]=views[preset];updateCamera();}
  };
  const gridListener = () => group.children.filter(m=>m.isGridHelper).forEach(m=>{m.visible=!m.visible;});
  document.addEventListener('pb3d:view',viewListener);
  document.addEventListener('pb3d:toggle-grid',gridListener);
  const resetListener = () => reset();
  const ceilingListener = () => toggleCeiling();
  document.addEventListener('pb3d:reset', resetListener);
  document.addEventListener('pb3d:toggle-ceiling', ceilingListener);

  let frame;
  const animate = () => { frame = requestAnimationFrame(animate); renderer.render(scene, camera); };
  animate();
  const resize = () => {
    const w = host.clientWidth || 640, h = host.clientHeight || 380;
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  active = {
    getSnapshot() {
      return group.children.filter(obj=>obj.isMesh).map((obj,index)=>({
        index,name:obj.name||'',position:obj.position.toArray(),rotation:obj.rotation.toArray(),scale:obj.scale.toArray(),visible:obj.visible
      }));
    },
    applySnapshot(snapshot = []) {
      const meshes=group.children.filter(obj=>obj.isMesh);
      snapshot.forEach(item=>{
        const obj=meshes[Number(item.index)];
        if(!obj)return;
        if(Array.isArray(item.position)&&item.position.length>=3)obj.position.fromArray(item.position);
        if(Array.isArray(item.rotation)&&item.rotation.length>=3)obj.rotation.set(item.rotation[0],item.rotation[1],item.rotation[2]);
        if(Array.isArray(item.scale)&&item.scale.length>=3)obj.scale.fromArray(item.scale);
        if(typeof item.visible==='boolean')obj.visible=item.visible;
      });
      if(selectedMesh)selectionBox.setFromObject(selectedMesh);
    },
    updateSelected(patch = {}) {
      if (!selectedMesh) return;
      const base = selectedMesh.userData.editorBaseSize;
      if (base) {
        const pairs = [['width','x'],['height','y'],['depth','z']];
        pairs.forEach(([key,axis]) => {
          const value = Number(patch[key]);
          if (Number.isFinite(value) && value > 0.01 && base[axis] > 0) selectedMesh.scale[axis] = value / base[axis];
        });
      }
      ['x','y','z'].forEach(axis => {
        const value = Number(patch[axis]);
        if (Number.isFinite(value)) selectedMesh.position[axis] = value;
      });
      selectionBox.setFromObject(selectedMesh);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('pb3d:reset', resetListener);
      document.removeEventListener('pb3d:toggle-ceiling', ceilingListener);
      document.removeEventListener('pb3d:view',viewListener);
      document.removeEventListener('pb3d:toggle-grid',gridListener);
      renderer.domElement.removeEventListener('pointerdown', down);
      renderer.domElement.removeEventListener('pointermove', move);
      renderer.domElement.removeEventListener('pointerup', up);
      renderer.domElement.removeEventListener('pointercancel', up);
      renderer.domElement.removeEventListener('wheel', wheel);
      scene.traverse(obj => {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material?.dispose();
      });
      renderer.dispose();
    }
  };
}
