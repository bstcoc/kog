import {
  type CommandPaletteProps,
  CommandPaletteModal,
} from "./command-palette-modal";

export function CommandPalette(props: CommandPaletteProps) {
  if (!props.open) return null;
  return <CommandPaletteModal {...props} />;
}
