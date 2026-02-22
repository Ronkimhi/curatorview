export type TextureType =
  | "smooth"
  | "linen"
  | "concrete"
  | "brick"
  | "wood-panel"
  | "plaster"
  | "canvas-weave";

export interface Project {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Space {
  id: string;
  projectId: string;
  name: string;
}

export type WallPosition = "back" | "left" | "right";

export interface Wall {
  id: string;
  projectId: string;
  spaceId: string;
  position: WallPosition;
  widthInches: number;
  heightInches: number;
  color: string;
  texture: TextureType;
}

export interface Artwork {
  id: string;
  name: string;
  widthInches: number;
  heightInches: number;
  imageBlob: Blob;
  thumbnailBlob: Blob;
  createdAt: Date;
}

export interface ArtworkPlacement {
  id: string;
  wallId: string;
  artworkId: string;
  xInches: number;
  yInches: number;
  widthInches?: number;
  heightInches?: number;
  frameStyle?: string;
  frameColor?: string;
}
