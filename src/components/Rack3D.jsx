import { useState, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import { useRackData } from '../hooks/useRackData'
import ServerRack3D from './ServerRack3D'
import * as THREE from 'three'

// 🔧 Camera controller with angled zoom to avoid blocking racks
function CameraController({ selectedRack }) {
  const { camera } = useThree()
  const targetPosition = useRef(new THREE.Vector3(12, 8, 12))
  const defaultPosition = new THREE.Vector3(12, 8, 12)
  const defaultLookAt = new THREE.Vector3(0, 0, 0)

  useFrame(() => {
    if (selectedRack && selectedRack.position) {
      const { x, y, z } = selectedRack.position

      // Move diagonally + slightly above the rack to avoid visual obstruction
      const offsetDirection = x > 0 ? -1 : 1
      const target = new THREE.Vector3(
        x + offsetDirection * 3,
        y + 4,
        z + 8
      )

      targetPosition.current.lerp(target, 0.05)
      camera.position.lerp(targetPosition.current, 0.05)
      camera.lookAt(x, y + 1.5, z)
    } else {
      camera.position.lerp(defaultPosition, 0.05)
      camera.lookAt(defaultLookAt)
    }
  })

  return null
}

function Rack3D({ theme }) {
  const { racks } = useRackData()
  const [hoveredRack, setHoveredRack] = useState(null)
  const [selectedRack, setSelectedRack] = useState(null)

  const handleRackHover = (rack) => setHoveredRack(rack)
  const handleRackUnhover = () => setHoveredRack(null)

  const handleRackClick = (rack, position) => {
    setSelectedRack({ ...rack, position })
  }

  const handleBackgroundClick = (e) => {
    if (e.target.type === 'Mesh') return
    setSelectedRack(null)
  }

  return (
    <div className="w-full h-[600px] rounded-lg overflow-hidden relative">
      <Canvas
        shadows
        camera={{ position: [12, 8, 12], fov: 55 }}
        onPointerMissed={handleBackgroundClick}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.2} />
        <pointLight position={[-10, 10, -10]} intensity={0.6} color="#0099ff" />
        <directionalLight position={[0, 10, 0]} intensity={0.5} />
        <Environment preset="night" />

        {/* FLOOR */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial
            color="#1a1a2e"
            metalness={0.3}
            roughness={0.7}
          />
        </mesh>

        <gridHelper args={[40, 40, '#2a3a5e', '#2a3a5e']} />

        {/* SERVER RACKS */}
        {racks.slice(0, 16).map((rack, index) => {
          const row = Math.floor(index / 4)
          const col = index % 4
          const x = (col - 1.5) * 4
          const z = (row - 1.5) * 4
          const position = [x, 1.5, z]

          return (
            <ServerRack3D
              key={rack.id || rack.rackId}
              position={position}
              rack={rack}
              onHover={handleRackHover}
              onUnhover={handleRackUnhover}
              onClick={() => handleRackClick(rack, { x, y: 1.5, z })}
              selected={selectedRack?.id === rack.id}
            />
          )
        })}

        <CameraController selectedRack={selectedRack} />

        <OrbitControls
          enablePan
          enableZoom
          enableRotate
          minDistance={3}
          maxDistance={100}
          enableDamping
          dampingFactor={0.05}
          makeDefault
        />
      </Canvas>

      {/* STATUS PANEL */}
      {selectedRack && (
        <div
          className={`absolute bottom-6 left-6 p-4 rounded-xl shadow-xl backdrop-blur-md ${
            theme === 'dark'
              ? 'bg-gray-900/80 border border-cyan-500/30'
              : 'bg-white/80 border border-cyan-200/50'
          }`}
        >
          <h3 className="font-bold text-lg text-cyan-400 mb-2">
            Rack {selectedRack.id?.replace(/rack\s*/i, '') || selectedRack.rackId?.replace(/rack\s*/i, '')}
          </h3>

          <div className="space-y-1 text-[13px] leading-snug">
            <div className="flex justify-between">
              <span>Status:</span>
              <span
                className={`font-semibold ${
                  selectedRack.status === 'critical'
                    ? 'text-red-400'
                    : selectedRack.status === 'warning'
                    ? 'text-yellow-400'
                    : 'text-green-400'
                }`}
              >
                {selectedRack.status.toUpperCase()}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Temperature:</span>
              <span className="text-sm font-medium">{selectedRack.temp}°C</span>
            </div>

            <div className="flex justify-between">
              <span>Power:</span>
              <span>{selectedRack.power}%</span>
            </div>

            <div className="flex justify-between">
              <span>Uptime:</span>
              <span>{selectedRack.uptime} days</span>
            </div>
          </div>

          <button
            onClick={() => setSelectedRack(null)}
            className="mt-3 px-3 py-1 text-xs bg-cyan-600 hover:bg-cyan-700 text-white rounded-md"
          >
            Close
          </button>
        </div>
      )}

      {/* TOOLTIP INFO */}
      {!selectedRack && (
        <div
          className={`absolute top-4 left-4 px-4 py-2 rounded-lg backdrop-blur-md ${
            theme === 'dark'
              ? 'bg-gray-900/80 border border-cyan-500/30'
              : 'bg-white/80 border border-cyan-200/50'
          }`}
        >
          <p
            className={`text-xs ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}
          >
            💡 Hover to preview, click a rack to zoom and inspect.
          </p>
        </div>
      )}
    </div>
  )
}

export default Rack3D