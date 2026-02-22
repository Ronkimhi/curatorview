"use client";

import { Suspense, useMemo, useRef, useState, useCallback } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  useProjectStore,
  FURNITURE_CATALOG,
  FRAME_CATALOG,
  type FurnitureItem,
  type FrameStyle,
  type RoomWallData,
} from "@/stores/useProjectStore";
import { FurnitureModel } from "./FurnitureModels";
import * as THREE from "three";

function hexToThreeColor(hex: string): THREE.Color {
  return new THREE.Color(hex);
}

// --- Room shell ---

function BackWallMesh({ color, wallW, wallH, onPointerDown }: {
  color: string; wallW: number; wallH: number;
  onPointerDown?: (e: any) => void;
}) {
  return (
    <mesh position={[0, wallH / 2, 0]} name="backWall" onPointerDown={onPointerDown}>
      <planeGeometry args={[wallW, wallH]} />
      <meshStandardMaterial color={hexToThreeColor(color)} />
    </mesh>
  );
}

function SideWallMesh({ position, color, wallW, wallH, roomDepth, onPointerDown }: {
  position: "left" | "right"; color: string; wallW: number; wallH: number; roomDepth: number;
  onPointerDown?: (e: any) => void;
}) {
  const rotY = position === "left" ? Math.PI / 2 : -Math.PI / 2;
  const posX = position === "left" ? -wallW / 2 : wallW / 2;

  return (
    <mesh
      rotation={[0, rotY, 0]}
      position={[posX, wallH / 2, roomDepth / 2]}
      onPointerDown={onPointerDown}
    >
      <planeGeometry args={[roomDepth, wallH]} />
      <meshStandardMaterial color={hexToThreeColor(color)} />
    </mesh>
  );
}

function FloorMesh({ wallW, roomDepth }: { wallW: number; roomDepth: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, roomDepth / 2]}>
      <planeGeometry args={[wallW * 1.4, roomDepth]} />
      <meshStandardMaterial color="#E0DDD5" />
    </mesh>
  );
}

function CeilingMesh({ wallW, wallH, roomDepth }: { wallW: number; wallH: number; roomDepth: number }) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, wallH, roomDepth / 2]}>
      <planeGeometry args={[wallW * 1.4, roomDepth]} />
      <meshStandardMaterial color="#FFFFFF" />
    </mesh>
  );
}

// --- Draggable Artwork ---

function DraggableArtwork({
  id, imageUrl, widthInches, heightInches, xInches, yInches,
  wallWidthInches, wallHeightInches, frameStyle, frameColor, onDragStart,
}: {
  id: string; imageUrl: string; widthInches: number; heightInches: number;
  xInches: number; yInches: number; wallWidthInches: number; wallHeightInches: number;
  frameStyle: FrameStyle; frameColor: string;
  onDragStart: (id: string, offsetX: number, offsetY: number) => void;
}) {
  const texture = useLoader(THREE.TextureLoader, imageUrl);
  const selectedArtworkId = useProjectStore((s) => s.selectedArtworkId);
  const selectArtwork = useProjectStore((s) => s.selectArtwork);

  const artW = widthInches / 12;
  const artH = heightInches / 12;
  const wallW = wallWidthInches / 12;
  const wallH = wallHeightInches / 12;
  const artX = (xInches + widthInches / 2) / 12 - wallW / 2;
  const artY = wallH - (yInches + heightInches / 2) / 12;
  const isSelected = selectedArtworkId === id;

  const fW = FRAME_CATALOG[frameStyle].widthInches / 12;
  const hasFrame = frameStyle !== "none" && fW > 0;

  const handlePointerDown = useCallback(
    (e: any) => {
      e.stopPropagation();
      selectArtwork(id);
      useProjectStore.getState().pushUndo();
      const point = e.point as THREE.Vector3;
      onDragStart(id, (point.x - artX) * 12, (point.y - artY) * 12);
    },
    [id, selectArtwork, onDragStart, artX, artY]
  );

  const frameThreeColor = useMemo(() => new THREE.Color(frameColor), [frameColor]);

  return (
    <group position={[artX, artY, 0]} onPointerDown={handlePointerDown}>
      {hasFrame && (
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[artW + fW * 2, artH + fW * 2]} />
          <meshStandardMaterial color={frameThreeColor} />
        </mesh>
      )}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[artW, artH]} />
        <meshStandardMaterial map={texture} />
      </mesh>
      {hasFrame && (frameStyle === "classic" || frameStyle === "ornate") && (
        <lineSegments position={[0, 0, 0.015]}>
          <edgesGeometry args={[new THREE.PlaneGeometry(artW + fW * 0.6, artH + fW * 0.6)]} />
          <lineBasicMaterial color="#FFFFFF" transparent opacity={0.25} />
        </lineSegments>
      )}
      {isSelected && (
        <lineSegments position={[0, 0, 0.025]}>
          <edgesGeometry args={[new THREE.PlaneGeometry(artW + fW * 2 + 0.05, artH + fW * 2 + 0.05)]} />
          <lineBasicMaterial color="#C4A35A" linewidth={2} />
        </lineSegments>
      )}
    </group>
  );
}

// --- Side wall artworks (view-only, clicking selects the wall tab) ---

function SideWallArtwork({
  imageUrl, widthInches, heightInches, xInches, yInches,
  wallWidthInches, wallHeightInches, frameStyle, frameColor,
}: {
  imageUrl: string; widthInches: number; heightInches: number;
  xInches: number; yInches: number; wallWidthInches: number; wallHeightInches: number;
  frameStyle: FrameStyle; frameColor: string;
}) {
  const texture = useLoader(THREE.TextureLoader, imageUrl);
  const artW = widthInches / 12;
  const artH = heightInches / 12;
  const wallW = wallWidthInches / 12;
  const wallH = wallHeightInches / 12;
  const artX = (xInches + widthInches / 2) / 12 - wallW / 2;
  const artY = wallH - (yInches + heightInches / 2) / 12;
  const fW = FRAME_CATALOG[frameStyle].widthInches / 12;
  const hasFrame = frameStyle !== "none" && fW > 0;
  const frameThreeColor = useMemo(() => new THREE.Color(frameColor), [frameColor]);

  return (
    <group position={[artX, artY, 0]}>
      {hasFrame && (
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[artW + fW * 2, artH + fW * 2]} />
          <meshStandardMaterial color={frameThreeColor} />
        </mesh>
      )}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[artW, artH]} />
        <meshStandardMaterial map={texture} />
      </mesh>
    </group>
  );
}

function SideWallArtworks({
  wallData, backWallW, backWallH, roomDepth,
}: {
  wallData: RoomWallData; backWallW: number; backWallH: number; roomDepth: number;
}) {
  if (wallData.artworks.length === 0) return null;

  const isLeft = wallData.position === "left";
  const posX = isLeft ? -backWallW / 2 + 0.02 : backWallW / 2 - 0.02;
  const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;

  return (
    <group position={[posX, 0, roomDepth / 2]} rotation={[0, rotY, 0]}>
      {wallData.artworks.map((aw) => (
        <SideWallArtwork
          key={aw.id}
          imageUrl={aw.imageUrl}
          widthInches={aw.widthInches}
          heightInches={aw.heightInches}
          xInches={aw.xInches}
          yInches={aw.yInches}
          wallWidthInches={roomDepth * 12}
          wallHeightInches={backWallH * 12}
          frameStyle={aw.frameStyle ?? "none"}
          frameColor={aw.frameColor ?? "#1A1A1A"}
        />
      ))}
    </group>
  );
}

// --- Artwork drag plane ---

function ArtworkDragPlane({
  dragging, onDragMove, onDragEnd,
}: {
  dragging: { id: string; offsetX: number; offsetY: number } | null;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: () => void;
}) {
  const wallWidthInches = useProjectStore((s) => s.wallWidthInches);
  const wallHeightInches = useProjectStore((s) => s.wallHeightInches);
  const wallW = wallWidthInches / 12;
  const wallH = wallHeightInches / 12;

  const handlePointerMove = useCallback(
    (e: any) => {
      if (!dragging) return;
      e.stopPropagation();
      const point = e.point as THREE.Vector3;
      const hitXInches = (point.x + wallW / 2) * 12 - dragging.offsetX;
      const hitYInches = (wallH - point.y) * 12 - dragging.offsetY;

      const state = useProjectStore.getState();
      const aw = state.artworksOnWall.find((a) => a.id === dragging.id);
      if (!aw) return;

      const xInches = hitXInches - aw.widthInches / 2;
      const yInches = hitYInches - aw.heightInches / 2;
      onDragMove(
        Math.max(0, Math.min(xInches, wallWidthInches - aw.widthInches)),
        Math.max(0, Math.min(yInches, wallHeightInches - aw.heightInches))
      );
    },
    [dragging, wallWidthInches, wallHeightInches, wallW, wallH, onDragMove]
  );

  if (!dragging) return null;

  return (
    <mesh position={[0, wallH / 2, 0.05]} onPointerMove={handlePointerMove} onPointerUp={(e: any) => { e.stopPropagation(); onDragEnd(); }}>
      <planeGeometry args={[wallW * 2, wallH * 2]} />
      <meshBasicMaterial transparent opacity={0} />
    </mesh>
  );
}

// --- Draggable Furniture ---

type FurnitureDrag = {
  id: string;
  placement: "floor" | "wall";
  offsetX: number;
  offsetYZ: number;
};

function DraggableFurniture({
  item, wallW, wallH, roomDepth, onDragStart,
}: {
  item: FurnitureItem; wallW: number; wallH: number; roomDepth: number;
  onDragStart: (id: string, placement: "floor" | "wall", offsetX: number, offsetYZ: number) => void;
}) {
  const selectedFurnitureId = useProjectStore((s) => s.selectedFurnitureId);
  const selectFurniture = useProjectStore((s) => s.selectFurniture);
  const isSelected = selectedFurnitureId === item.id;

  const pos: [number, number, number] =
    item.placement === "floor"
      ? [item.xFeet, 0, item.zFeet]
      : [item.xFeet, item.yFeet, 0.15];

  const handlePointerDown = useCallback(
    (e: any) => {
      e.stopPropagation();
      selectFurniture(item.id);
      useProjectStore.getState().pushUndo();
      const point = e.point as THREE.Vector3;
      if (item.placement === "floor") {
        onDragStart(item.id, "floor", point.x - item.xFeet, point.z - item.zFeet);
      } else {
        onDragStart(item.id, "wall", point.x - item.xFeet, point.y - item.yFeet);
      }
    },
    [item, selectFurniture, onDragStart]
  );

  const catalog = FURNITURE_CATALOG[item.type];
  const sx = (item.widthFeet ?? catalog.defaultW) / catalog.defaultW;
  const sy = (item.heightFeet ?? catalog.defaultH) / catalog.defaultH;
  const sz = (item.depthFeet ?? catalog.defaultD) / catalog.defaultD;
  const rotY = ((item.rotationDeg ?? 0) * Math.PI) / 180;

  return (
    <group position={pos} rotation={[0, rotY, 0]} onPointerDown={handlePointerDown} scale={[sx, sy, sz]}>
      <FurnitureModel type={item.type} />
      {isSelected && (
        <mesh position={[0, catalog.defaultH / 2, item.placement === "floor" ? 0 : 0.05]}>
          <boxGeometry args={[catalog.defaultW + 0.15 / sx, catalog.defaultH + 0.15 / sy, (item.placement === "floor" ? catalog.defaultD : 0.05) + 0.15 / sz]} />
          <meshBasicMaterial color="#C4A35A" wireframe transparent opacity={0.6} />
        </mesh>
      )}
    </group>
  );
}

// --- Furniture drag planes ---

function FurnitureFloorDragPlane({
  dragging, wallW, roomDepth, onMove, onEnd,
}: {
  dragging: FurnitureDrag | null; wallW: number; roomDepth: number;
  onMove: (x: number, z: number) => void; onEnd: () => void;
}) {
  const handlePointerMove = useCallback(
    (e: any) => {
      if (!dragging || dragging.placement !== "floor") return;
      e.stopPropagation();
      const point = e.point as THREE.Vector3;
      const x = point.x - dragging.offsetX;
      const z = point.z - dragging.offsetYZ;
      onMove(
        Math.max(-wallW / 2, Math.min(x, wallW / 2)),
        Math.max(0.5, Math.min(z, roomDepth - 0.5))
      );
    },
    [dragging, wallW, roomDepth, onMove]
  );

  if (!dragging || dragging.placement !== "floor") return null;

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, roomDepth / 2]} onPointerMove={handlePointerMove} onPointerUp={(e: any) => { e.stopPropagation(); onEnd(); }}>
      <planeGeometry args={[wallW * 2, roomDepth * 2]} />
      <meshBasicMaterial transparent opacity={0} />
    </mesh>
  );
}

function FurnitureWallDragPlane({
  dragging, wallW, wallH, onMove, onEnd,
}: {
  dragging: FurnitureDrag | null; wallW: number; wallH: number;
  onMove: (x: number, y: number) => void; onEnd: () => void;
}) {
  const handlePointerMove = useCallback(
    (e: any) => {
      if (!dragging || dragging.placement !== "wall") return;
      e.stopPropagation();
      const point = e.point as THREE.Vector3;
      const x = point.x - dragging.offsetX;
      const y = point.y - dragging.offsetYZ;
      onMove(
        Math.max(-wallW / 2, Math.min(x, wallW / 2)),
        Math.max(1, Math.min(y, wallH - 0.5))
      );
    },
    [dragging, wallW, wallH, onMove]
  );

  if (!dragging || dragging.placement !== "wall") return null;

  return (
    <mesh position={[0, wallH / 2, 0.2]} onPointerMove={handlePointerMove} onPointerUp={(e: any) => { e.stopPropagation(); onEnd(); }}>
      <planeGeometry args={[wallW * 2, wallH * 2]} />
      <meshBasicMaterial transparent opacity={0} />
    </mesh>
  );
}

// --- Main Scene ---

function Scene({ onWallSelect }: { onWallSelect?: (wallId: string) => void }) {
  const artworksOnWall = useProjectStore((s) => s.artworksOnWall);
  const furnitureItems = useProjectStore((s) => s.furnitureItems);
  const wallWidthInches = useProjectStore((s) => s.wallWidthInches);
  const wallHeightInches = useProjectStore((s) => s.wallHeightInches);
  const wallColor = useProjectStore((s) => s.wallColor);
  const roomWalls = useProjectStore((s) => s.roomWalls);
  const updateArtworkPosition = useProjectStore((s) => s.updateArtworkPosition);
  const updateFurniturePosition = useProjectStore((s) => s.updateFurniturePosition);
  const selectArtwork = useProjectStore((s) => s.selectArtwork);
  const selectFurniture = useProjectStore((s) => s.selectFurniture);

  const wallH = wallHeightInches / 12;
  const wallW = wallWidthInches / 12;
  const roomDepth = Math.max(wallW * 0.8, 8);
  const cameraZ = Math.max(wallW, wallH) * 1.2;

  const backWall = roomWalls.find((w) => w.position === "back");
  const leftWall = roomWalls.find((w) => w.position === "left");
  const rightWall = roomWalls.find((w) => w.position === "right");

  const backColor = backWall?.color ?? wallColor;
  const leftColor = leftWall?.color ?? (() => {
    const c = new THREE.Color(backColor);
    c.multiplyScalar(0.92);
    return "#" + c.getHexString();
  })();
  const rightColor = rightWall?.color ?? (() => {
    const c = new THREE.Color(backColor);
    c.multiplyScalar(0.92);
    return "#" + c.getHexString();
  })();

  const orbitRef = useRef<any>(null);
  const [artDrag, setArtDrag] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [furnDrag, setFurnDrag] = useState<FurnitureDrag | null>(null);

  const disableOrbit = useCallback(() => {
    if (orbitRef.current) orbitRef.current.enabled = false;
  }, []);
  const enableOrbit = useCallback(() => {
    if (orbitRef.current) orbitRef.current.enabled = true;
  }, []);

  const handleArtDragStart = useCallback(
    (id: string, ox: number, oy: number) => {
      setArtDrag({ id, offsetX: ox, offsetY: oy });
      disableOrbit();
    },
    [disableOrbit]
  );
  const handleArtDragMove = useCallback(
    (x: number, y: number) => {
      if (!artDrag) return;
      updateArtworkPosition(artDrag.id, x, y);
    },
    [artDrag, updateArtworkPosition]
  );
  const handleArtDragEnd = useCallback(() => {
    setArtDrag(null);
    enableOrbit();
  }, [enableOrbit]);

  const handleFurnDragStart = useCallback(
    (id: string, placement: "floor" | "wall", ox: number, oyz: number) => {
      setFurnDrag({ id, placement, offsetX: ox, offsetYZ: oyz });
      disableOrbit();
    },
    [disableOrbit]
  );
  const handleFurnFloorMove = useCallback(
    (x: number, z: number) => {
      if (!furnDrag) return;
      updateFurniturePosition(furnDrag.id, x, 0, z);
    },
    [furnDrag, updateFurniturePosition]
  );
  const handleFurnWallMove = useCallback(
    (x: number, y: number) => {
      if (!furnDrag) return;
      updateFurniturePosition(furnDrag.id, x, y, 0);
    },
    [furnDrag, updateFurniturePosition]
  );
  const handleFurnDragEnd = useCallback(() => {
    setFurnDrag(null);
    enableOrbit();
  }, [enableOrbit]);

  const handleBackgroundPointerUp = useCallback(() => {
    if (artDrag) { setArtDrag(null); enableOrbit(); }
    if (furnDrag) { setFurnDrag(null); enableOrbit(); }
  }, [artDrag, furnDrag, enableOrbit]);

  const handleBackgroundClick = useCallback(() => {
    if (!artDrag && !furnDrag) {
      selectArtwork(null);
      selectFurniture(null);
    }
  }, [artDrag, furnDrag, selectArtwork, selectFurniture]);

  const handleWallSurfaceClick = useCallback(
    (_wallId: string, _e: any) => {
      // Wall switching is done via tabs; disabled here to prevent panning issues
    },
    []
  );

  return (
    <>
      <ambientLight intensity={1.8} />
      <directionalLight position={[0, wallH * 1.5, cameraZ * 0.6]} intensity={1.2} />
      <directionalLight position={[5, 8, 5]} intensity={0.6} />
      <pointLight position={[0, wallH, cameraZ * 0.5]} intensity={0.5} />

      <group onPointerDown={handleBackgroundClick} onPointerUp={handleBackgroundPointerUp}>
        <BackWallMesh
          color={backColor}
          wallW={wallW}
          wallH={wallH}
          onPointerDown={backWall ? (e: any) => handleWallSurfaceClick(backWall.id, e) : undefined}
        />
        <FloorMesh wallW={wallW} roomDepth={roomDepth} />
        <CeilingMesh wallW={wallW} wallH={wallH} roomDepth={roomDepth} />
        <SideWallMesh
          position="left"
          color={leftColor}
          wallW={wallW}
          wallH={wallH}
          roomDepth={roomDepth}
          onPointerDown={leftWall ? (e: any) => handleWallSurfaceClick(leftWall.id, e) : undefined}
        />
        <SideWallMesh
          position="right"
          color={rightColor}
          wallW={wallW}
          wallH={wallH}
          roomDepth={roomDepth}
          onPointerDown={rightWall ? (e: any) => handleWallSurfaceClick(rightWall.id, e) : undefined}
        />
      </group>

      {artworksOnWall.map((aw) => (
        <DraggableArtwork
          key={aw.id} id={aw.id} imageUrl={aw.imageUrl}
          widthInches={aw.widthInches} heightInches={aw.heightInches}
          xInches={aw.xInches} yInches={aw.yInches}
          wallWidthInches={wallWidthInches} wallHeightInches={wallHeightInches}
          frameStyle={aw.frameStyle ?? "none"} frameColor={aw.frameColor ?? "#1A1A1A"}
          onDragStart={handleArtDragStart}
        />
      ))}

      {leftWall && leftWall.artworks.length > 0 && (
        <Suspense fallback={null}>
          <SideWallArtworks wallData={leftWall} backWallW={wallW} backWallH={wallH} roomDepth={roomDepth} />
        </Suspense>
      )}
      {rightWall && rightWall.artworks.length > 0 && (
        <Suspense fallback={null}>
          <SideWallArtworks wallData={rightWall} backWallW={wallW} backWallH={wallH} roomDepth={roomDepth} />
        </Suspense>
      )}

      {furnitureItems.map((item) => (
        <DraggableFurniture
          key={item.id} item={item}
          wallW={wallW} wallH={wallH} roomDepth={roomDepth}
          onDragStart={handleFurnDragStart}
        />
      ))}

      <ArtworkDragPlane dragging={artDrag} onDragMove={handleArtDragMove} onDragEnd={handleArtDragEnd} />
      <FurnitureFloorDragPlane dragging={furnDrag} wallW={wallW} roomDepth={roomDepth} onMove={handleFurnFloorMove} onEnd={handleFurnDragEnd} />
      <FurnitureWallDragPlane dragging={furnDrag} wallW={wallW} wallH={wallH} onMove={handleFurnWallMove} onEnd={handleFurnDragEnd} />

      <OrbitControls
        ref={orbitRef}
        enablePan={false}
        enableZoom={true}
        minPolarAngle={Math.PI * 0.3}
        maxPolarAngle={Math.PI * 0.65}
        minAzimuthAngle={-Math.PI * 0.25}
        maxAzimuthAngle={Math.PI * 0.25}
        target={[0, wallH / 2, 0]}
      />
    </>
  );
}

export function RoomView({ onWallSelect }: { onWallSelect?: (wallId: string) => void }) {
  const wallHeightInches = useProjectStore((s) => s.wallHeightInches);
  const wallWidthInches = useProjectStore((s) => s.wallWidthInches);

  const wallH = wallHeightInches / 12;
  const wallW = wallWidthInches / 12;
  const cameraZ = Math.max(wallW, wallH) * 1.2;

  return (
    <div className="flex-1 relative">
      <Canvas
        gl={{ preserveDrawingBuffer: true }}
        camera={{ position: [0, wallH / 2, cameraZ], fov: 50, near: 0.1, far: 100 }}
        className="bg-[#E8E8E8]"
      >
        <Suspense fallback={null}>
          <Scene onWallSelect={onWallSelect} />
        </Suspense>
      </Canvas>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-surface/80 backdrop-blur-sm px-3 py-1.5 rounded-full text-[11px] text-text-secondary">
        Click to select &middot; Drag to move &middot; Scroll to zoom &middot; Click wall to switch
      </div>
    </div>
  );
}
