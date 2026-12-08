import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  Environment,
  Float,
  Lightformer,
  MeshDistortMaterial,
  MeshTransmissionMaterial,
  Sparkles,
} from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'

function CameraRig() {
  useFrame((state, delta) => {
    const step = Math.min(delta * 2.2, 1)
    state.camera.position.x += (state.pointer.x * 0.7 - state.camera.position.x) * step
    state.camera.position.y += (state.pointer.y * 0.45 - state.camera.position.y) * step
    state.camera.lookAt(0, 0, 0)
  })
  return null
}

function SpinningRing({
  position,
  scale,
  color,
  speed,
  tilt,
}: {
  position: [number, number, number]
  scale: number
  color: string
  speed: number
  tilt: [number, number, number]
}) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (!ref.current) return
    ref.current.rotation.z += delta * speed
    ref.current.rotation.x += delta * speed * 0.35
  })

  return (
    <mesh ref={ref} position={position} rotation={tilt} scale={scale}>
      <torusGeometry args={[1, 0.18, 32, 120]} />
      <meshStandardMaterial
        color={color}
        metalness={0.85}
        roughness={0.22}
        emissive={color}
        emissiveIntensity={0.12}
      />
    </mesh>
  )
}

function SceneContent() {
  const { viewport } = useThree()
  const reduce = useReducedMotion()

  const width = viewport.width
  const height = viewport.height
  const size = THREE.MathUtils.clamp(width / 11, 0.46, 1)
  const isCompact = width < 4.6

  const layout = useMemo(
    () => ({
      knot: [width * 0.315, height * 0.29, -0.8] as [number, number, number],
      blob: [-width * 0.4, -height * 0.44, -1.4] as [number, number, number],
      coralRing: [-width * 0.29, height * 0.32, -2] as [number, number, number],
      cyanRing: [width * 0.285, -height * 0.33, -1.6] as [number, number, number],
      pearl: [width * 0.4, -height * 0.02, 0.2] as [number, number, number],
    }),
    [width, height],
  )

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[6, 7, 8]} intensity={2.6} color="#ffe9dc" />
      <pointLight position={[-7, 3, 4]} intensity={60} color="#8b5cf6" distance={24} />
      <pointLight position={[7, -4, 3]} intensity={40} color="#22d3ee" distance={22} />
      <spotLight
        position={[0, 8, 2]}
        angle={0.7}
        penumbra={1}
        intensity={45}
        color="#ff8a5c"
        distance={20}
      />

      {!isCompact && (
        <Float speed={reduce ? 0 : 1.1} rotationIntensity={0.35} floatIntensity={1.1}>
          <mesh
            position={layout.knot}
            rotation={[0.4, 0.2, 0.1]}
            scale={1.02 * size}
          >
            <torusKnotGeometry args={[1.05, 0.33, 220, 36]} />
            <MeshTransmissionMaterial
              samples={4}
              resolution={192}
              thickness={0.75}
              chromaticAberration={0.32}
              anisotropicBlur={0.25}
              roughness={0.08}
              distortion={0.2}
              distortionScale={0.3}
              temporalDistortion={0.08}
              color="#efeaff"
              attenuationColor="#a78bfa"
              attenuationDistance={2.4}
            />
          </mesh>
        </Float>
      )}

      <Float speed={reduce ? 0 : 0.8} rotationIntensity={0.2} floatIntensity={0.8}>
        <mesh position={layout.blob} scale={1.35 * size}>
          <sphereGeometry args={[1, 64, 64]} />
          <MeshDistortMaterial
            color="#f2467a"
            emissive="#ff2e6a"
            emissiveIntensity={0.22}
            roughness={0.22}
            metalness={0.15}
            distort={0.42}
            speed={1.4}
          />
        </mesh>
      </Float>

      <SpinningRing
        position={layout.coralRing}
        scale={0.92 * size}
        color="#ff7a59"
        speed={reduce ? 0 : 0.14}
        tilt={[1.1, 0.35, 0.2]}
      />
      <SpinningRing
        position={layout.cyanRing}
        scale={0.62 * size}
        color="#22d3ee"
        speed={reduce ? 0 : -0.2}
        tilt={[0.6, 0.9, -0.3]}
      />

      <Float speed={reduce ? 0 : 1.4} floatIntensity={1.4} rotationIntensity={0.5}>
        <mesh position={layout.pearl} scale={0.34 * size}>
          <icosahedronGeometry args={[1, 1]} />
          <meshPhysicalMaterial
            color="#f5f3ff"
            metalness={0.2}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={1.4}
          />
        </mesh>
      </Float>

      <Sparkles
        count={reduce ? 24 : 70}
        scale={[width * 1.15, height * 0.95, 7]}
        size={1.7}
        speed={reduce ? 0 : 0.25}
        opacity={0.5}
        color="#b7a7ff"
        noise={0.6}
      />

      <Environment resolution={128} frames={1}>
        <Lightformer
          intensity={3}
          position={[0, 5, -9]}
          scale={[10, 6, 1]}
          color="#ffffff"
        />
        <Lightformer
          intensity={2.2}
          position={[-6, 1, 1]}
          scale={[5, 3, 1]}
          rotation={[0, Math.PI / 2, 0]}
          color="#8b5cf6"
        />
        <Lightformer
          intensity={2}
          position={[6, -1, 0]}
          scale={[5, 3, 1]}
          rotation={[0, -Math.PI / 2, 0]}
          color="#22d3ee"
        />
      </Environment>

      <CameraRig />
    </>
  )
}

export default function Background3D() {
  return (
    <Canvas
      className="scene-canvas"
      camera={{ position: [0, 0, 9], fov: 42 }}
      dpr={[1, 1.7]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop="always"
    >
      <Suspense fallback={null}>
        <SceneContent />
      </Suspense>
    </Canvas>
  )
}
