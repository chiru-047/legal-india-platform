import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, PerspectiveCamera, Stars } from '@react-three/drei';
import { useScroll, useTransform } from 'framer-motion';
import LegalIndiaLogo from './LegalIndiaLogo';

export default function Scene() {
  const { scrollYProgress } = useScroll();
  
  // As we scroll, the logo shrinks and moves slightly up to dock into the navbar
  const logoScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.2]);
  const logoY = useTransform(scrollYProgress, [0, 0.2], [0, 3.5]);

  return (
    <div className="fixed-3d-canvas" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 10 }}>
      <Canvas dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
        
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} color="#B45309" />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#1E3A8A" />

        <Suspense fallback={null}>
          <Environment preset="city" />
          <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
          <LegalIndiaLogo scrollYProgress={logoScale} />
        </Suspense>
      </Canvas>
    </div>
  );
}
