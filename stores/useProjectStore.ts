import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import type { Unit } from "@/lib/units";
import type { TextureType } from "@/db/schema";

export type FrameStyle = "none" | "thin" | "classic" | "modern" | "ornate";

export const FRAME_CATALOG: Record<FrameStyle, { label: string; widthInches: number }> = {
  none:    { label: "None",    widthInches: 0 },
  thin:    { label: "Thin",    widthInches: 0.5 },
  classic: { label: "Classic", widthInches: 1.5 },
  modern:  { label: "Modern",  widthInches: 1 },
  ornate:  { label: "Ornate",  widthInches: 2.5 },
};

export const FRAME_COLOR_PRESETS = [
  { name: "Black",        hex: "#1A1A1A" },
  { name: "White",        hex: "#F5F5F0" },
  { name: "Natural Wood", hex: "#A0845C" },
  { name: "Dark Wood",    hex: "#5C3D2E" },
  { name: "Gold",         hex: "#C4A35A" },
  { name: "Silver",       hex: "#B0B0B0" },
];

export interface ArtworkOnWall {
  id: string;
  artworkId: string;
  name: string;
  widthInches: number;
  heightInches: number;
  imageUrl: string;
  xInches: number;
  yInches: number;
  frameStyle: FrameStyle;
  frameColor: string;
}

export type FurnitureType =
  | "bed"
  | "sofa"
  | "coffee-table"
  | "dining-table"
  | "floor-lamp"
  | "nightstand"
  | "rug"
  | "shelf"
  | "tv"
  | "mirror"
  | "window";

export type FurniturePlacement = "floor" | "wall";

export interface FurnitureItem {
  id: string;
  type: FurnitureType;
  placement: FurniturePlacement;
  xFeet: number;
  zFeet: number;
  yFeet: number;
  widthFeet: number;
  depthFeet: number;
  heightFeet: number;
  rotationDeg: number;
}

export const FURNITURE_CATALOG: Record<
  FurnitureType,
  { label: string; placement: FurniturePlacement; defaultW: number; defaultD: number; defaultH: number }
> = {
  bed:            { label: "Bed",           placement: "floor", defaultW: 5.5, defaultD: 6.5, defaultH: 2 },
  sofa:           { label: "Sofa",          placement: "floor", defaultW: 7,   defaultD: 3,   defaultH: 3 },
  "coffee-table": { label: "Coffee Table",  placement: "floor", defaultW: 4,   defaultD: 2,   defaultH: 1.5 },
  "dining-table": { label: "Dining Table",  placement: "floor", defaultW: 5,   defaultD: 3,   defaultH: 2.5 },
  "floor-lamp":   { label: "Floor Lamp",    placement: "floor", defaultW: 1,   defaultD: 1,   defaultH: 5 },
  nightstand:     { label: "Nightstand",    placement: "floor", defaultW: 2,   defaultD: 1.5, defaultH: 2 },
  rug:            { label: "Rug",           placement: "floor", defaultW: 6,   defaultD: 4,   defaultH: 0.05 },
  shelf:          { label: "Shelf",         placement: "wall",  defaultW: 3,   defaultD: 0.8, defaultH: 0.5 },
  tv:             { label: "TV",            placement: "wall",  defaultW: 4,   defaultD: 0.2, defaultH: 2.5 },
  mirror:         { label: "Mirror",        placement: "wall",  defaultW: 2,   defaultD: 0.1, defaultH: 3.5 },
  window:         { label: "Window",       placement: "wall",  defaultW: 3,   defaultD: 0.3, defaultH: 4 },
};

export type RoomWallPosition = "back" | "left" | "right";

export interface RoomWallData {
  id: string;
  position: RoomWallPosition;
  widthInches: number;
  heightInches: number;
  color: string;
  texture: TextureType;
  artworks: ArtworkOnWall[];
}

interface ProjectState {
  wallWidthInches: number;
  wallHeightInches: number;
  wallColor: string;
  wallTexture: TextureType;
  wallUnit: Unit;

  artworksOnWall: ArtworkOnWall[];
  selectedArtworkId: string | null;

  furnitureItems: FurnitureItem[];
  selectedFurnitureId: string | null;

  roomWalls: RoomWallData[];

  displayUnit: Unit;
  viewMode: "2d" | "3d";

  setWallDimensions: (width: number, height: number) => void;
  setWallColor: (color: string) => void;
  setWallTexture: (texture: TextureType) => void;
  setWallUnit: (unit: Unit) => void;
  setDisplayUnit: (unit: Unit) => void;
  addArtworkToWall: (artwork: Omit<ArtworkOnWall, "xInches" | "yInches" | "frameStyle" | "frameColor">) => void;
  removeArtworkFromWall: (id: string) => void;
  updateArtworkPosition: (id: string, xInches: number, yInches: number) => void;
  updateArtworkDimensions: (id: string, widthInches: number, heightInches: number) => void;
  updateArtworkFrame: (id: string, frameStyle: FrameStyle, frameColor: string) => void;
  selectArtwork: (id: string | null) => void;
  centerArtwork: (id: string) => void;
  setViewMode: (mode: "2d" | "3d") => void;

  addFurniture: (type: FurnitureType) => void;
  removeFurniture: (id: string) => void;
  updateFurniturePosition: (id: string, xFeet: number, yFeet: number, zFeet: number) => void;
  updateFurnitureDimensions: (id: string, widthFeet: number, depthFeet: number, heightFeet: number) => void;
  updateFurnitureRotation: (id: string, rotationDeg: number) => void;
  selectFurniture: (id: string | null) => void;

  setRoomWalls: (walls: RoomWallData[]) => void;

  undoStack: ProjectState[];
  redoStack: ProjectState[];
  pushUndo: () => void;
  undo: () => void;
  redo: () => void;
}

function getStateSnapshot(state: ProjectState): ProjectState {
  return {
    ...state,
    artworksOnWall: [...state.artworksOnWall],
    furnitureItems: [...state.furnitureItems],
    roomWalls: [...state.roomWalls],
    undoStack: [],
    redoStack: [],
  };
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  wallWidthInches: 144,
  wallHeightInches: 108,
  wallColor: "#FFFFFF",
  wallTexture: "smooth",
  wallUnit: "ft",
  artworksOnWall: [],
  selectedArtworkId: null,
  furnitureItems: [],
  selectedFurnitureId: null,
  roomWalls: [],
  displayUnit: "in",
  viewMode: "2d",
  undoStack: [],
  redoStack: [],

  setWallDimensions: (width, height) => {
    get().pushUndo();
    set({ wallWidthInches: width, wallHeightInches: height });
  },

  setWallColor: (color) => {
    get().pushUndo();
    set({ wallColor: color });
  },

  setWallTexture: (texture) => {
    get().pushUndo();
    set({ wallTexture: texture });
  },

  setWallUnit: (unit) => set({ wallUnit: unit }),
  setDisplayUnit: (unit) => set({ displayUnit: unit }),

  addArtworkToWall: (artwork) => {
    get().pushUndo();
    const state = get();
    const xInches = (state.wallWidthInches - artwork.widthInches) / 2;
    const yInches = (state.wallHeightInches - artwork.heightInches) / 2;
    set({
      artworksOnWall: [...state.artworksOnWall, { ...artwork, xInches, yInches, frameStyle: "none", frameColor: "#1A1A1A" }],
    });
  },

  removeArtworkFromWall: (id) => {
    get().pushUndo();
    set({
      artworksOnWall: get().artworksOnWall.filter((a) => a.id !== id),
      selectedArtworkId: get().selectedArtworkId === id ? null : get().selectedArtworkId,
    });
  },

  updateArtworkPosition: (id, xInches, yInches) => {
    set({
      artworksOnWall: get().artworksOnWall.map((a) =>
        a.id === id ? { ...a, xInches, yInches } : a
      ),
    });
  },

  updateArtworkDimensions: (id, widthInches, heightInches) => {
    get().pushUndo();
    set({
      artworksOnWall: get().artworksOnWall.map((a) =>
        a.id === id ? { ...a, widthInches, heightInches } : a
      ),
    });
  },

  updateArtworkFrame: (id, frameStyle, frameColor) => {
    get().pushUndo();
    set({
      artworksOnWall: get().artworksOnWall.map((a) =>
        a.id === id ? { ...a, frameStyle, frameColor } : a
      ),
    });
  },

  selectArtwork: (id) => set({ selectedArtworkId: id, selectedFurnitureId: null }),

  centerArtwork: (id) => {
    get().pushUndo();
    const state = get();
    const artwork = state.artworksOnWall.find((a) => a.id === id);
    if (!artwork) return;
    const xInches = (state.wallWidthInches - artwork.widthInches) / 2;
    const yInches = (state.wallHeightInches - artwork.heightInches) / 2;
    set({
      artworksOnWall: state.artworksOnWall.map((a) =>
        a.id === id ? { ...a, xInches, yInches } : a
      ),
    });
  },

  setViewMode: (mode) => set({ viewMode: mode }),

  addFurniture: (type) => {
    get().pushUndo();
    const state = get();
    const catalog = FURNITURE_CATALOG[type];
    const wallW = state.wallWidthInches / 12;
    const wallH = state.wallHeightInches / 12;
    const roomDepth = Math.max(wallW * 0.8, 8);
    const item: FurnitureItem = {
      id: uuidv4(),
      type,
      placement: catalog.placement,
      xFeet: 0,
      zFeet: catalog.placement === "floor" ? roomDepth * 0.4 : 0,
      yFeet: catalog.placement === "wall" ? wallH * 0.5 : 0,
      widthFeet: catalog.defaultW,
      depthFeet: catalog.defaultD,
      heightFeet: catalog.defaultH,
      rotationDeg: 0,
    };
    set({ furnitureItems: [...state.furnitureItems, item] });
  },

  removeFurniture: (id) => {
    get().pushUndo();
    set({
      furnitureItems: get().furnitureItems.filter((f) => f.id !== id),
      selectedFurnitureId: get().selectedFurnitureId === id ? null : get().selectedFurnitureId,
    });
  },

  updateFurniturePosition: (id, xFeet, yFeet, zFeet) => {
    set({
      furnitureItems: get().furnitureItems.map((f) =>
        f.id === id ? { ...f, xFeet, yFeet, zFeet } : f
      ),
    });
  },

  updateFurnitureDimensions: (id, widthFeet, depthFeet, heightFeet) => {
    get().pushUndo();
    set({
      furnitureItems: get().furnitureItems.map((f) =>
        f.id === id
          ? { ...f, widthFeet: Math.max(0.1, widthFeet), depthFeet: Math.max(0.05, depthFeet), heightFeet: Math.max(0.05, heightFeet) }
          : f
      ),
    });
  },

  updateFurnitureRotation: (id, rotationDeg) => {
    get().pushUndo();
    set({
      furnitureItems: get().furnitureItems.map((f) =>
        f.id === id ? { ...f, rotationDeg } : f
      ),
    });
  },

  selectFurniture: (id) => set({ selectedFurnitureId: id, selectedArtworkId: null }),

  setRoomWalls: (walls) => set({ roomWalls: walls }),

  pushUndo: () => {
    const state = get();
    const snapshot = getStateSnapshot(state);
    const stack = [...state.undoStack, snapshot].slice(-50);
    set({ undoStack: stack, redoStack: [] });
  },

  undo: () => {
    const state = get();
    if (state.undoStack.length === 0) return;
    const prev = state.undoStack[state.undoStack.length - 1];
    const currentSnapshot = getStateSnapshot(state);
    set({
      ...prev,
      undoStack: state.undoStack.slice(0, -1),
      redoStack: [...state.redoStack, currentSnapshot],
    });
  },

  redo: () => {
    const state = get();
    if (state.redoStack.length === 0) return;
    const next = state.redoStack[state.redoStack.length - 1];
    const currentSnapshot = getStateSnapshot(state);
    set({
      ...next,
      undoStack: [...state.undoStack, currentSnapshot],
      redoStack: state.redoStack.slice(0, -1),
    });
  },
}));
