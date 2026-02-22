import Dexie, { type Table } from "dexie";
import type { Project, Space, Wall, Artwork, ArtworkPlacement, WallPosition } from "./schema";

export class CuratorViewDB extends Dexie {
  projects!: Table<Project, string>;
  spaces!: Table<Space, string>;
  walls!: Table<Wall, string>;
  artworks!: Table<Artwork, string>;
  placements!: Table<ArtworkPlacement, string>;

  constructor() {
    super("CuratorViewDB_v2");

    this.version(1).stores({
      projects: "id, name, updatedAt",
      walls: "id, projectId",
      artworks: "id, name, createdAt",
      placements: "id, wallId, artworkId",
    });

    this.version(2).stores({
      projects: "id, name, updatedAt",
      spaces: "id, projectId",
      walls: "id, projectId, spaceId",
      artworks: "id, name, createdAt",
      placements: "id, wallId, artworkId",
    }).upgrade(async (tx) => {
      const walls = await tx.table("walls").toArray();
      const projectIds = [...new Set(walls.map((w: any) => w.projectId))];

      for (const projectId of projectIds) {
        const spaceId = crypto.randomUUID();
        await tx.table("spaces").add({
          id: spaceId,
          projectId,
          name: "Space A",
        });

        const projectWalls = walls.filter((w: any) => w.projectId === projectId);
        for (const wall of projectWalls) {
          await tx.table("walls").update(wall.id, {
            spaceId,
            position: wall.position || "back",
          });
        }
      }
    });
  }
}

export const db = new CuratorViewDB();

// --- Project ---

export async function createProject(name: string): Promise<Project> {
  const { v4: uuidv4 } = await import("uuid");
  const project: Project = {
    id: uuidv4(),
    name,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  await db.projects.add(project);

  await createSpace(project.id, "Space A");

  return project;
}

export async function getAllProjects(): Promise<Project[]> {
  return db.projects.orderBy("updatedAt").reverse().toArray();
}

export async function getProject(id: string): Promise<Project | undefined> {
  return db.projects.get(id);
}

export async function updateProject(
  id: string,
  changes: Partial<Project>
): Promise<void> {
  await db.projects.update(id, { ...changes, updatedAt: new Date() });
}

export async function deleteProject(id: string): Promise<void> {
  const walls = await db.walls.where("projectId").equals(id).toArray();
  const wallIds = walls.map((w) => w.id);

  await db.placements
    .where("wallId")
    .anyOf(wallIds)
    .delete();
  await db.walls.where("projectId").equals(id).delete();
  await db.spaces.where("projectId").equals(id).delete();
  await db.projects.delete(id);
}

// --- Space ---

export async function createSpace(projectId: string, name: string): Promise<Space> {
  const { v4: uuidv4 } = await import("uuid");
  const space: Space = {
    id: uuidv4(),
    projectId,
    name,
  };
  await db.spaces.add(space);

  await createWall(space.id, projectId, "back");

  return space;
}

export async function getSpacesForProject(projectId: string): Promise<Space[]> {
  return db.spaces.where("projectId").equals(projectId).toArray();
}

export async function updateSpace(id: string, changes: Partial<Space>): Promise<void> {
  await db.spaces.update(id, changes);
}

export async function deleteSpace(id: string): Promise<void> {
  const walls = await db.walls.where("spaceId").equals(id).toArray();
  const wallIds = walls.map((w) => w.id);
  if (wallIds.length > 0) {
    await db.placements.where("wallId").anyOf(wallIds).delete();
  }
  await db.walls.where("spaceId").equals(id).delete();
  await db.spaces.delete(id);
}

// --- Wall ---

export async function createWall(spaceId: string, projectId: string, position: WallPosition): Promise<Wall> {
  const { v4: uuidv4 } = await import("uuid");
  const wall: Wall = {
    id: uuidv4(),
    projectId,
    spaceId,
    position,
    widthInches: 144,
    heightInches: 108,
    color: "#FFFFFF",
    texture: "smooth",
  };
  await db.walls.add(wall);
  return wall;
}

export async function getWallsForSpace(spaceId: string): Promise<Wall[]> {
  return db.walls.where("spaceId").equals(spaceId).toArray();
}

export async function getWallsForProject(projectId: string): Promise<Wall[]> {
  return db.walls.where("projectId").equals(projectId).toArray();
}

export async function getWall(id: string): Promise<Wall | undefined> {
  return db.walls.get(id);
}

export async function updateWall(
  id: string,
  changes: Partial<Wall>
): Promise<void> {
  await db.walls.update(id, changes);
}

export async function deleteWall(id: string): Promise<void> {
  await db.placements.where("wallId").equals(id).delete();
  await db.walls.delete(id);
}

// --- Placements ---

export async function getPlacementsForWall(
  wallId: string
): Promise<ArtworkPlacement[]> {
  return db.placements.where("wallId").equals(wallId).toArray();
}

export async function savePlacement(
  placement: ArtworkPlacement
): Promise<void> {
  await db.placements.put(placement);
}

export async function deletePlacement(id: string): Promise<void> {
  await db.placements.delete(id);
}

// --- Artworks ---

export async function saveArtwork(artwork: Artwork): Promise<void> {
  await db.artworks.put(artwork);
}

export async function getAllArtworks(): Promise<Artwork[]> {
  return db.artworks.orderBy("createdAt").reverse().toArray();
}

export async function deleteArtwork(id: string): Promise<void> {
  await db.placements.where("artworkId").equals(id).delete();
  await db.artworks.delete(id);
}
