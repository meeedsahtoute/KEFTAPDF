import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sphere, MeshDistortMaterial, GradientTexture } from '@react-three/drei';
import * as THREE from 'three';

function AnimatedOrb({ position, color, speed = 1, distort = 0.4 }: any) {
  const mesh = useRef<THREE.Mesh>(null!);
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    mesh.current.position.y = position[1] + Math.sin(t * speed) * 0.5;
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <Sphere ref={mesh} args={[1, 64, 64]} position={position}>
        <MeshDistortMaterial
          color={color}
          speed={speed}
          distort={distort}
          radius={1}
        />
      </Sphere>
    </Float>
  );
}

export const Scene3D = () => {
  return (
    <div className="absolute inset-0 -z-10 opacity-40 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} />
        
        <AnimatedOrb position={[-2, 1, 0]} color="#4f46e5" speed={1.5} />
        <AnimatedOrb position={[3, -2, -1]} color="#10b981" speed={2} distort={0.6} />
        <AnimatedOrb position={[-4, -3, -2]} color="#f59e0b" speed={1} distort={0.3} />
        
        <mesh position={[0, 0, -5]} scale={[20, 20, 1]}>
          <planeGeometry />
          <meshBasicMaterial transparent opacity={0.1}>
            <GradientTexture
              stops={[0, 1]}
              colors={['#0f172a', '#1e293b']}
            />
          </meshBasicMaterial>
        </mesh>
      </Canvas>
    </div>
  );
};
