import { Button, EmptyState, KogLogo, KogThemeProvider } from "@kog/ui";
import { AlertTriangle } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CommandPalette } from "./features/command/command-palette";
import { HomeView } from "./features/home/home-view";
import { ReviewNotesView } from "./features/notes/review-notes-view";
import { RadarView } from "./features/radar/radar-view";
import { AppHeader } from "./features/shell/app-header";
import { type AppSection, FloatingDock } from "./features/shell/floating-dock";
import { type XrayTab, XrayView } from "./features/xray/xray-view";
import { districtOf } from "./lib/file-labels";
import type { FileHealth, ScopeRequest } from "./lib/types";
import { useKogData } from "./lib/use-kog-data";

export function App() {
  const [section, setSection] = useState<AppSection>("home");
  const [xrayTab, setXrayTab] = useState<XrayTab>("city");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [scope, setScope] = useState<ScopeRequest>("auto");
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const data = useKogData(scope);
  const files = useMemo(() => data.snapshot?.files ?? [], [data.snapshot]);
  const changedCount = useMemo(
    () => files.filter((f) => f.diff_status !== "unchanged").length,
    [files],
  );
  const repoName =
    data.snapshot?.root.split("/").filter(Boolean).pop() ?? "repository";
  const activeScope = data.snapshot?.diff_scope ?? "none";

  const districts = useMemo(() => {
    const set = new Set<string>();
    for (const f of files) set.add(districtOf(f.path));
    return Array.from(set).sort();
  }, [files]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleOpenInRadar = useCallback((path: string) => {
    setSelectedPath(path);
    setSection("radar");
  }, []);

  const handlePaletteSelectFile = useCallback((file: FileHealth) => {
    setSelectedPath(file.path);
    setSection(file.diff_status !== "unchanged" ? "radar" : "xray");
  }, []);

  const isImmersiveCity = section === "xray" && xrayTab === "city";

  return (
    <KogThemeProvider>
      <div className="relative flex h-dvh flex-col overflow-hidden bg-background">
        <AppHeader
          immersive={isImmersiveCity}
          repoName={repoName}
          scope={scope}
          activeScope={activeScope}
          refreshing={data.loading}
          onGoHome={() => setSection("home")}
          onChangeScope={setScope}
          onRescan={data.refresh}
        />

        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {data.error ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <EmptyState
                icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
                heading="Could not connect to KOG engine"
                description={data.error}
                action={
                  <Button variant="outline" onClick={data.refresh}>
                    Retry
                  </Button>
                }
              />
            </div>
          ) : data.loading && !data.snapshot ? (
            <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
              <KogLogo className="kog-pulse mr-2.5 h-5 w-5 text-foreground" />
              Scanning repository...
            </div>
          ) : section === "home" ? (
            <HomeView
              files={files}
              scope={scope}
              repoRoot={data.snapshot?.root ?? "."}
              onOpenRadar={() => setSection("radar")}
              onChangeScope={setScope}
              onSwitchToXray={() => setSection("xray")}
            />
          ) : section === "radar" ? (
            <RadarView
              snapshotRevision={data.snapshotRevision}
              files={files}
              scope={scope}
              activeScope={activeScope}
              selectedPath={selectedPath}
              onSelectPath={setSelectedPath}
              reviewedSet={data.reviewedSet}
              notes={data.notes}
              onToggleReviewed={data.toggleReviewed}
              onAddNote={data.addNote}
              onRemoveNote={data.removeNote}
              onChangeScope={setScope}
            />
          ) : section === "notes" ? (
            <ReviewNotesView
              notes={data.notes}
              onOpenFile={handleOpenInRadar}
              onRemoveNote={data.removeNote}
            />
          ) : (
            <XrayView
              files={files}
              gitAvailable={data.snapshot?.git_available ?? true}
              tab={xrayTab}
              districts={districts}
              selectedDistrict={selectedDistrict}
              selectedPath={selectedPath}
              onSelectDistrict={setSelectedDistrict}
              onSelectPath={setSelectedPath}
              onOpenInRadar={handleOpenInRadar}
            />
          )}
        </main>

        <FloatingDock
          section={section}
          onSelectSection={(next) => {
            if (next === "radar") setSelectedPath(null);
            setSection(next);
          }}
          xrayTab={xrayTab}
          onSelectXrayTab={setXrayTab}
          changedCount={changedCount}
          notesCount={data.notes.length}
          totalFiles={files.length}
          onOpenPalette={() => setPaletteOpen(true)}
        />

        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          files={files}
          onSelectFile={handlePaletteSelectFile}
          onSwitchSection={setSection}
          onChangeScope={setScope}
          onRefresh={data.refresh}
        />
      </div>
    </KogThemeProvider>
  );
}
