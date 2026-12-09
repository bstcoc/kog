import {
  Box,
  FileCode2,
  House,
  MessageSquare,
  Radar,
  RefreshCw,
} from "lucide-react";
import type { PaletteIconName } from "./palette-items";

export function PaletteIcon({ icon }: { icon: PaletteIconName }) {
  const cls = "h-4 w-4 shrink-0 text-muted-foreground";
  switch (icon) {
    case "home":
      return <House className={cls} />;
    case "radar":
      return <Radar className={cls} />;
    case "notes":
      return <MessageSquare className={cls} />;
    case "xray":
      return <Box className={cls} />;
    case "scope":
      return <RefreshCw className={cls} />;
    default:
      return <FileCode2 className={cls} />;
  }
}
