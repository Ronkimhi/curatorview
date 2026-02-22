"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { ArtworkPanel } from "@/components/ArtworkPanel";
import { WallCanvas } from "@/components/WallCanvas";
import { WallSettingsPanel } from "@/components/WallSettingsPanel";
import { StatusBar } from "@/components/StatusBar";
import { RoomView } from "@/components/RoomView";
import { SpaceTabs } from "@/components/SpaceTabs";
import { WallSubTabs } from "@/components/WallSubTabs";
import {
  useProjectStore,
  type RoomWallData,
  type ArtworkOnWall,
} from "@/stores/useProjectStore";
import { useKeyboardShortcuts } from "@/lib/shortcuts";
import {
  getProject,
  getSpacesForProject,
  getWallsForSpace,
  getPlacementsForWall,
  updateProject,
  updateWall,
  savePlacement,
  getAllArtworks,
} from "@/db";
import type { Project, Space, Wall as WallType, Artwork } from "@/db/schema";

async function buildRoomWalls(
  walls: WallType[],
  allArtworks: Artwork[]
): Promise<RoomWallData[]> {
  const result: RoomWallData[] = [];
  for (const wall of walls) {
    const placements = await getPlacementsForWall(wall.id);
    const artworks: ArtworkOnWall[] = placements
      .map((p) => {
        const art = allArtworks.find((a) => a.id === p.artworkId);
        if (!art) return null;
        return {
          id: p.id,
          artworkId: p.artworkId,
          name: art.name,
          widthInches: p.widthInches ?? art.widthInches,
          heightInches: p.heightInches ?? art.heightInches,
          imageUrl: URL.createObjectURL(art.imageBlob),
          xInches: p.xInches,
          yInches: p.yInches,
          frameStyle: (p.frameStyle as ArtworkOnWall["frameStyle"]) ?? "none",
          frameColor: p.frameColor ?? "#1A1A1A",
        };
      })
      .filter(Boolean) as ArtworkOnWall[];

    result.push({
      id: wall.id,
      position: wall.position,
      widthInches: wall.widthInches,
      heightInches: wall.heightInches,
      color: wall.color,
      texture: wall.texture,
      artworks,
    });
  }
  return result;
}

async function loadWallIntoStore(wall: WallType, allArtworks: Artwork[]) {
  const store = useProjectStore.getState();
  store.setWallDimensions(wall.widthInches, wall.heightInches);
  store.setWallColor(wall.color);
  store.setWallTexture(wall.texture);

  const placements = await getPlacementsForWall(wall.id);

  const onWall = placements
    .map((p) => {
      const artwork = allArtworks.find((a) => a.id === p.artworkId);
      if (!artwork) return null;
      return {
        id: p.id,
        artworkId: p.artworkId,
        name: artwork.name,
        widthInches: p.widthInches ?? artwork.widthInches,
        heightInches: p.heightInches ?? artwork.heightInches,
        imageUrl: URL.createObjectURL(artwork.imageBlob),
        xInches: p.xInches,
        yInches: p.yInches,
        frameStyle: (p.frameStyle as ArtworkOnWall["frameStyle"]) ?? "none",
        frameColor: p.frameColor ?? "#1A1A1A",
      };
    })
    .filter(Boolean);

  useProjectStore.setState({
    artworksOnWall: onWall as ArtworkOnWall[],
    selectedArtworkId: null,
  });
}

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const viewMode = useProjectStore((s) => s.viewMode);
  const wallWidthInches = useProjectStore((s) => s.wallWidthInches);
  const wallHeightInches = useProjectStore((s) => s.wallHeightInches);
  const wallColor = useProjectStore((s) => s.wallColor);
  const wallTexture = useProjectStore((s) => s.wallTexture);
  const artworksOnWall = useProjectStore((s) => s.artworksOnWall);

  const [project, setProject] = useState<Project | null>(null);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [activeSpaceId, setActiveSpaceId] = useState<string | null>(null);
  const [spaceWalls, setSpaceWalls] = useState<WallType[]>([]);
  const [activeWallId, setActiveWallId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const activeWallIdRef = useRef<string | null>(null);
  activeWallIdRef.current = activeWallId;

  const flushSave = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const wId = activeWallIdRef.current;
    if (!wId) return;
    const store = useProjectStore.getState();
    await updateWall(wId, {
      widthInches: store.wallWidthInches,
      heightInches: store.wallHeightInches,
      color: store.wallColor,
      texture: store.wallTexture,
    });
    for (const aw of store.artworksOnWall) {
      await savePlacement({
        id: aw.id,
        wallId: wId,
        artworkId: aw.artworkId,
        xInches: aw.xInches,
        yInches: aw.yInches,
        widthInches: aw.widthInches,
        heightInches: aw.heightInches,
        frameStyle: aw.frameStyle,
        frameColor: aw.frameColor,
      });
    }
  }, []);

  useKeyboardShortcuts();

  // Load project
  useEffect(() => {
    async function load() {
      const proj = await getProject(projectId);
      if (!proj) {
        router.push("/");
        return;
      }
      setProject(proj);

      const projectSpaces = await getSpacesForProject(projectId);
      setSpaces(projectSpaces);

      if (projectSpaces.length > 0) {
        const space = projectSpaces[0];
        setActiveSpaceId(space.id);

        const walls = await getWallsForSpace(space.id);
        setSpaceWalls(walls);

        const artworks = await getAllArtworks();

        if (walls.length > 0) {
          const backWall = walls.find((w) => w.position === "back") ?? walls[0];
          setActiveWallId(backWall.id);
          await loadWallIntoStore(backWall, artworks);

          const roomWalls = await buildRoomWalls(walls, artworks);
          useProjectStore.getState().setRoomWalls(roomWalls);
        }
      }

      setLoaded(true);
    }
    load();
  }, [projectId, router]);

  // Keep the active wall's entry in roomWalls in sync with live store values
  useEffect(() => {
    if (!loaded || !activeWallId) return;
    const store = useProjectStore.getState();
    const updated = store.roomWalls.map((rw) =>
      rw.id === activeWallId
        ? {
            ...rw,
            widthInches: wallWidthInches,
            heightInches: wallHeightInches,
            color: wallColor,
            texture: wallTexture,
            artworks: artworksOnWall,
          }
        : rw
    );
    store.setRoomWalls(updated);
  }, [loaded, activeWallId, wallWidthInches, wallHeightInches, wallColor, wallTexture, artworksOnWall]);

  // Auto-save wall settings (debounced)
  useEffect(() => {
    if (!loaded || !activeWallId) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      await updateWall(activeWallId, {
        widthInches: wallWidthInches,
        heightInches: wallHeightInches,
        color: wallColor,
        texture: wallTexture,
      });
      await updateProject(projectId, {});

      for (const aw of artworksOnWall) {
        await savePlacement({
          id: aw.id,
          wallId: activeWallId,
          artworkId: aw.artworkId,
          xInches: aw.xInches,
          yInches: aw.yInches,
          widthInches: aw.widthInches,
          heightInches: aw.heightInches,
          frameStyle: aw.frameStyle,
          frameColor: aw.frameColor,
        });
      }
    }, 500);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [
    loaded,
    activeWallId,
    wallWidthInches,
    wallHeightInches,
    wallColor,
    wallTexture,
    artworksOnWall,
    projectId,
  ]);

  // --- Space handlers ---

  const handleSpaceChange = useCallback(
    async (spaceId: string) => {
      if (spaceId === activeSpaceId) return;
      await flushSave();
      setActiveSpaceId(spaceId);

      const walls = await getWallsForSpace(spaceId);
      setSpaceWalls(walls);

      const artworks = await getAllArtworks();

      if (walls.length > 0) {
        const backWall = walls.find((w) => w.position === "back") ?? walls[0];
        setActiveWallId(backWall.id);
        await loadWallIntoStore(backWall, artworks);

        const roomWalls = await buildRoomWalls(walls, artworks);
        useProjectStore.getState().setRoomWalls(roomWalls);
      } else {
        setActiveWallId(null);
        useProjectStore.setState({ artworksOnWall: [], selectedArtworkId: null });
        useProjectStore.getState().setRoomWalls([]);
      }
    },
    [activeSpaceId, flushSave]
  );

  const handleSpacesUpdate = useCallback(
    (updatedSpaces: Space[]) => {
      setSpaces(updatedSpaces);
    },
    []
  );

  // --- Wall handlers ---

  const handleWallsUpdate = useCallback(
    async (updatedWalls: WallType[]) => {
      setSpaceWalls(updatedWalls);
      const artworks = await getAllArtworks();
      const roomWalls = await buildRoomWalls(updatedWalls, artworks);
      useProjectStore.getState().setRoomWalls(roomWalls);
    },
    []
  );

  const handleWallChange = useCallback(
    async (wallId: string) => {
      if (wallId === activeWallId) return;
      await flushSave();
      setActiveWallId(wallId);
      const wall = spaceWalls.find((w) => w.id === wallId);
      if (!wall) return;

      const artworks = await getAllArtworks();
      await loadWallIntoStore(wall, artworks);

      const roomWalls = await buildRoomWalls(spaceWalls, artworks);
      useProjectStore.getState().setRoomWalls(roomWalls);
    },
    [spaceWalls, activeWallId, flushSave]
  );

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-app">
        <span className="text-text-muted text-sm">Loading project...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-app">
      <TopBar projectName={project?.name} projectId={projectId} />
      <SpaceTabs
        spaces={spaces}
        activeSpaceId={activeSpaceId}
        projectId={projectId}
        onSpaceChange={handleSpaceChange}
        onSpacesUpdate={handleSpacesUpdate}
      />
      {activeSpaceId && (
        <WallSubTabs
          walls={spaceWalls}
          activeWallId={activeWallId}
          spaceId={activeSpaceId}
          projectId={projectId}
          onWallChange={handleWallChange}
          onWallsUpdate={handleWallsUpdate}
        />
      )}
      <div className="flex flex-1 overflow-hidden">
        <ArtworkPanel />
        <main className="flex-1 flex flex-col overflow-hidden bg-[#E8E8E8]">
          {viewMode === "2d" ? <WallCanvas /> : <RoomView onWallSelect={handleWallChange} />}
        </main>
        <WallSettingsPanel />
      </div>
      <StatusBar />
    </div>
  );
}
