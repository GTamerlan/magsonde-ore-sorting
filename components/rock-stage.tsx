'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

type RockStageProps = {
  scan: number;
  revealing: boolean;
};

function makeRockGeometry() {
  const geometry = new THREE.IcosahedronGeometry(1.72, 5);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const vertex = new THREE.Vector3();

  for (let i = 0; i < position.count; i += 1) {
    vertex.fromBufferAttribute(position, i);
    const direction = vertex.clone().normalize();
    const noise =
      Math.sin(direction.x * 6.7 + direction.y * 2.1) * 0.075 +
      Math.sin(direction.y * 9.2 - direction.z * 3.4) * 0.055 +
      Math.sin(direction.z * 12.4 + direction.x * 4.6) * 0.035;
    const flatten = 1 - Math.abs(direction.y) * 0.035;
    vertex.copy(direction.multiplyScalar((1.66 + noise) * flatten));
    vertex.y *= 0.92;
    vertex.z *= 0.94;
    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }

  geometry.computeVertexNormals();
  return geometry;
}

function Rock({ scan, revealing }: RockStageProps) {
  const group = useRef<THREE.Group>(null);
  const shellMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const scanPlane = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => makeRockGeometry(), []);
  const reduceMotion = useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    if (!group.current) return;
    if (!reduceMotion) {
      group.current.rotation.y += delta * 0.075;
      group.current.rotation.x = THREE.MathUtils.lerp(
        group.current.rotation.x,
        state.pointer.y * 0.09 - 0.08,
        0.035,
      );
      group.current.rotation.z = THREE.MathUtils.lerp(
        group.current.rotation.z,
        -state.pointer.x * 0.06,
        0.035,
      );
    }
    if (shellMaterial.current) {
      shellMaterial.current.opacity = THREE.MathUtils.lerp(
        shellMaterial.current.opacity,
        revealing ? 0.38 : 0.98,
        0.08,
      );
      shellMaterial.current.roughness = revealing ? 0.62 : 0.88;
    }
    if (scanPlane.current) {
      scanPlane.current.position.x = THREE.MathUtils.lerp(
        scanPlane.current.position.x,
        (scan - 0.5) * 3.15,
        0.11,
      );
      scanPlane.current.visible = revealing;
    }
  });

  return (
    <Float speed={reduceMotion ? 0 : 0.55} rotationIntensity={reduceMotion ? 0 : 0.08} floatIntensity={reduceMotion ? 0 : 0.16}>
      <group ref={group} rotation={[-0.08, -0.48, 0.08]}>
        <mesh geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial
            ref={shellMaterial}
            color="#72777a"
            metalness={0.08}
            roughness={0.88}
            transparent
            opacity={0.98}
            depthWrite
          />
        </mesh>

        <group visible={revealing}>
          <mesh position={[-0.5, 0.28, 0.35]} scale={[0.64, 0.27, 0.39]} rotation={[0.2, 0.4, -0.3]}>
            <icosahedronGeometry args={[0.72, 3]} />
            <meshStandardMaterial color="#c3873f" metalness={0.84} roughness={0.3} emissive="#593312" emissiveIntensity={0.13} />
          </mesh>
          <mesh position={[0.52, -0.42, 0.18]} scale={[0.38, 0.62, 0.25]} rotation={[-0.4, 0.25, 0.7]}>
            <icosahedronGeometry args={[0.62, 2]} />
            <meshStandardMaterial color="#d9a358" metalness={0.76} roughness={0.34} emissive="#624015" emissiveIntensity={0.12} />
          </mesh>
          <mesh position={[0.28, 0.62, -0.24]} scale={[0.24, 0.3, 0.52]} rotation={[0.55, 0.2, 0.1]}>
            <icosahedronGeometry args={[0.55, 2]} />
            <meshStandardMaterial color="#b77936" metalness={0.78} roughness={0.32} />
          </mesh>
        </group>

        <mesh ref={scanPlane} rotation={[0, Math.PI / 2, 0]} visible={false}>
          <planeGeometry args={[3.6, 3.8]} />
          <meshBasicMaterial color="#62d7ef" transparent opacity={0.055} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
    </Float>
  );
}

export function RockStage(props: RockStageProps) {
  const shell = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const element = shell.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '120px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="rock-canvas-shell" ref={shell}>
      <Canvas
        camera={{ position: [0, 0, 5.6], fov: 38 }}
        dpr={[1, 1.65]}
        frameloop={visible ? 'always' : 'never'}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        shadows
      >
        <ambientLight intensity={0.22} />
        <directionalLight position={[-4, 5, 5]} intensity={2.2} color="#dae8eb" castShadow />
        <pointLight position={[3.5, 0.5, 2]} intensity={26} distance={8} color="#80e7ff" />
        <pointLight position={[-3, -2, 1]} intensity={18} distance={7} color="#b98249" />
        <Rock {...props} />
      </Canvas>
    </div>
  );
}
