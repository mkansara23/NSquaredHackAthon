import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

function ServerRack3D({ position, rack }) {
  const meshRef = useRef()

  const getColor = () => {
    switch (rack.status) {
      case 'critical':
        return '#ef4444'
      case 'warning':
        return '#f59e0b'
      default:
        return '#10b981'
    }
  }

  const getGlowIntensity = () => {
    switch (rack.status) {
      case 'critical':
        return 0.8
      case 'warning':
        return 0.5
      default:
        return 0.2
    }
  }

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1
      
      if (rack.status !== 'ok') {
        const glow = getGlowIntensity() + Math.sin(state.clock.elapsedTime * 2) * 0.2
        meshRef.current.material.emissiveIntensity = glow
      }
    }
  })

  const color = getColor()
  const emissiveColor = new THREE.Color(color).multiplyScalar(getGlowIntensity())

  return (
    <group position={position} ref={meshRef}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.5, 3, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={emissiveColor}
          metalness={0.8}
          roughness={0.2}
          emissiveIntensity={getGlowIntensity()}
        />
      </mesh>

      <Text
        position={[0, 2, 0.6]}
        fontSize={0.3}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {rack.id || rack.rackId}
      </Text>

      <mesh position={[0.8, 1.5, 0.6]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={emissiveColor}
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  )
}

export default ServerRack3D

