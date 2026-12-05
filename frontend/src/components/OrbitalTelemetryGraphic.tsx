"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

function createEarthTextures() {
  const width = 1024;
  const height = 512;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext("2d")!;

  const specCanvas = document.createElement("canvas");
  specCanvas.width = width;
  specCanvas.height = height;
  const sctx = specCanvas.getContext("2d")!;

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, "#0b1d3a");
  oceanGrad.addColorStop(0.5, "#071834");
  oceanGrad.addColorStop(1, "#0a1c38");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Ocean is specular (white in spec map)
  sctx.fillStyle = "#888888";
  sctx.fillRect(0, 0, width, height);

  // Deterministic pseudo-random landmass clusters for realistic Earth-like continents
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const continents = [
    { cx: 240, cy: 170, rx: 95, ry: 65, blobs: 28 },  // North America
    { cx: 310, cy: 330, rx: 55, ry: 85, blobs: 22 },  // South America
    { cx: 520, cy: 155, rx: 70, ry: 45, blobs: 20 },  // Europe
    { cx: 535, cy: 285, rx: 75, ry: 90, blobs: 26 },  // Africa
    { cx: 700, cy: 175, rx: 145, ry: 75, blobs: 38 }, // Asia
    { cx: 810, cy: 355, rx: 55, ry: 42, blobs: 14 },  // Australia
  ];

  continents.forEach((c) => {
    for (let i = 0; i < c.blobs; i++) {
      const bx = c.cx + (rand() - 0.5) * c.rx * 1.5;
      const by = c.cy + (rand() - 0.5) * c.ry * 1.4;
      const r = 14 + rand() * 34;

      const landGrad = ctx.createRadialGradient(bx, by, r * 0.1, bx, by, r);
      const isArid = Math.abs(by - height * 0.5) < 75 && rand() > 0.55;
      landGrad.addColorStop(0, isArid ? "#4b4a3a" : "#1e3a2f");
      landGrad.addColorStop(0.65, isArid ? "#3a392c" : "#162d26");
      landGrad.addColorStop(1, "rgba(22,45,38,0)");
      ctx.fillStyle = landGrad;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();

      // Land is matte in specular map
      sctx.fillStyle = "#101010";
      sctx.beginPath();
      sctx.arc(bx, by, r * 0.85, 0, Math.PI * 2);
      sctx.fill();
    }
  });

  // Polar ice caps
  const northIce = ctx.createLinearGradient(0, 0, 0, 42);
  northIce.addColorStop(0, "#cbd5e1");
  northIce.addColorStop(1, "rgba(203,213,225,0)");
  ctx.fillStyle = northIce;
  ctx.fillRect(0, 0, width, 42);

  const southIce = ctx.createLinearGradient(0, height - 42, 0, height);
  southIce.addColorStop(0, "rgba(203,213,225,0)");
  southIce.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = southIce;
  ctx.fillRect(0, height - 42, width, 42);

  // Subtle glowing city/AI-hub nodes on continents
  for (let i = 0; i < 90; i++) {
    const c = continents[i % continents.length];
    const px = c.cx + (rand() - 0.5) * c.rx * 1.1;
    const py = c.cy + (rand() - 0.5) * c.ry * 1.0;
    ctx.fillStyle = rand() > 0.5 ? "rgba(251, 191, 36, 0.75)" : "rgba(56, 189, 248, 0.75)";
    ctx.beginPath();
    ctx.arc(px, py, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cloud texture
  const cloudCanvas = document.createElement("canvas");
  cloudCanvas.width = width;
  cloudCanvas.height = height;
  const cctx = cloudCanvas.getContext("2d")!;
  for (let i = 0; i < 160; i++) {
    const cx = rand() * width;
    const cy = 30 + rand() * (height - 60);
    const rx = 20 + rand() * 70;
    const ry = 6 + rand() * 18;
    const g = cctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, "rgba(255,255,255,0.28)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    cctx.fillStyle = g;
    cctx.beginPath();
    cctx.ellipse(cx, cy, rx, ry, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
    cctx.fill();
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  const specTex = new THREE.CanvasTexture(specCanvas);
  const cloudTex = new THREE.CanvasTexture(cloudCanvas);

  return { colorTex, specTex, cloudTex };
}

function buildRealisticSatellite(accentHex: number): THREE.Group {
  const sat = new THREE.Group();

  // Gold MLI thermal foil bus
  const busGeo = new THREE.BoxGeometry(0.14, 0.14, 0.22);
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.88,
    roughness: 0.26,
  });
  const bus = new THREE.Mesh(busGeo, goldMat);
  sat.add(bus);

  // Silver structural collar
  const collarGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.06, 12);
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.9,
    roughness: 0.2,
  });
  const collar = new THREE.Mesh(collarGeo, silverMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.z = 0.13;
  sat.add(collar);

  // Parabolic high-gain dish
  const dishGeo = new THREE.ConeGeometry(0.09, 0.045, 18, 1, true);
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.75,
    roughness: 0.25,
    side: THREE.DoubleSide,
  });
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.rotation.x = -Math.PI / 2;
  dish.position.z = 0.16;
  sat.add(dish);

  // Solar panel wings (left & right)
  const panelGeo = new THREE.BoxGeometry(0.46, 0.008, 0.16);
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x0f2b5c,
    metalness: 0.65,
    roughness: 0.18,
    emissive: 0x071633,
    emissiveIntensity: 0.5,
  });

  const leftWing = new THREE.Mesh(panelGeo, panelMat);
  leftWing.position.x = -0.32;
  sat.add(leftWing);

  const rightWing = new THREE.Mesh(panelGeo, panelMat);
  rightWing.position.x = 0.32;
  sat.add(rightWing);

  // Truss booms connecting wings
  const boomGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.85, 8);
  const boom = new THREE.Mesh(boomGeo, silverMat);
  boom.rotation.z = Math.PI / 2;
  sat.add(boom);

  // Glowing telemetry beacon
  const beaconGeo = new THREE.SphereGeometry(0.025, 8, 8);
  const beaconMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const beacon = new THREE.Mesh(beaconGeo, beaconMat);
  beacon.position.y = 0.09;
  sat.add(beacon);

  return sat;
}

function createBuzzwordSprite(text: string, borderColor: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 72;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Pill background
  ctx.fillStyle = "rgba(6, 10, 24, 0.78)";
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  const r = 16;
  const w = canvas.width - 12;
  const h = canvas.height - 16;
  const x = 6;
  const y = 8;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp glowing text
  ctx.font = "600 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.95, 0.22, 1);
  return sprite;
}

export function OrbitalTelemetryGraphic({
  demoMode = false,
  signalCount = 10,
  heightClass = "h-64 sm:h-72",
}: {
  demoMode?: boolean;
  signalCount?: number;
  heightClass?: string;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;

    // Lighting: Crisp sunlight + cool cosmic rim
    const ambient = new THREE.AmbientLight(0x334155, 0.7);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 2.8);
    sunLight.position.set(6, 3, 5);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    // 3D Starfield
    const starGeo = new THREE.BufferGeometry();
    const starCount = 1200;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 18 + Math.random() * 35;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);

      const tint = Math.random();
      const col = tint > 0.7 ? new THREE.Color(0x93c5fd) : tint > 0.3 ? new THREE.Color(0xf8fafc) : new THREE.Color(0xfde68a);
      starColors[i * 3] = col.r;
      starColors[i * 3 + 1] = col.g;
      starColors[i * 3 + 2] = col.b;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, opacity: 0.85 });
    scene.add(new THREE.Points(starGeo, starMat));

    // Earth
    const { colorTex, specTex, cloudTex } = createEarthTextures();
    const earthGroup = new THREE.Group();
    earthGroup.rotation.z = THREE.MathUtils.degToRad(23.4);
    scene.add(earthGroup);

    const earthGeo = new THREE.SphereGeometry(1.35, 64, 64);
    const earthMat = new THREE.MeshPhongMaterial({
      map: colorTex,
      specularMap: specTex,
      specular: new THREE.Color(0x38bdf8),
      shininess: 22,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    // Cloud layer
    const cloudGeo = new THREE.SphereGeometry(1.375, 48, 48);
    const cloudMat = new THREE.MeshPhongMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthGroup.add(cloudMesh);

    // Atmospheric Fresnel Glow Shader
    const atmosGeo = new THREE.SphereGeometry(1.46, 48, 48);
    const atmosMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(0.18, 0.65, 1.0, 1.0) * intensity * 1.15;
        }
      `,
    });
    scene.add(new THREE.Mesh(atmosGeo, atmosMat));

    // 3 Orbiting Satellites on inclined planes
    const orbits = [
      { radius: 2.05, speed: 0.55, phase: 0.2, tiltX: 0.45, tiltZ: 0.25, color: 0x22d3ee },
      { radius: 2.35, speed: -0.38, phase: 2.1, tiltX: -0.65, tiltZ: 0.4, color: 0x818cf8 },
      { radius: 1.85, speed: 0.72, phase: 4.3, tiltX: 1.15, tiltZ: -0.35, color: 0x10b981 },
    ];

    const satEntries = orbits.map((o) => {
      const plane = new THREE.Group();
      plane.rotation.x = o.tiltX;
      plane.rotation.z = o.tiltZ;
      scene.add(plane);

      // Luminous orbital ring
      const ringGeo = new THREE.RingGeometry(o.radius - 0.006, o.radius + 0.006, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: o.color,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      plane.add(ring);

      const sat = buildRealisticSatellite(o.color);
      plane.add(sat);

      return { ...o, sat };
    });

    // Floating 3D AI Buzzwords orbiting around the central globe
    const aiBuzzwords = [
      { label: "LLMs", border: "rgba(34,211,238,0.75)", r: 1.62, y: 0.45, angle: 0.0 },
      { label: "Reasoning", border: "rgba(129,140,248,0.75)", r: 1.72, y: -0.35, angle: 0.9 },
      { label: "AI Agents", border: "rgba(16,185,129,0.75)", r: 1.68, y: 0.75, angle: 1.8 },
      { label: "MCP", border: "rgba(34,211,238,0.75)", r: 1.58, y: -0.65, angle: 2.6 },
      { label: "Transformers", border: "rgba(129,140,248,0.75)", r: 1.75, y: 0.15, angle: 3.4 },
      { label: "RLVR / GRPO", border: "rgba(251,191,36,0.75)", r: 1.65, y: -0.15, angle: 4.2 },
      { label: "Multimodal", border: "rgba(16,185,129,0.75)", r: 1.70, y: 0.55, angle: 5.1 },
      { label: "Open Weights", border: "rgba(34,211,238,0.75)", r: 1.60, y: -0.50, angle: 5.7 },
    ];

    const buzzGroup = new THREE.Group();
    scene.add(buzzGroup);
    const buzzSprites = aiBuzzwords.map((b) => {
      const sp = createBuzzwordSprite(b.label, b.border);
      sp.position.set(Math.cos(b.angle) * b.r, b.y, Math.sin(b.angle) * b.r);
      buzzGroup.add(sp);
      return sp;
    });

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      earthMesh.rotation.y = t * 0.07;
      cloudMesh.rotation.y = t * 0.095;
      buzzGroup.rotation.y = -t * 0.12;

      satEntries.forEach((entry) => {
        const angle = entry.phase + t * entry.speed;
        entry.sat.position.set(
          Math.cos(angle) * entry.radius,
          0,
          Math.sin(angle) * entry.radius
        );
        entry.sat.lookAt(0, 0, 0);
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      colorTex.dispose();
      specTex.dispose();
      cloudTex.dispose();
      buzzSprites.forEach((sp) => {
        sp.material.map?.dispose();
        sp.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={`relative w-full ${heightClass} rounded-xl border border-indigo-500/25 bg-[#04060e] overflow-hidden`}>
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-left telemetry HUD */}
      <div className="pointer-events-none absolute top-3 left-3.5 z-10 flex items-center gap-2 text-[10px] font-mono tracking-wider text-cyan-300/95">
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>3D ORBITAL TELEMETRY // {demoMode ? "SIMULATED" : "LIVE"}</span>
      </div>

      {/* Top-right interactive hint */}
      <div className="pointer-events-none absolute top-3 right-3.5 z-10 text-[10px] font-mono text-zinc-400 bg-black/40 px-2 py-0.5 rounded border border-white/10">
        Drag to orbit
      </div>

      {/* Bottom-left telemetry readout */}
      <div className="pointer-events-none absolute bottom-3 left-3.5 z-10 space-y-0.5 text-[10px] font-mono text-zinc-300/90">
        <div>
          ACTIVE SIGNALS: <span className="text-cyan-300">{signalCount}</span>
        </div>
        <div>
          CONSTELLATION: <span className="text-indigo-300">3 SATS IN LEO/MEO</span>
        </div>
      </div>
    </div>
  );
}
