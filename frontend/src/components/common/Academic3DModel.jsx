import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js 3D Academic Model (Mortarboard + Faceted Core + Orbital Rings)
 * Responds dynamically to cursor rollover with 3D tracking, scale lift, orbit boost,
 * and a cursor-following specular spotlight.
 */
export default function Academic3DModel({ className = '', height = 430, compact = false }) {
  const mountRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, hovered: false });
  const [hovered, setHovered] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let animationFrameId;
    let resizeObserver;

    const disposableGeometries = [];
    const disposableMaterials = [];
    const trackGeo = (g) => {
      disposableGeometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      disposableMaterials.push(m);
      return m;
    };

    try {
      const width = container.clientWidth || 400;
      const stageHeight = container.clientHeight || height;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / stageHeight, 0.1, 100);
      camera.position.set(0, 0.35, compact ? 5.9 : 5.4);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, stageHeight);
      renderer.setClearColor(0x000000, 0);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.9);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
      keyLight.position.set(4, 6, 5);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xfbbf24, 1.3);
      rimLight.position.set(-5, -2, -4);
      scene.add(rimLight);

      const cursorLight = new THREE.PointLight(0x7dd3fc, 1.8, 12);
      cursorLight.position.set(0, 1.2, 3.2);
      scene.add(cursorLight);

      // Root group controlled by cursor rollover + idle float
      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // 1. Faceted Academic Crystal Core
      const coreGeo = trackGeo(new THREE.IcosahedronGeometry(0.76, 1));
      const coreMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x0ea5e9,
          emissive: 0x0369a1,
          emissiveIntensity: 0.45,
          metalness: 0.25,
          roughness: 0.18,
          transmission: 0.25,
          transparent: true,
          opacity: 0.92,
          flatShading: true,
        })
      );
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.y = -0.22;
      rootGroup.add(coreMesh);

      // Wireframe lattice over core
      const wireGeo = trackGeo(new THREE.IcosahedronGeometry(0.84, 1));
      const wireMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xbae6fd,
          wireframe: true,
          transparent: true,
          opacity: 0.45,
        })
      );
      const wireMesh = new THREE.Mesh(wireGeo, wireMat);
      wireMesh.position.y = -0.22;
      rootGroup.add(wireMesh);

      // 2. 3D Graduation Mortarboard Cap floating above core
      const capGroup = new THREE.Group();
      capGroup.position.set(0, 1.05, 0);
      capGroup.rotation.z = -0.08;
      rootGroup.add(capGroup);

      const capNavyMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x0f2847,
          metalness: 0.45,
          roughness: 0.28,
        })
      );
      const goldMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xb45309,
          emissiveIntensity: 0.25,
          metalness: 0.8,
          roughness: 0.2,
        })
      );

      // Cap crown
      const crownGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.56, 0.36, 32));
      const crownMesh = new THREE.Mesh(crownGeo, capNavyMat);
      crownMesh.position.y = -0.15;
      capGroup.add(crownMesh);

      // Cap diamond board
      const boardGeo = trackGeo(new THREE.BoxGeometry(1.55, 0.08, 1.55));
      const boardMesh = new THREE.Mesh(boardGeo, capNavyMat);
      boardMesh.rotation.y = Math.PI / 4;
      boardMesh.position.y = 0.08;
      capGroup.add(boardMesh);

      // Crisp sky-blue edge highlight around mortarboard
      const boardEdges = trackGeo(new THREE.EdgesGeometry(boardGeo));
      const edgeMat = trackMat(
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
      );
      const boardOutline = new THREE.LineSegments(boardEdges, edgeMat);
      boardOutline.rotation.y = Math.PI / 4;
      boardOutline.position.y = 0.08;
      capGroup.add(boardOutline);

      // Gold center button
      const buttonGeo = trackGeo(new THREE.SphereGeometry(0.085, 16, 16));
      const buttonMesh = new THREE.Mesh(buttonGeo, goldMat);
      buttonMesh.position.y = 0.14;
      capGroup.add(buttonMesh);

      // Gold tassel arm + hanging drop
      const cordGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 10));
      const cordMesh = new THREE.Mesh(cordGeo, goldMat);
      cordMesh.rotation.z = Math.PI / 2;
      cordMesh.position.set(0.42, 0.13, 0);
      capGroup.add(cordMesh);

      const dropCordGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 10));
      const dropCordMesh = new THREE.Mesh(dropCordGeo, goldMat);
      dropCordMesh.position.set(0.84, -0.1, 0);
      capGroup.add(dropCordMesh);

      const tasselGeo = trackGeo(new THREE.ConeGeometry(0.075, 0.22, 14));
      const tasselMesh = new THREE.Mesh(tasselGeo, goldMat);
      tasselMesh.position.set(0.84, -0.38, 0);
      capGroup.add(tasselMesh);

      // 3. Three Orbital Rings + Glowing Score Satellites (IT1, IT2, /40)
      const ringConfigs = [
        { radius: 1.48, tube: 0.022, color: 0x38bdf8, tiltX: 1.12, tiltZ: 0.35, speed: 0.65 },
        { radius: 1.72, tube: 0.018, color: 0x34d399, tiltX: 1.25, tiltZ: -0.58, speed: -0.5 },
        { radius: 1.94, tube: 0.015, color: 0xfbbf24, tiltX: 0.85, tiltZ: 0.82, speed: 0.38 },
      ];

      const orbitalGroups = ringConfigs.map((cfg) => {
        const orbit = new THREE.Group();
        orbit.position.y = -0.22;
        orbit.rotation.x = cfg.tiltX;
        orbit.rotation.z = cfg.tiltZ;

        const torusGeo = trackGeo(new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 96));
        const torusMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: cfg.color,
            transparent: true,
            opacity: 0.65,
          })
        );
        const torus = new THREE.Mesh(torusGeo, torusMat);
        orbit.add(torus);

        const nodeGeo = trackGeo(new THREE.SphereGeometry(0.08, 16, 16));
        const nodeMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: cfg.color,
            emissive: cfg.color,
            emissiveIntensity: 0.85,
          })
        );
        const node = new THREE.Mesh(nodeGeo, nodeMat);
        node.position.set(cfg.radius, 0, 0);
        orbit.add(node);

        rootGroup.add(orbit);
        return { orbit, torusMat, speed: cfg.speed };
      });

      // 4. Subtle 3D Particle Field
      const particleCount = 70;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const r = 1.9 + Math.random() * 1.4;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
      const particleGeo = trackGeo(new THREE.BufferGeometry());
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMat = trackMat(
        new THREE.PointsMaterial({
          color: 0x7dd3fc,
          size: 0.045,
          transparent: true,
          opacity: 0.6,
        })
      );
      const particles = new THREE.Points(particleGeo, particleMat);
      rootGroup.add(particles);

      // Resize handling
      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 400;
        const h = container.clientHeight || height;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      let idleAngle = 0;

      const animate = () => {
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;
        const { x, y, hovered: isHovered } = pointerRef.current;

        // Autonomous spin + cursor rollover tracking
        idleAngle += delta * (isHovered ? 0.25 : 0.45);

        const targetRotY = isHovered ? x * 0.85 : Math.sin(elapsed * 0.5) * 0.28 + idleAngle * 0.35;
        const targetRotX = isHovered ? -y * 0.55 : Math.cos(elapsed * 0.4) * 0.08;
        const targetScale = isHovered ? 1.1 : 1.0;

        rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.09;
        rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.09;

        const nextScale = rootGroup.scale.x + (targetScale - rootGroup.scale.x) * 0.1;
        rootGroup.scale.setScalar(nextScale);

        // Gentle floating motion
        rootGroup.position.y = Math.sin(elapsed * 1.4) * 0.08;

        // Core spin + rollover glow
        coreMesh.rotation.y += delta * (isHovered ? 1.1 : 0.4);
        coreMesh.rotation.x += delta * 0.22;
        wireMesh.rotation.copy(coreMesh.rotation);
        coreMat.emissiveIntensity += ((isHovered ? 0.85 : 0.45) - coreMat.emissiveIntensity) * 0.1;
        wireMat.opacity += ((isHovered ? 0.8 : 0.45) - wireMat.opacity) * 0.1;

        // Mortarboard parallax tilt on cursor rollover
        capGroup.position.y = 1.05 + Math.sin(elapsed * 2.0) * 0.05;
        capGroup.rotation.y = isHovered ? x * 0.45 : Math.sin(elapsed * 0.7) * 0.2;
        capGroup.rotation.x = isHovered ? -y * 0.25 : 0.06;

        // Orbital rings spin faster & brighten on rollover
        const orbitMult = isHovered ? 2.6 : 1.0;
        orbitalGroups.forEach((item) => {
          item.orbit.rotation.y += delta * item.speed * orbitMult;
          item.torusMat.opacity += ((isHovered ? 0.92 : 0.6) - item.torusMat.opacity) * 0.1;
        });

        // Particle drift
        particles.rotation.y -= delta * (isHovered ? 0.35 : 0.12);

        // Cursor-tracking spotlight
        cursorLight.position.x += ((isHovered ? x * 3.5 : Math.sin(elapsed) * 1.5) - cursorLight.position.x) * 0.12;
        cursorLight.position.y += ((isHovered ? y * 2.5 + 0.5 : 1.2) - cursorLight.position.y) * 0.12;
        cursorLight.intensity += ((isHovered ? 3.2 : 1.8) - cursorLight.intensity) * 0.1;

        renderer.render(scene, camera);
        animationFrameId = requestAnimationFrame(animate);
      };

      animate();
    } catch {
      setWebglFailed(true);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (resizeObserver) resizeObserver.disconnect();
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      if (renderer) renderer.dispose();
    };
  }, [height, compact]);

  const handlePointerMove = (e) => {
    const el = mountRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerEnter = () => {
    pointerRef.current.hovered = true;
    setHovered(true);
  };

  const handlePointerLeave = () => {
    pointerRef.current.hovered = false;
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    setHovered(false);
  };

  if (webglFailed) {
    return null;
  }

  return (
    <div
      className={`relative select-none cursor-grab active:cursor-grabbing group ${className}`}
      style={{ height }}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      {/* Ambient backdrop halo that brightens on cursor rollover */}
      <div
        className={`pointer-events-none absolute inset-6 rounded-full blur-3xl transition-all duration-500 ${
          hovered ? 'bg-sky-400/30 scale-110' : 'bg-sky-500/15 scale-95'
        }`}
      />

      {/* Interactive WebGL Canvas Mount */}
      <div ref={mountRef} className="w-full h-full relative z-10" />

      {/* Interactive Rollover Indicator Pill */}
      {!compact && (
        <div
          className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-semibold border backdrop-blur-md transition-all duration-300 ${
            hovered
              ? 'bg-sky-500/25 border-sky-300/60 text-white shadow-[0_0_20px_rgba(56,189,248,0.45)]'
              : 'bg-navy-900/65 border-white/15 text-sky-200/90'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full transition-colors ${
              hovered ? 'bg-emerald-400 animate-ping' : 'bg-sky-400'
            }`}
          />
          <span>{hovered ? '3D Rollover Active • Move Cursor to Rotate' : 'Hover for Interactive 3D Model'}</span>
        </div>
      )}
    </div>
  );
}
