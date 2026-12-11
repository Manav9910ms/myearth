"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
export type MBlock = { type: "grass" | "stone" | "wood" | "glass"; x: number; y: number; z: number };
const colors: Record<MBlock["type"], string> = { grass: "#83ad60", stone: "#929a9e", wood: "#9a6840", glass: "#7bcbd2" };
function VoxelLayer({ blocks, type }: { blocks: MBlock[]; type: MBlock["type"] }) {
  const mesh = useMemo(() => {
    const selected = blocks.filter((b) => b.type === type);
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({
      color: colors[type], roughness: type === "glass" ? .2 : .86,
      transparent: type === "glass", opacity: type === "glass" ? .68 : 1
    });
    const instanced = new THREE.InstancedMesh(geometry, material, selected.length);
    const dummy = new THREE.Object3D();
    selected.forEach((block, i) => {
      dummy.position.set(block.x, block.y, block.z);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
    instanced.computeBoundingSphere();
    return instanced;
  }, [blocks, type]);
  if (!mesh.count) return null;
  return <primitive object={mesh} />;
}
export default function WorldViewer({ blocks }: { blocks: MBlock[] }) {
  const framing = useMemo(() => {
    if (!blocks.length) return { center: [0, 0, 0] as [number,number,number], distance: 24, ground: 12 };
    const xs=blocks.map(b=>b.x), ys=blocks.map(b=>b.y), zs=blocks.map(b=>b.z);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),minZ=Math.min(...zs),maxZ=Math.max(...zs);
    const span=Math.max(maxX-minX+1,maxY-minY+1,maxZ-minZ+1,8);
    return { center: [(minX+maxX)/2,(minY+maxY)/2,(minZ+maxZ)/2] as [number,number,number], distance: Math.max(16,span*1.9), ground: Math.max(12,span+8) };
  },[blocks]);
  return <Canvas camera={{ position: [framing.center[0]+framing.distance, framing.center[1]+framing.distance*.8, framing.center[2]+framing.distance], fov: 42 }} dpr={[1,1.7]} gl={{ antialias: true, powerPreference: "high-performance" }} shadows>
    <color attach="background" args={["#0b1718"]}/>
    <fog attach="fog" args={["#0b1718", framing.distance*2, framing.distance*5]}/>
    <ambientLight intensity={1.15}/>
    <directionalLight position={[30,50,24]} intensity={2.2} castShadow/>
    <Environment preset="city"/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[framing.center[0],-0.56,framing.center[2]]} receiveShadow>
      <planeGeometry args={[framing.ground*2,framing.ground*2]}/>
      <meshStandardMaterial color="#1c302c" roughness={1}/>
    </mesh>
    <VoxelLayer blocks={blocks} type="grass"/>
    <VoxelLayer blocks={blocks} type="stone"/>
    <VoxelLayer blocks={blocks} type="wood"/>
    <VoxelLayer blocks={blocks} type="glass"/>
    <OrbitControls makeDefault target={framing.center} enableDamping dampingFactor={.08} maxPolarAngle={Math.PI/2.02} minDistance={3} maxDistance={framing.distance*4}/>
  </Canvas>;
}