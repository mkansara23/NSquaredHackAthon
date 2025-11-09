import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import { useRackData } from '../hooks/useRackData'
import ServerRack3D from './ServerRack3D'

function Rack3D({ theme }) {
  const { racks } = useRackData()

  return (
    <div className="w-full h-[600px] rounded-lg overflow-hidden">
      <Canvas camera={{ position: [15, 10, 15], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, 10, -10]} intensity={0.5} color="#0099ff" />
        <Environment preset="night" />
        
        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#1a1a2e" metalness={0.3} roughness={0.7} />
        </mesh>

        {/* Grid lines */}
        <gridHelper args={[40, 40, '#2a3a5e', '#2a3a5e']} />

        {/* Server Racks */}
        {racks.slice(0, 16).map((rack, index) => {
          const row = Math.floor(index / 4)
          const col = index % 4
          const x = (col - 1.5) * 4
          const z = (row - 1.5) * 4

          return (
            <ServerRack3D
              key={rack.id || rack.rackId}
              position={[x, 0, z]}
              rack={rack}
            />
          )
        })}
        
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={30}
        />
      </Canvas>
    </div>
  )
}

export default Rack3D

