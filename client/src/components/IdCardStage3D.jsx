import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { CARD_DIMENSIONS, GOLD_HARDWARE } from "../lib/idCardConfig.js";
import { buildCardThreeShape, getCardTopAttachOffset } from "../lib/idCardShape.js";
import {
  loadBaseCardAssets,
  renderCardFront,
} from "../lib/idCardRenderer.js";

/** Lightweight equirectangular studio reflection map for gleaming 3D brushed gold */
function buildFastEnvTexture() {
  const W = 256;
  const H = 128;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#fff4d4");
  bg.addColorStop(0.24, "#a87028");
  bg.addColorStop(0.52, "#2f0d12");
  bg.addColorStop(0.8, "#723a1a");
  bg.addColorStop(1, "#20090b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Crisp studio softbox bars for sharp metallic highlights on lobster clasp & swivel
  ctx.fillStyle = "rgba(255, 250, 232, 0.96)";
  ctx.fillRect(22, 10, 86, 22);
  ctx.fillRect(150, 16, 74, 20);
  ctx.fillStyle = "rgba(255, 218, 128, 0.78)";
  ctx.fillRect(78, 52, 92, 14);
  ctx.fillStyle = "rgba(255, 240, 200, 0.55)";
  ctx.fillRect(18, 92, 64, 10);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Real multi-part 3D gold swivel lobster-clasp lanyard hook assembly:
 *  - Card top rim mounting grommet eyelet
 *  - Sculpted curved teardrop lobster-clasp hook + diagonal spring-gate thumb lever
 *  - Stepped barrel swivel collar
 *  - Curved trapezoidal D-ring wire bail (scales seamlessly with strap width!)
 *  - Wide crimped metal strap clamp with horizontal grip ridges
 */
function buildRealGoldSwivelHook(THREE_REF, hardwareMat) {
  const root = new THREE_REF.Group();
  const disposables = [];
  const track = (geo) => {
    disposables.push(geo);
    return geo;
  };

  // 1. Gold mounting grommet eyelet gripping card top center edge (y = -0.02..+0.06)
  const grommetBase = new THREE_REF.Mesh(
    track(new THREE_REF.BoxGeometry(0.32, 0.068, 0.088)),
    hardwareMat
  );
  grommetBase.position.set(0, 0.0, 0);

  const grommetLoop = new THREE_REF.Mesh(
    track(new THREE_REF.TorusGeometry(0.068, 0.02, 16, 36)),
    hardwareMat
  );
  grommetLoop.scale.set(1.25, 0.9, 1);
  grommetLoop.position.set(0, 0.055, 0);
  grommetLoop.rotation.y = Math.PI / 2; // perpendicular loop so hook threads right through it!
  root.add(grommetBase, grommetLoop);

  // 2. Curved teardrop lobster-clasp hook physically threaded through grommet loop (y = 0.02..0.34)
  const hookCurve = new THREE_REF.CatmullRomCurve3([
    new THREE_REF.Vector3(-0.015, 0.345, 0),
    new THREE_REF.Vector3(-0.095, 0.25, 0),
    new THREE_REF.Vector3(-0.115, 0.125, 0),
    new THREE_REF.Vector3(-0.05, 0.042, 0),
    new THREE_REF.Vector3(0.048, 0.048, 0),
    new THREE_REF.Vector3(0.1, 0.132, 0),
    new THREE_REF.Vector3(0.085, 0.245, 0),
    new THREE_REF.Vector3(0.032, 0.305, 0),
  ]);
  const hookTube = new THREE_REF.Mesh(
    track(new THREE_REF.TubeGeometry(hookCurve, 36, 0.026, 14, false)),
    hardwareMat
  );
  root.add(hookTube);

  // Spring-gate thumb lever notch on right side of clasp
  const gateBar = new THREE_REF.Mesh(
    track(new THREE_REF.CylinderGeometry(0.015, 0.018, 0.145, 12)),
    hardwareMat
  );
  gateBar.position.set(0.086, 0.242, 0);
  gateBar.rotation.z = 0.36;

  const leverThumb = new THREE_REF.Mesh(
    track(new THREE_REF.BoxGeometry(0.075, 0.024, 0.036)),
    hardwareMat
  );
  leverThumb.position.set(0.13, 0.285, 0);
  leverThumb.rotation.z = -0.45;
  root.add(gateBar, leverThumb);

  // 3. Stepped cylindrical barrel swivel joint (y = 0.34..0.46)
  const swivelBase = new THREE_REF.Mesh(
    track(new THREE_REF.CylinderGeometry(0.068, 0.076, 0.055, 22)),
    hardwareMat
  );
  swivelBase.position.set(0, 0.365, 0);

  const swivelNeck = new THREE_REF.Mesh(
    track(new THREE_REF.CylinderGeometry(0.044, 0.044, 0.05, 20)),
    hardwareMat
  );
  swivelNeck.position.set(0, 0.405, 0);

  const swivelCap = new THREE_REF.Mesh(
    track(new THREE_REF.CylinderGeometry(0.082, 0.072, 0.048, 22)),
    hardwareMat
  );
  swivelCap.position.set(0, 0.445, 0);
  root.add(swivelBase, swivelNeck, swivelCap);

  // 4. Curved trapezoidal D-ring wire bail (scales horizontally with strap width!)
  const bailGroup = new THREE_REF.Group();
  const bailCurve = new THREE_REF.CatmullRomCurve3([
    new THREE_REF.Vector3(-0.44, 0.625, 0),
    new THREE_REF.Vector3(-0.44, 0.545, 0),
    new THREE_REF.Vector3(-0.26, 0.458, 0),
    new THREE_REF.Vector3(0, 0.442, 0),
    new THREE_REF.Vector3(0.26, 0.458, 0),
    new THREE_REF.Vector3(0.44, 0.545, 0),
    new THREE_REF.Vector3(0.44, 0.625, 0),
  ]);
  const bailMesh = new THREE_REF.Mesh(
    track(new THREE_REF.TubeGeometry(bailCurve, 32, 0.032, 14, false)),
    hardwareMat
  );
  bailGroup.add(bailMesh);
  root.add(bailGroup);

  // 5. Wide crimped metal strap clamp gripping the crimson velvet lanyard edge-to-edge (y = 0.61..0.77)
  const clampGroup = new THREE_REF.Group();
  const clampBody = new THREE_REF.Mesh(
    track(new THREE_REF.BoxGeometry(1.0, 0.165, 0.115)),
    hardwareMat
  );
  const ridgeGeo = track(new THREE_REF.CylinderGeometry(0.046, 0.046, 1.01, 16));
  const ridgeTop = new THREE_REF.Mesh(ridgeGeo, hardwareMat);
  ridgeTop.rotation.z = Math.PI / 2;
  ridgeTop.position.set(0, 0.072, 0);

  const ridgeBot = new THREE_REF.Mesh(ridgeGeo, hardwareMat);
  ridgeBot.rotation.z = Math.PI / 2;
  ridgeBot.position.set(0, -0.072, 0);

  const crimpLine = new THREE_REF.Mesh(
    track(new THREE_REF.BoxGeometry(1.015, 0.018, 0.128)),
    hardwareMat
  );
  clampGroup.add(clampBody, ridgeTop, ridgeBot, crimpLine);
  clampGroup.position.set(0, 0.695, 0);
  root.add(clampGroup);

  return {
    root,
    bailGroup,
    clampGroup,
    strapAttachY: 0.765, // crimson lanyard enters squarely inside top seam of clamp!
    dispose: () => disposables.forEach((g) => g.dispose()),
  };
}

function normalizeShapeUVs(geo, width, height) {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + width / 2) / width, (y + height / 2) / height);
  }
  uv.needsUpdate = true;
}

function createStrapGeometry(segments = 20) {
  const vertCount = (segments + 1) * 2;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    uvs[i * 4 + 0] = 0;
    uvs[i * 4 + 1] = 1 - t;
    uvs[i * 4 + 2] = 1;
    uvs[i * 4 + 3] = 1 - t;
    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function updateStrapGeometry(geo, segments, p0, p1, p2, halfWidth, cardYaw, swayZ) {
  const pos = geo.attributes.position;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const inv = 1 - t;
    const cx = inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x;
    const cy = inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y;
    const cz = inv * inv * p0.z + 2 * inv * t * p1.z + t * t * p2.z;

    const twistAngle = cardYaw * Math.pow(t, 1.32) * 0.92;
    const cosY = Math.cos(twistAngle);
    const sinY = Math.sin(twistAngle);
    const roll = swayZ * t * 0.35;

    const dx = halfWidth * cosY * Math.cos(roll);
    const dy = halfWidth * Math.sin(roll);
    const dz = -halfWidth * sinY;

    const idx = i * 2;
    pos.setXYZ(idx, cx - dx, cy - dy, cz - dz);
    pos.setXYZ(idx + 1, cx + dx, cy + dy, cz + dz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

const IdCardStage3D = forwardRef(function IdCardStage3D(
  { data, options, onSideChange, onReady, dropOnMount = false, className = "" },
  ref
) {
  const mountRef = useRef(null);
  const [webglError, setWebglError] = useState("");
  const [rendering, setRendering] = useState(true);

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const dataRef = useRef(data);
  dataRef.current = data;

  const onSideChangeRef = useRef(onSideChange);
  onSideChangeRef.current = onSideChange;

  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const sceneRefs = useRef(null);
  const physicsRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    swingAngle: 0,
    swingVel: 0,
    pitch: 0,
    pitchVel: 0,
    flipCurrent: 0,
    flipTarget: 0,
    flipVel: 0,
    dropOffset: 0,
    dropVel: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    dragTargetX: 0,
    dragTargetY: 0,
    hoverTiltX: 0,
    hoverTiltY: 0,
    showingBack: false,
    time: 0,
    dirty: true,
  });

  const triggerDrop = () => {
    const p = physicsRef.current;
    p.dropOffset = 2.2;
    p.dropVel = 0;
    p.swingVel += (Math.random() > 0.5 ? 1 : -1) * 0.5;
    p.pitchVel += 0.3;
    p.dirty = true;
  };

  const triggerFlip = () => {
    const p = physicsRef.current;
    p.showingBack = !p.showingBack;
    p.flipTarget = p.showingBack ? Math.PI : 0;
    p.flipVel += p.showingBack ? 2.4 : -2.4;
    p.dirty = true;
    if (onSideChangeRef.current) onSideChangeRef.current(p.showingBack);
  };

  useImperativeHandle(ref, () => ({
    replayDrop: triggerDrop,
    flip: triggerFlip,
    isShowingBack: () => physicsRef.current.showingBack,
  }));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError("WebGL 3D rendering is unavailable in this browser.");
      return;
    }

    const isMobile = window.innerWidth < 768;
    const dprCap = isMobile ? 1.75 : 2;
    const texSize = isMobile ? { width: 1024, height: 1648 } : { width: 1536, height: 2472 };

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const scene = new THREE.Scene();
    const envTex = buildFastEnvTexture();
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 10.6);

    const hemi = new THREE.HemisphereLight(0xfff6e2, 0x3b1015, 0.98);
    const keyLight = new THREE.DirectionalLight(0xfff3d8, 1.32);
    keyLight.position.set(3.8, 5.4, 6.6);
    const rimLight = new THREE.DirectionalLight(0xffcf77, 0.9);
    rimLight.position.set(-4.5, 2.0, -3.5);
    const fillLight = new THREE.DirectionalLight(0xcddfff, 0.48);
    fillLight.position.set(-4.0, -1.5, 4.5);
    scene.add(hemi, keyLight, rimLight, fillLight);

    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());

    const frontCanvas = document.createElement("canvas");
    frontCanvas.width = texSize.width;
    frontCanvas.height = texSize.height;

    const cardBodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#dca940"),
      roughness: 0.3,
      metalness: 0.72,
      clearcoat: 0.4,
    });

    const frontMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f5e8c8"),
      map: null,
      alphaTest: 0.45,
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.3,
      clearcoatRoughness: 0.28,
    });
    const backMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f5e8c8"),
      map: null,
      alphaTest: 0.45,
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.3,
      clearcoatRoughness: 0.28,
    });

    const hardwareMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(GOLD_HARDWARE.color),
      emissive: new THREE.Color(GOLD_HARDWARE.emissive),
      roughness: GOLD_HARDWARE.roughness,
      metalness: GOLD_HARDWARE.metalness,
    });

    const strapMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#6b0c13"),
      map: null,
      roughness: 0.76,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });

    const cardPivot = new THREE.Group();
    scene.add(cardPivot);

    const hookAssembly = buildRealGoldSwivelHook(THREE, hardwareMat);
    cardPivot.add(hookAssembly.root);

    const strapSegments = 20;
    const strapGeo = createStrapGeometry(strapSegments);
    const strapMesh = new THREE.Mesh(strapGeo, strapMat);
    strapMesh.frustumCulled = false;
    scene.add(strapMesh);

    const h = 3.65;
    const w = h * CARD_DIMENSIONS.aspect;
    const depth = 0.036;

    const shape = buildCardThreeShape(THREE, w, h);
    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 20,
    });
    extrudeGeo.center();

    const bodyMesh = new THREE.Mesh(extrudeGeo, cardBodyMat);

    const faceGeo = new THREE.ShapeGeometry(shape, 20);
    normalizeShapeUVs(faceGeo, w, h);

    const frontMesh = new THREE.Mesh(faceGeo, frontMat);
    frontMesh.position.z = depth / 2 + 0.011;

    const backMesh = new THREE.Mesh(faceGeo.clone(), backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -(depth / 2 + 0.011);

    const cardMeshGroup = new THREE.Group();
    cardMeshGroup.add(bodyMesh, frontMesh, backMesh);
    const topAttachOffset = getCardTopAttachOffset(h) + 0.082;
    cardMeshGroup.position.set(0, -topAttachOffset, 0);
    cardPivot.add(cardMeshGroup);

    const assetsPromise = loadBaseCardAssets();
    let strapAspect = 1231 / 512;
    let readyFired = false;

    const markReadyOnce = () => {
      if (readyFired || !sceneRefs.current || sceneRefs.current.disposed) return;
      readyFired = true;
      if (onReadyRef.current) onReadyRef.current();
    };

    assetsPromise.then(async (assets) => {
      if (!sceneRefs.current || sceneRefs.current.disposed) return;
      if (assets.strapArt) {
        strapAspect = assets.strapArt.height / assets.strapArt.width;
        const sTex = new THREE.Texture(assets.strapArt);
        sTex.colorSpace = THREE.SRGBColorSpace;
        sTex.wrapS = THREE.ClampToEdgeWrapping;
        sTex.wrapT = THREE.RepeatWrapping;
        sTex.anisotropy = maxAniso;
        sTex.generateMipmaps = true;
        sTex.minFilter = THREE.LinearMipmapLinearFilter;
        sTex.magFilter = THREE.LinearFilter;
        sTex.needsUpdate = true;
        strapMat.map = sTex;
        strapMat.color.setHex(0xffffff);
        strapMat.needsUpdate = true;
      }
      if (assets.backArt) {
        const bTex = new THREE.Texture(assets.backArt);
        bTex.colorSpace = THREE.SRGBColorSpace;
        bTex.anisotropy = maxAniso;
        bTex.generateMipmaps = true;
        bTex.minFilter = THREE.LinearMipmapLinearFilter;
        bTex.magFilter = THREE.LinearFilter;
        bTex.needsUpdate = true;
        backMat.map = bTex;
        backMat.color.setHex(0xffffff);
        backMat.needsUpdate = true;
      }
      await renderCardFront(frontCanvas, dataRef.current, optionsRef.current, assets, texSize);
      if (!sceneRefs.current || sceneRefs.current.disposed) return;
      const fTex = new THREE.CanvasTexture(frontCanvas);
      fTex.colorSpace = THREE.SRGBColorSpace;
      fTex.anisotropy = maxAniso;
      fTex.generateMipmaps = true;
      fTex.minFilter = THREE.LinearMipmapLinearFilter;
      fTex.magFilter = THREE.LinearFilter;
      fTex.needsUpdate = true;
      frontMat.map = fTex;
      frontMat.color.setHex(0xffffff);
      frontMat.needsUpdate = true;
      sceneRefs.current.frontTex = fTex;
      physicsRef.current.dirty = true;
      setRendering(false);
      requestAnimationFrame(markReadyOnce);
    });

    sceneRefs.current = {
      scene,
      camera,
      renderer,
      maxAniso,
      texSize,
      frontCanvas,
      frontTex: null,
      frontMat,
      backMat,
      strapMat,
      assetsPromise,
      disposed: false,
    };

    container.appendChild(renderer.domElement);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(100, rect.width);
      const height = Math.max(100, rect.height);
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      const aspect = width / height;
      camera.aspect = aspect;
      camera.position.z = aspect < 0.75 ? 13.0 : aspect < 1.0 ? 11.4 : 10.6;
      camera.updateProjectionMatrix();
      physicsRef.current.dirty = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const ndc = new THREE.Vector2();
    const getPointerNDC = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      return { x: e.clientX, y: e.clientY, rect };
    };

    const onPointerDown = (e) => {
      if (!optionsRef.current.interactive) return;
      const info = getPointerNDC(e);
      const p = physicsRef.current;
      p.dragging = true;
      p.dragMoved = false;
      p.dragStartX = info.x;
      p.dragStartY = info.y;
      p.dragTargetX = p.x;
      p.dragTargetY = p.y;
      p.dirty = true;
      renderer.domElement.setPointerCapture?.(e.pointerId);
      renderer.domElement.style.cursor = "grabbing";
    };

    const onPointerMove = (e) => {
      const info = getPointerNDC(e);
      const p = physicsRef.current;
      if (p.dragging && optionsRef.current.interactive) {
        const dx = info.x - p.dragStartX;
        const dy = info.y - p.dragStartY;
        if (Math.hypot(dx, dy) > 6) p.dragMoved = true;
        const scaleX = 5.4 / Math.max(240, info.rect.width);
        const scaleY = 4.6 / Math.max(240, info.rect.height);
        p.dragTargetX = Math.max(-2.6, Math.min(2.6, dx * scaleX));
        p.dragTargetY = Math.max(-1.6, Math.min(1.6, -dy * scaleY));
        p.hoverTiltY = ndc.x * 0.14;
        p.hoverTiltX = -ndc.y * 0.12;
        p.dirty = true;
      } else {
        p.hoverTiltY = ndc.x * 0.18;
        p.hoverTiltX = -ndc.y * 0.1;
        p.dirty = true;
      }
    };

    const onPointerUp = (e) => {
      const p = physicsRef.current;
      if (!p.dragging) return;
      p.dragging = false;
      p.dirty = true;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
      renderer.domElement.style.cursor = optionsRef.current.interactive ? "grab" : "default";
      if (!p.dragMoved && optionsRef.current.interactive) {
        triggerFlip();
      }
    };

    const onPointerLeave = () => {
      const p = physicsRef.current;
      p.hoverTiltX = 0;
      p.hoverTiltY = 0;
      p.dirty = true;
    };

    const dom = renderer.domElement;
    dom.style.cursor = optionsRef.current.interactive ? "grab" : "default";
    dom.style.touchAction = "none";
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointerleave", onPointerLeave);

    if (dropOnMount && optionsRef.current.dropIntro) {
      triggerDrop();
    }

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) physicsRef.current.dirty = true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVis = () => {
      isVisible = document.visibilityState === "visible";
      if (isVisible) physicsRef.current.dirty = true;
    };
    document.addEventListener("visibilitychange", onVis);

    let rafId = 0;
    let lastTs = performance.now();
    const strapAttachVec = new THREE.Vector3(0, hookAssembly.strapAttachY, 0);

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) {
        lastTs = now;
        return;
      }

      const dt = Math.min(0.025, (now - lastTs) / 1000);
      lastTs = now;

      const opt = optionsRef.current;
      const p = physicsRef.current;

      const isActive =
        p.dragging ||
        p.dirty ||
        opt.breeze > 0.005 ||
        Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.swingVel) + Math.abs(p.pitchVel) + Math.abs(p.flipVel) + Math.abs(p.dropOffset) + Math.abs(p.dropVel) > 0.002;

      if (!isActive) return;
      p.dirty = false;
      p.time += dt;

      const g = Math.max(0.15, opt.gravity);
      const damp = 1.6 + opt.damping * 5.2;
      const stiff = 16 + opt.elasticity * 38;
      const breezeAmp = opt.breeze * 0.2;

      const windX = Math.sin(p.time * 1.15) * breezeAmp + Math.sin(p.time * 2.3) * breezeAmp * 0.35;
      const windYaw = Math.sin(p.time * 0.85) * opt.breeze * 0.32;

      if (p.dragging) {
        const pullK = 140;
        p.vx += (p.dragTargetX - p.x) * pullK * dt;
        p.vy += (p.dragTargetY - p.y) * pullK * dt;
        p.vx *= Math.exp(-10 * dt);
        p.vy *= Math.exp(-10 * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else {
        p.vx += (-p.x * stiff + windX * 8) * dt;
        p.vy += (-p.y * (stiff * 1.25)) * dt;
        p.vx *= Math.exp(-damp * dt);
        p.vy *= Math.exp(-damp * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      if (Math.abs(p.dropOffset) > 0.002 || Math.abs(p.dropVel) > 0.002) {
        p.dropVel += (-p.dropOffset * (22 + opt.elasticity * 18) - p.dropVel * (6.8 + opt.damping * 3.8)) * dt;
        p.dropOffset += p.dropVel * dt;
        p.dropOffset = Math.max(-0.35, Math.min(2.4, p.dropOffset));
      } else {
        p.dropOffset = 0;
        p.dropVel = 0;
      }

      const targetSwing = Math.atan2(-p.x * 0.45, 2.2) + windX * 0.2;
      p.swingVel += ((targetSwing - p.swingAngle) * (10 + g * 12) - p.swingVel * (1.4 + opt.damping * 3.6)) * dt;
      p.swingAngle += p.swingVel * dt;

      const targetPitch = p.hoverTiltX + p.vy * 0.065;
      p.pitchVel += ((targetPitch - p.pitch) * 18 - p.pitchVel * 6) * dt;
      p.pitch += p.pitchVel * dt;

      const targetFlip = p.flipTarget + windYaw + p.hoverTiltY + p.vx * 0.09;
      p.flipVel += ((targetFlip - p.flipCurrent) * (24 + opt.elasticity * 22) - p.flipVel * (4.4 + opt.damping * 3.8)) * dt;
      p.flipCurrent += p.flipVel * dt;

      const anchorX = 0;
      const anchorY = 3.55;
      const strapRestLen = 1.45 + opt.strapLength * 1.45;
      const cardScale = 0.46 + opt.cardSize * 0.62;

      const pivotX = anchorX + p.x;
      const pivotY = anchorY - strapRestLen + p.y + p.dropOffset;
      const pivotZ = 0.06 * Math.sin(p.flipCurrent);

      cardPivot.position.set(pivotX, pivotY, pivotZ);
      cardPivot.scale.setScalar(cardScale);
      cardPivot.rotation.set(p.pitch, p.flipCurrent, p.swingAngle);

      // Resize D-ring bail AND crimped metal clamp harmoniously with strap width
      const localStrapW = 0.34 + opt.strapWidth * 0.24;
      hookAssembly.clampGroup.scale.x = localStrapW + 0.08;
      hookAssembly.bailGroup.scale.x = (localStrapW + 0.04) / 0.88;

      strapAttachVec.set(0, hookAssembly.strapAttachY, 0);
      strapAttachVec.applyEuler(cardPivot.rotation);
      strapAttachVec.multiplyScalar(cardScale);
      strapAttachVec.add(cardPivot.position);

      const p0 = { x: anchorX, y: anchorY + 0.9, z: -0.015 };
      const p2 = { x: strapAttachVec.x, y: strapAttachVec.y, z: strapAttachVec.z };
      const p1 = {
        x: anchorX + (p2.x - anchorX) * 0.38 + p.vx * 0.05,
        y: (p0.y + p2.y) * 0.48,
        z: -0.008,
      };
      const strapHalfW = (localStrapW / 2) * cardScale;
      updateStrapGeometry(strapGeo, strapSegments, p0, p1, p2, strapHalfW, p.flipCurrent, p.swingAngle);

      if (strapMat.map) {
        const strapLenWorld = Math.hypot(p2.x - p0.x, p2.y - p0.y);
        const tileWorldH = strapHalfW * 2 * strapAspect;
        const repY = Math.max(0.75, strapLenWorld / Math.max(0.4, tileWorldH));
        strapMat.map.repeat.set(1, repY);
        strapMat.map.offset.set(0, -0.02);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      const s = sceneRefs.current;
      if (s) s.disposed = true;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointerleave", onPointerLeave);
      hookAssembly.dispose();
      extrudeGeo.dispose();
      faceGeo.dispose();
      backMesh.geometry?.dispose();
      strapGeo.dispose();
      frontMat.map?.dispose();
      backMat.map?.dispose();
      strapMat.map?.dispose();
      frontMat.dispose();
      backMat.dispose();
      cardBodyMat.dispose();
      hardwareMat.dispose();
      strapMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
  }, []);

  useEffect(() => {
    const s = sceneRefs.current;
    if (!s || s.disposed) return;
    s.renderer.domElement.style.cursor = options.interactive ? "grab" : "default";
    physicsRef.current.dirty = true;
  }, [options.interactive, options.cardSize, options.strapLength, options.strapWidth, options.breeze]);

  useEffect(() => {
    const s = sceneRefs.current;
    if (!s || s.disposed || !s.frontTex) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setRendering(true);
      const assets = await s.assetsPromise;
      if (cancelled || s.disposed) return;
      await renderCardFront(s.frontCanvas, dataRef.current, optionsRef.current, assets, s.texSize);
      if (cancelled || s.disposed) return;
      s.frontTex.needsUpdate = true;
      physicsRef.current.dirty = true;
      setRendering(false);
    }, 90);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    data.name,
    data.college,
    data.branchYear,
    data.participantId,
    data.teamName,
    data.track,
    data.photoDataUrl,
  ]);

  if (webglError) {
    return (
      <div className="idcs-webgl-fallback">
        <p>{webglError}</p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`idcs-stage-canvas ${className}`}
      data-rendering={rendering ? "true" : "false"}
      aria-label="Interactive 3D HackAstra ID card. Drag to swing and stretch, click to flip front and back."
    />
  );
});

export default IdCardStage3D;
