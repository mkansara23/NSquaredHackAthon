import { useRef, useState } from 'react'
import { Text, Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function ServerRack3D({ position, rack, onHover, onUnhover, onClick, selected }) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)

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
    if (meshRef.current && meshRef.current.material && rack.status !== 'ok') {
      const glow =
        getGlowIntensity() + Math.sin(state.clock.elapsedTime * 2) * 0.1
      meshRef.current.material.emissiveIntensity = glow
    }
  })

  const color = getColor()
  const emissiveColor = new THREE.Color(color).multiplyScalar(
    getGlowIntensity()
  )

  const handlePointerOver = (e) => {
    e.stopPropagation()
    setHovered(true)
    if (onHover) onHover(rack, e)
  }

  const handlePointerOut = (e) => {
    e.stopPropagation()
    setHovered(false)
    if (onUnhover) onUnhover()
  }

  const handleClick = (e) => {
    e.stopPropagation()
    if (onClick) onClick()
  }

  return (
    <group position={position}>
      {/* Main Rack Body */}
      <mesh
        ref={meshRef}
        castShadow
        receiveShadow
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
        scale={
          selected
            ? [1.2, 1.2, 1.2]
            : hovered
            ? [1.05, 1.05, 1.05]
            : [1, 1, 1]
        }
      >
        <boxGeometry args={[1.5, 3, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={emissiveColor}
          metalness={0.8}
          roughness={0.2}
          emissiveIntensity={getGlowIntensity()}
        />
      </mesh>

      {/* Rack Label */}
      <Text
        position={[0, 2.2, 0.6]}
        fontSize={0.3}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {rack.id || rack.rackId}
      </Text>

      {/* Status Indicator Light */}
      <mesh position={[0.8, 1.5, 0.6]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={emissiveColor}
          emissiveIntensity={1}
        />
      </mesh>

      {/* Hover Tooltip */}
      {hovered && !selected && (
        <Html
          position={[0, 3.6, 0]}
          center
          distanceFactor={10}
          style={{ pointerEvents: 'none' }}
        >
          <div className="bg-gray-900/95 backdrop-blur-sm border border-cyan-500/50 rounded-lg p-3 shadow-xl min-w-[200px]">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-cyan-400 text-sm">
                {rack.id || rack.rackId}
              </h3>
              <span
                className={`px-2 py-1 rounded text-xs font-semibold ${
                  rack.status === 'critical'
                    ? 'bg-red-500/20 text-red-400'
                    : rack.status === 'warning'
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : 'bg-green-500/20 text-green-400'
                }`}
              >
                {rack.status.toUpperCase()}
              </span>
            </div>
            <div className="space-y-1 text-xs text-gray-300">
              <div className="flex justify-between">
                <span className="text-gray-400">Temperature:</span>
                <span className="text-white font-medium">{rack.temp}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Power:</span>
                <span className="text-white font-medium">{rack.power}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Uptime:</span>
                <span className="text-white font-medium">
                  {rack.uptime} days
                </span>
              </div>
              {rack.nodes && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Nodes:</span>
                  <span className="text-white font-medium">{rack.nodes}</span>
                </div>
              )}
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

export default ServerRack3D