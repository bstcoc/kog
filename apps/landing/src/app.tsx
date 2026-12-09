import { KogThemeProvider } from "@kog/ui";
import { AppShell } from "./app-shell";
import { RouterProvider } from "./lib/router-context";

export function App() {
  return (
    <KogThemeProvider>
      <RouterProvider>
        <AppShell />
      </RouterProvider>
    </KogThemeProvider>
  );
}
