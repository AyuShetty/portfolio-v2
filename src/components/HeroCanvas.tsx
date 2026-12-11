"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SHADER_THEMES, type ShaderThemeId } from "@/lib/themes";

interface HeroCanvasProps {
  theme: ShaderThemeId;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uDisplacement;
  uniform vec2 uMouse;
  uniform float uVelocity;

  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vViewPosition;
  varying float vNoise;
  varying float vRipple;

  // Ashima 3D Simplex Noise
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float evalDisplacement(vec3 p, out float rawNoise, out float ripple) {
    float t = uTime * uSpeed;
    float n1 = snoise(p * 1.35 + vec3(t * 0.55, t * 0.35, -t * 0.4));
    float n2 = snoise(p * 2.75 - vec3(t * 0.7, -t * 0.45, t * 0.5)) * 0.42;
    rawNoise = n1 + n2;

    // Cursor-driven localized ripple + magnetic repulsion
    vec3 mouseWorld = vec3(uMouse * 2.1, 1.15);
    float dist = distance(p, mouseWorld);
    float falloff = exp(-dist * 1.45);
    float wave = sin(dist * 10.5 - uTime * 7.5) * falloff;
    ripple = wave * (0.14 + uVelocity * 0.36) + falloff * (0.08 + uVelocity * 0.22);

    return rawNoise * uDisplacement + ripple;
  }

  void main() {
    float rawNoise = 0.0;
    float ripple = 0.0;
    float disp = evalDisplacement(position, rawNoise, ripple);
    vec3 displaced = position + normal * disp;

    // Finite-difference normal reconstruction for crisp liquid speculars
    float eps = 0.02;
    vec3 tangent = normalize(cross(normal, abs(normal.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 bitangent = normalize(cross(normal, tangent));

    float nA; float rA;
    float nB; float rB;
    vec3 pA = position + tangent * eps;
    vec3 pB = position + bitangent * eps;
    vec3 dispA = pA + normal * evalDisplacement(pA, nA, rA);
    vec3 dispB = pB + normal * evalDisplacement(pB, nB, rB);

    vec3 perturbedNormal = normalize(cross(dispA - displaced, dispB - displaced));
    if (dot(perturbedNormal, normal) < 0.0) {
      perturbedNormal = -perturbedNormal;
    }

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vec4 mvPos = viewMatrix * worldPos;

    vNoise = rawNoise;
    vRipple = ripple;
    vWorldPosition = worldPos.xyz;
    vViewPosition = -mvPos.xyz;
    vNormal = normalize(normalMatrix * perturbedNormal);

    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uRimColor;
  uniform float uIridescence;

  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vViewPosition;
  varying float vNoise;
  varying float vRipple;

  vec3 iridescentPalette(float t) {
    // Subtle luxury pearl, brushed titanium, and warm champagne sheen (zero neon)
    vec3 pearl = vec3(0.95, 0.94, 0.91);
    vec3 silver = vec3(0.76, 0.77, 0.80);
    vec3 champagne = vec3(0.84, 0.71, 0.55);
    float w1 = 0.5 + 0.5 * cos(6.28318 * t);
    float w2 = 0.5 + 0.5 * sin(6.28318 * t * 0.7);
    return mix(mix(silver, pearl, w1), champagne, w2 * 0.45);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPosition);

    // Fresnel rim calculation
    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - NdotV, 2.65);

    // Studio key, fill, and rim directional lights
    vec3 L1 = normalize(vec3(3.2, 4.0, 3.8));
    vec3 L2 = normalize(vec3(-3.8, -1.6, 2.2));
    vec3 L3 = normalize(vec3(0.4, -3.5, -2.5));

    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);

    float spec1 = pow(max(dot(N, H1), 0.0), 72.0);
    float spec2 = pow(max(dot(N, H2), 0.0), 36.0);

    // Pseudo studio reflection bands (liquid chrome horizon)
    vec3 R = reflect(-V, N);
    float envBand = smoothstep(-0.15, 0.55, R.y) * 0.65 + smoothstep(0.3, 0.95, sin(R.x * 3.5 + uTime * 0.35)) * 0.25;

    // Iridescent thin-film shift modulated by view angle & surface noise
    vec3 irid = iridescentPalette(fresnel * 1.45 + vNoise * 0.28 + uTime * 0.05);

    // Core dark obsidian-chrome base
    vec3 color = uBaseColor * (0.45 + diff1 * 0.65 + diff2 * 0.35);

    // Chrome specular reflection layer
    vec3 chromeSheen = mix(uSecondaryColor, vec3(0.96, 0.98, 1.0), 0.55);
    color += chromeSheen * envBand * (0.28 + fresnel * 0.45);
    color += vec3(1.0) * spec1 * 1.15;
    color += uAccentColor * spec2 * 0.45;

    // Iridescent + theme rim glow
    vec3 rimMix = mix(uRimColor, irid, uIridescence);
    color += rimMix * fresnel * 1.25;

    // Cursor ripple energy highlight
    float rippleGlow = clamp(abs(vRipple) * 2.4, 0.0, 1.0);
    color += uAccentColor * rippleGlow * 0.45;

    // Subtle crest contour modulation
    float crest = smoothstep(0.25, 0.85, vNoise);
    color = mix(color, color + uAccentColor * 0.16, crest * 0.4);

    // Soft filmlike tone mapping
    color = color / (color + vec3(0.75));
    color = pow(color, vec3(0.94));

    gl_FragColor = vec4(color, 1.0);
  }
`;

interface PointerTracker {
  x: number;
  y: number;
  vx: number;
  vy: number;
  smoothX: number;
  smoothY: number;
  smoothVel: number;
}

export function HeroCanvas({ theme }: HeroCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<ShaderThemeId>(theme);
  const pointerRef = useRef<PointerTracker>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    smoothX: 0,
    smoothY: 0,
    smoothVel: 0,
  });

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ua = navigator.userAgent;
    const isSafari =
      /Safari/i.test(ua) &&
      !/Chrome|Chromium|CriOS|Edg|OPR|Android/i.test(ua);
    const isMobile =
      window.matchMedia?.("(pointer: coarse)").matches ||
      window.innerWidth < 768;
    const isSafariOrMobile = isSafari || isMobile;
    const maxDpr = isSafariOrMobile ? 1.25 : 1.75;

    const initial = SHADER_THEMES[themeRef.current] ?? SHADER_THEMES.titanium;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const uniforms = {
      uTime: { value: 0 },
      uSpeed: { value: initial.speed },
      uDisplacement: { value: initial.displacementScale },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uVelocity: { value: 0 },
      uBaseColor: { value: new THREE.Color(initial.baseHex) },
      uAccentColor: { value: new THREE.Color(initial.accentHex) },
      uSecondaryColor: { value: new THREE.Color(initial.secondaryHex) },
      uRimColor: { value: new THREE.Color(initial.rimHex) },
      uIridescence: {
        value:
          themeRef.current === "titanium"
            ? 0.55
            : themeRef.current === "alabaster"
              ? 0.65
              : themeRef.current === "bronze"
                ? 0.28
                : 0.18,
      },
    };

    const sculptureGeo = new THREE.IcosahedronGeometry(
      1.32,
      isSafariOrMobile ? 20 : 28
    );
    const sculptureMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      wireframe: initial.wireframe,
    });
    const sculptureMesh = new THREE.Mesh(sculptureGeo, sculptureMat);
    scene.add(sculptureMesh);

    const ringGeo = new THREE.TorusGeometry(2.08, 0.0045, 16, 180);
    const ringMat = new THREE.MeshBasicMaterial({
      color: initial.accentHex,
      transparent: true,
      opacity: 0.28,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.set(Math.PI * 0.38, 0, 0);
    scene.add(ringMesh);

    const particleCount = isSafariOrMobile ? 220 : 420;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 1.3) * 24634.6345;
      const s3 = Math.sin(i * 39.425 + 2.7) * 19534.2341;

      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      const radius = 2.4 + r1 * 5.2;
      const theta = r2 * Math.PI * 2;
      const phi = Math.acos(2 * r3 - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi) - 1.0;
      scales[i] = 0.4 + r1 * 0.8;
    }

    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    particleGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));

    const particleMat = new THREE.PointsMaterial({
      color: initial.accentHex,
      size: 0.022,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pointsMesh = new THREE.Points(particleGeo, particleMat);
    scene.add(pointsMesh);

    const targetColors = {
      base: new THREE.Color(),
      accent: new THREE.Color(),
      secondary: new THREE.Color(),
      rim: new THREE.Color(),
    };

    const fovRad = THREE.MathUtils.degToRad(42);
    let viewportWidth = 2 * Math.tan(fovRad / 2) * 4.6 * (width / height);

    const handleResize = () => {
      const nextW = Math.max(1, container.clientWidth);
      const nextH = Math.max(1, container.clientHeight);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(nextW, nextH, false);
      viewportWidth = 2 * Math.tan(fovRad / 2) * 4.6 * camera.aspect;
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let lastX = 0;
    let lastY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;

      pointerRef.current.vx = nx - lastX;
      pointerRef.current.vy = ny - lastY;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;

      lastX = nx;
      lastY = ny;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let rafId = 0;
    let isVisible = true;
    let lastAppliedTheme: ShaderThemeId = themeRef.current;
    let prevTime = performance.now();
    let elapsedTime = 0;

    const animate = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);

      const dt = Math.min((now - prevTime) * 0.001, 0.05);
      prevTime = now;
      elapsedTime += dt;

      const activeTheme = themeRef.current;
      const themeCfg = SHADER_THEMES[activeTheme];
      if (activeTheme !== lastAppliedTheme) {
        lastAppliedTheme = activeTheme;
        sculptureMat.wireframe = themeCfg.wireframe;
        ringMat.color.set(themeCfg.accentHex);
        particleMat.color.set(themeCfg.accentHex);
      }

      const p = pointerRef.current;
      p.smoothX = THREE.MathUtils.lerp(p.smoothX, p.x, 1 - Math.exp(-8 * dt));
      p.smoothY = THREE.MathUtils.lerp(p.smoothY, p.y, 1 - Math.exp(-8 * dt));
      const speedMag = Math.min(1.5, Math.hypot(p.vx, p.vy) * 18);
      p.smoothVel = THREE.MathUtils.lerp(
        p.smoothVel,
        speedMag,
        1 - Math.exp(-6 * dt)
      );
      p.vx *= 0.86;
      p.vy *= 0.86;

      uniforms.uTime.value = elapsedTime;
      uniforms.uMouse.value.set(p.smoothX, p.smoothY);
      uniforms.uVelocity.value = p.smoothVel;

      uniforms.uSpeed.value = THREE.MathUtils.lerp(
        uniforms.uSpeed.value,
        themeCfg.speed,
        1 - Math.exp(-4 * dt)
      );
      uniforms.uDisplacement.value = THREE.MathUtils.lerp(
        uniforms.uDisplacement.value,
        themeCfg.displacementScale,
        1 - Math.exp(-4 * dt)
      );

      const targetIrid =
        activeTheme === "titanium"
          ? 0.55
          : activeTheme === "alabaster"
            ? 0.65
            : activeTheme === "bronze"
              ? 0.28
              : 0.18;
      uniforms.uIridescence.value = THREE.MathUtils.lerp(
        uniforms.uIridescence.value,
        targetIrid,
        1 - Math.exp(-4 * dt)
      );

      targetColors.base.set(themeCfg.baseHex);
      targetColors.accent.set(themeCfg.accentHex);
      targetColors.secondary.set(themeCfg.secondaryHex);
      targetColors.rim.set(themeCfg.rimHex);

      const colorLerp = 1 - Math.exp(-5 * dt);
      uniforms.uBaseColor.value.lerp(targetColors.base, colorLerp);
      uniforms.uAccentColor.value.lerp(targetColors.accent, colorLerp);
      uniforms.uSecondaryColor.value.lerp(targetColors.secondary, colorLerp);
      uniforms.uRimColor.value.lerp(targetColors.rim, colorLerp);

      const responsiveScale = viewportWidth < 5 ? 0.78 : 1.0;
      sculptureMesh.scale.setScalar(responsiveScale);
      sculptureMesh.rotation.y += dt * 0.16;
      sculptureMesh.rotation.x = THREE.MathUtils.lerp(
        sculptureMesh.rotation.x,
        -p.smoothY * 0.35,
        1 - Math.exp(-4 * dt)
      );
      sculptureMesh.rotation.z = THREE.MathUtils.lerp(
        sculptureMesh.rotation.z,
        p.smoothX * 0.22,
        1 - Math.exp(-4 * dt)
      );

      ringMesh.rotation.z -= dt * 0.12;
      ringMesh.rotation.x = Math.PI * 0.38 + p.smoothY * 0.18;
      ringMesh.rotation.y = p.smoothX * 0.25;

      pointsMesh.rotation.y = elapsedTime * 0.025 + p.smoothX * 0.14;
      pointsMesh.rotation.x = THREE.MathUtils.lerp(
        pointsMesh.rotation.x,
        -p.smoothY * 0.1,
        1 - Math.exp(-3 * dt)
      );

      renderer.render(scene, camera);
    };

    const heroTarget = document.getElementById("act-01") ?? container;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!isVisible) {
            isVisible = true;
            prevTime = performance.now();
            if (!rafId) {
              rafId = window.requestAnimationFrame(animate);
            }
          }
        } else {
          isVisible = false;
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(heroTarget);

    rafId = window.requestAnimationFrame(animate);

    return () => {
      visibilityObserver.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      resizeObserver.disconnect();
      sculptureGeo.dispose();
      sculptureMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-0"
      data-cursor="WARP"
      aria-label="Interactive 3D liquid chrome WebGL sculpture"
    />
  );
}
