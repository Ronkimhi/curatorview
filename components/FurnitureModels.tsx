"use client";

import type { FurnitureType } from "@/stores/useProjectStore";

const WOOD = "#A0845C";
const WOOD_DARK = "#7A6240";
const FABRIC_GRAY = "#8A8A8A";
const FABRIC_DARK = "#5A5A5A";
const METAL = "#9E9E9E";
const CUSHION = "#B0A89A";
const LAMP_SHADE = "#F0E8D8";
const SCREEN_OFF = "#2A2A2A";
const MIRROR_COLOR = "#C8D8E0";
const RUG_COLOR = "#A09080";

export function FurnitureModel({ type }: { type: FurnitureType }) {
  switch (type) {
    case "bed":
      return <BedModel />;
    case "sofa":
      return <SofaModel />;
    case "coffee-table":
      return <CoffeeTableModel />;
    case "dining-table":
      return <DiningTableModel />;
    case "floor-lamp":
      return <FloorLampModel />;
    case "nightstand":
      return <NightstandModel />;
    case "rug":
      return <RugModel />;
    case "shelf":
      return <ShelfModel />;
    case "tv":
      return <TVModel />;
    case "mirror":
      return <MirrorModel />;
    case "window":
      return <WindowModel />;
    default:
      return null;
  }
}

function BedModel() {
  return (
    <group>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[5.5, 0.3, 6.5]} />
        <meshStandardMaterial color={WOOD} />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <boxGeometry args={[5.2, 0.4, 6.2]} />
        <meshStandardMaterial color={CUSHION} />
      </mesh>
      <mesh position={[0, 1.5, -3.15]}>
        <boxGeometry args={[5.5, 1.8, 0.2]} />
        <meshStandardMaterial color={WOOD_DARK} />
      </mesh>
      <mesh position={[-1.2, 1.05, -2.3]}>
        <boxGeometry args={[1.8, 0.25, 1.2]} />
        <meshStandardMaterial color="#E8E0D8" />
      </mesh>
      <mesh position={[1.2, 1.05, -2.3]}>
        <boxGeometry args={[1.8, 0.25, 1.2]} />
        <meshStandardMaterial color="#E8E0D8" />
      </mesh>
    </group>
  );
}

function SofaModel() {
  return (
    <group>
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[7, 0.7, 2.8]} />
        <meshStandardMaterial color={FABRIC_GRAY} />
      </mesh>
      <mesh position={[0, 1.5, -1.2]}>
        <boxGeometry args={[7, 1.2, 0.5]} />
        <meshStandardMaterial color={FABRIC_DARK} />
      </mesh>
      <mesh position={[-3.3, 1.1, 0]}>
        <boxGeometry args={[0.5, 1.1, 2.8]} />
        <meshStandardMaterial color={FABRIC_DARK} />
      </mesh>
      <mesh position={[3.3, 1.1, 0]}>
        <boxGeometry args={[0.5, 1.1, 2.8]} />
        <meshStandardMaterial color={FABRIC_DARK} />
      </mesh>
      {[[-3, 0.15, 1], [3, 0.15, 1], [-3, 0.15, -1], [3, 0.15, -1]].map(
        ([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <cylinderGeometry args={[0.08, 0.08, 0.3, 8]} />
            <meshStandardMaterial color={WOOD_DARK} />
          </mesh>
        )
      )}
      {[-2, 0, 2].map((x, i) => (
        <mesh key={i} position={[x, 1.15, 0.1]}>
          <boxGeometry args={[2, 0.2, 2]} />
          <meshStandardMaterial color={CUSHION} />
        </mesh>
      ))}
    </group>
  );
}

function CoffeeTableModel() {
  return (
    <group>
      <mesh position={[0, 1.3, 0]}>
        <boxGeometry args={[4, 0.15, 2]} />
        <meshStandardMaterial color={WOOD} />
      </mesh>
      {[[-1.7, 0.6, 0.7], [1.7, 0.6, 0.7], [-1.7, 0.6, -0.7], [1.7, 0.6, -0.7]].map(
        ([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <cylinderGeometry args={[0.06, 0.06, 1.2, 8]} />
            <meshStandardMaterial color={METAL} />
          </mesh>
        )
      )}
    </group>
  );
}

function DiningTableModel() {
  return (
    <group>
      <mesh position={[0, 2.4, 0]}>
        <boxGeometry args={[5, 0.15, 3]} />
        <meshStandardMaterial color={WOOD} />
      </mesh>
      {[[-2.2, 1.15, 1.2], [2.2, 1.15, 1.2], [-2.2, 1.15, -1.2], [2.2, 1.15, -1.2]].map(
        ([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[0.2, 2.3, 0.2]} />
            <meshStandardMaterial color={WOOD_DARK} />
          </mesh>
        )
      )}
    </group>
  );
}

function FloorLampModel() {
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.1, 16]} />
        <meshStandardMaterial color={METAL} />
      </mesh>
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 4.8, 8]} />
        <meshStandardMaterial color={METAL} />
      </mesh>
      <mesh position={[0, 4.6, 0]}>
        <coneGeometry args={[0.7, 1, 16, 1, true]} />
        <meshStandardMaterial color={LAMP_SHADE} side={2} />
      </mesh>
    </group>
  );
}

function NightstandModel() {
  return (
    <group>
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[2, 1.8, 1.5]} />
        <meshStandardMaterial color={WOOD} />
      </mesh>
      <mesh position={[0, 0.9, 0.76]}>
        <boxGeometry args={[1.7, 0.04, 0.01]} />
        <meshStandardMaterial color={WOOD_DARK} />
      </mesh>
      <mesh position={[0, 1.2, 0.78]}>
        <boxGeometry args={[0.4, 0.06, 0.06]} />
        <meshStandardMaterial color={METAL} />
      </mesh>
      <mesh position={[0, 0.6, 0.78]}>
        <boxGeometry args={[0.4, 0.06, 0.06]} />
        <meshStandardMaterial color={METAL} />
      </mesh>
    </group>
  );
}

function RugModel() {
  return (
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[6, 4]} />
      <meshStandardMaterial color={RUG_COLOR} />
    </mesh>
  );
}

function ShelfModel() {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[3, 0.15, 0.8]} />
        <meshStandardMaterial color={WOOD} />
      </mesh>
      <mesh position={[-1.2, -0.2, -0.35]}>
        <boxGeometry args={[0.08, 0.35, 0.08]} />
        <meshStandardMaterial color={METAL} />
      </mesh>
      <mesh position={[1.2, -0.2, -0.35]}>
        <boxGeometry args={[0.08, 0.35, 0.08]} />
        <meshStandardMaterial color={METAL} />
      </mesh>
    </group>
  );
}

function TVModel() {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4, 2.5, 0.15]} />
        <meshStandardMaterial color={SCREEN_OFF} />
      </mesh>
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[4.15, 2.65, 0.12]} />
        <meshStandardMaterial color="#1A1A1A" />
      </mesh>
    </group>
  );
}

function MirrorModel() {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.15, 3.65, 0.1]} />
        <meshStandardMaterial color={WOOD} />
      </mesh>
      <mesh position={[0, 0, 0.06]}>
        <planeGeometry args={[1.9, 3.4]} />
        <meshStandardMaterial color={MIRROR_COLOR} metalness={0.8} roughness={0.15} />
      </mesh>
    </group>
  );
}

const SKY_COLOR = "#B8D4E8";
const WINDOW_FRAME = "#E8E4DE";
const MULLION = "#D0CCC4";

function WindowModel() {
  const fw = 3;
  const fh = 4;
  const frameThick = 0.15;
  const depth = 0.2;

  return (
    <group>
      {/* Glass / sky pane */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[fw - frameThick * 2, fh - frameThick * 2]} />
        <meshStandardMaterial color={SKY_COLOR} transparent opacity={0.55} />
      </mesh>

      {/* Outer frame — four bars */}
      <mesh position={[0, fh / 2 - frameThick / 2, 0]}>
        <boxGeometry args={[fw, frameThick, depth]} />
        <meshStandardMaterial color={WINDOW_FRAME} />
      </mesh>
      <mesh position={[0, -fh / 2 + frameThick / 2, 0]}>
        <boxGeometry args={[fw, frameThick, depth]} />
        <meshStandardMaterial color={WINDOW_FRAME} />
      </mesh>
      <mesh position={[-fw / 2 + frameThick / 2, 0, 0]}>
        <boxGeometry args={[frameThick, fh, depth]} />
        <meshStandardMaterial color={WINDOW_FRAME} />
      </mesh>
      <mesh position={[fw / 2 - frameThick / 2, 0, 0]}>
        <boxGeometry args={[frameThick, fh, depth]} />
        <meshStandardMaterial color={WINDOW_FRAME} />
      </mesh>

      {/* Cross mullions */}
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[fw - frameThick * 2, 0.06, 0.06]} />
        <meshStandardMaterial color={MULLION} />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[0.06, fh - frameThick * 2, 0.06]} />
        <meshStandardMaterial color={MULLION} />
      </mesh>
    </group>
  );
}
