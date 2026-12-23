import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import hero3dBg from '../../assets/hero-3d-bg.jpg';

/**
 * Full-page 3D interactive backdrop combining the studio-rendered 3D EduTrack
 * pedestal/campus scene with full-viewport 3D cursor-rollover perspective tilt,
 * cursor-following spotlight glow, and live WebGL shimmering orbital particles.
 */
export default function FullPage3DBackground({ subtle = false }) {
  const stageRef = useRef(null);
  const canvasMountRef = useRef(null);
  const glowRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const stageEl = stageRef.current;
    const glowEl = glowRef.current;
    const mountEl = canvasMountRef.current;
    if (!stageEl || !mountEl) return;

    const pointer = { x: 0, y: 0, px: 50, py: 50, active: false };
    let currentRotX = 0;
    let currentRotY = 0;
    let currentTx = 0;
    let currentTy = 0;

    const handlePointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.x = Math.max(-1, Math.min(1, nx));
      pointer.y = Math.max(-1, Math.min(1, ny));
      pointer.px = (e.clientX / window.innerWidth) * 100;
      pointer.py = (e.clientY / window.innerHeight) * 100;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    let renderer;
    let animationFrameId;
    const disposableGeometries = [];
    const disposableMaterials = [];

    try {
      const width = window.innerWidth || 1280;
      const height = window.innerHeight || 720;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0, 7.5);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      mountEl.innerHTML = '';
      mountEl.appendChild(renderer.domElement);

      // Subtle glowing 3D orbital energy rings & stardust aligned over the pedestal hologram
      const holoOverlay = new THREE.Group();
      const isDesktop = width >= 1024;
      holoOverlay.position.set(isDesktop ? 1.55 : 0, 0.5, 0);
      scene.add(holoOverlay);

      const ringGeo1 = new THREE.TorusGeometry(1.9, 0.012, 10, 100);
      const ringMat1 = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: subtle ? 0.14 : 0.32,
      });
      disposableGeometries.push(ringGeo1);
      disposableMaterials.push(ringMat1);
      const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
      ring1.rotation.set(1.18, 0.25, 0.32);
      holoOverlay.add(ring1);

      const ringGeo2 = new THREE.TorusGeometry(2.15, 0.01, 10, 100);
      const ringMat2 = new THREE.MeshBasicMaterial({
        color: 0xa78bfa,
        transparent: true,
        opacity: subtle ? 0.12 : 0.26,
      });
      disposableGeometries.push(ringGeo2);
      disposableMaterials.push(ringMat2);
      const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
      ring2.rotation.set(1.26, -0.3, -0.45);
      holoOverlay.add(ring2);

      // Floating luminous stardust particles across the full viewport
      const particleCount = 140;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0x7dd3fc,
        size: 0.048,
        transparent: true,
        opacity: subtle ? 0.25 : 0.55,
      });
      disposableGeometries.push(pGeo);
      disposableMaterials.push(pMat);
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      const handleResize = () => {
        if (!renderer) return;
        const w = window.innerWidth || 1280;
        const h = window.innerHeight || 720;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        holoOverlay.position.x = w >= 1024 ? 1.55 : 0;
      };

      window.addEventListener('resize', handleResize);
      const clock = new THREE.Clock();

      const animate = () => {
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;
        const { x, y, px, py, active } = pointer;

        // Smooth full-page 3D tilt & parallax on the studio render
        const targetRotY = active ? x * 4.2 : Math.sin(elapsed * 0.4) * 1.0;
        const targetRotX = active ? y * 3.2 : Math.cos(elapsed * 0.35) * 0.6;
        const targetTx = active ? -x * 16 : 0;
        const targetTy = active ? y * 12 : 0;

        currentRotX += (targetRotX - currentRotX) * 0.08;
        currentRotY += (targetRotY - currentRotY) * 0.08;
        currentTx += (targetTx - currentTx) * 0.08;
        currentTy += (targetTy - currentTy) * 0.08;

        stageEl.style.transform = `perspective(1400px) rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg) translate3d(${currentTx.toFixed(1)}px, ${currentTy.toFixed(1)}px, 0) scale(1.06)`;

        if (glowEl) {
          glowEl.style.opacity = active ? (subtle ? '0.25' : '0.48') : '0.18';
          glowEl.style.background = `radial-gradient(520px circle at ${px}% ${py}%, rgba(56, 189, 248, 0.28), rgba(139, 92, 246, 0.12) 45%, transparent 72%)`;
        }

        // WebGL orbital shimmer & cursor parallax
        const speedMult = active ? 2.1 : 1.0;
        ring1.rotation.z += delta * 0.32 * speedMult;
        ring2.rotation.z -= delta * 0.24 * speedMult;
        holoOverlay.rotation.y += ((active ? x * 0.35 : 0) - holoOverlay.rotation.y) * 0.06;
        holoOverlay.rotation.x += ((active ? -y * 0.22 : 0) - holoOverlay.rotation.x) * 0.06;

        particles.rotation.y += delta * 0.03;
        particles.position.x += ((active ? -x * 0.35 : 0) - particles.position.x) * 0.06;
        particles.position.y += ((active ? -y * 0.25 : 0) - particles.position.y) * 0.06;

        renderer.render(scene, camera);
        animationFrameId = requestAnimationFrame(animate);
      };

      animate();

      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        document.removeEventListener('mouseleave', handlePointerLeave);
        window.removeEventListener('resize', handleResize);
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        disposableGeometries.forEach((g) => g.dispose());
        disposableMaterials.forEach((m) => m.dispose());
        if (renderer) renderer.dispose();
      };
    } catch {
      setWebglFailed(true);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    }
  }, [subtle]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#03091a]">
      {/* Full-Page 3D Studio Scene with Cursor-Rollover Perspective Tilt */}
      <div
        ref={stageRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: 'perspective(1400px) scale(1.06)' }}
      >
        <img
          src={hero3dBg}
          alt="EduTrack 3D Academic Stage"
          className={`w-full h-full object-cover object-center ${subtle ? 'opacity-40' : 'opacity-95'}`}
        />
      </div>

      {/* Subtle readability gradient on left side only */}
      <div
        className={`absolute inset-0 ${
          subtle
            ? 'bg-gradient-to-br from-navy-900/85 via-navy-900/75 to-navy-900/85'
            : 'bg-gradient-to-r from-[#03091a]/88 via-[#03091a]/35 to-transparent'
        }`}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#03091a]/25 via-transparent to-[#03091a]/80" />

      {/* Cursor-following Volumetric Light */}
      <div
        ref={glowRef}
        className="absolute inset-0 mix-blend-screen transition-opacity duration-300"
        style={{ opacity: 0.18 }}
      />

      {/* WebGL Shimmering Orbital Rings & Stardust */}
      {!webglFailed && (
        <div ref={canvasMountRef} className="absolute inset-0 mix-blend-screen" />
      )}
    </div>
  );
}
