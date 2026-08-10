import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Box, Cylinder, Sphere, MeshTransmissionMaterial } from '@react-three/drei';

export default function LegalIndiaLogo({ scrollYProgress }) {
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Ambient rotation
      groupRef.current.rotation.y += delta * 0.2;
      
      // Sync scale with framer-motion MotionValue if provided
      if (scrollYProgress) {
        const currentScale = scrollYProgress.get();
        groupRef.current.scale.set(currentScale, currentScale, currentScale);
      }
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        {/* Central Pillar (Law/Structure) */}
        <Cylinder args={[0.2, 0.3, 2, 32]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#B45309" metalness={0.8} roughness={0.2} />
        </Cylinder>

        {/* Base */}
        <Box args={[1.5, 0.2, 1.5]} position={[0, -1.1, 0]}>
          <meshStandardMaterial color="#1E3A8A" metalness={0.5} roughness={0.5} />
        </Box>
        <Box args={[1.2, 0.2, 1.2]} position={[0, -0.9, 0]}>
          <meshStandardMaterial color="#B45309" metalness={0.8} roughness={0.2} />
        </Box>

        {/* Top Balance Bar */}
        <Box args={[2.5, 0.1, 0.2]} position={[0, 1, 0]}>
          <meshStandardMaterial color="#1E3A8A" metalness={0.5} roughness={0.5} />
        </Box>

        {/* Left Node (Citizens) */}
        <Sphere args={[0.3, 32, 32]} position={[-1.1, 0.5, 0]}>
          <MeshTransmissionMaterial 
            backside
            samples={4}
            thickness={0.5}
            chromaticAberration={0.05}
            anisotropy={0.1}
            distortion={0.1}
            distortionScale={0.3}
            temporalDistortion={0.1}
            color="#60A5FA"
          />
        </Sphere>
        
        {/* Right Node (AI/Tech) */}
        <Sphere args={[0.3, 32, 32]} position={[1.1, 0.5, 0]}>
          <MeshTransmissionMaterial 
            backside
            samples={4}
            thickness={0.5}
            chromaticAberration={0.05}
            anisotropy={0.1}
            distortion={0.1}
            distortionScale={0.3}
            temporalDistortion={0.1}
            color="#B45309"
          />
        </Sphere>

        {/* Connecting digital lines/accents */}
        <Cylinder args={[0.02, 0.02, 0.5, 8]} position={[-1.1, 0.8, 0]}>
          <meshStandardMaterial color="#ffffff" emissive="#60A5FA" emissiveIntensity={2} />
        </Cylinder>
        <Cylinder args={[0.02, 0.02, 0.5, 8]} position={[1.1, 0.8, 0]}>
          <meshStandardMaterial color="#ffffff" emissive="#B45309" emissiveIntensity={2} />
        </Cylinder>
      </Float>
    </group>
  );
}
