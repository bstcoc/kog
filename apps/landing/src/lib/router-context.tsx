import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { parseRoute, type AppRoute } from "./router";

type RouterContextValue = {
  pathname: string;
  route: AppRoute;
  navigate: (to: string) => void;
};

const RouterContext = createContext<RouterContextValue | null>(null);

function scrollToHash(hash: string): void {
  const id = hash.slice(1);
  if (!id) return;
  requestAnimationFrame(() => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const targetPath = url.pathname;
    const targetHash = url.hash;
    const nextUrl = `${targetPath}${targetHash}`;
    const currentUrl = `${window.location.pathname}${window.location.hash}`;

    if (nextUrl !== currentUrl) {
      window.history.pushState(null, "", nextUrl);
    }
    setPathname(targetPath);

    if (targetHash) {
      scrollToHash(targetHash);
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const value = useMemo<RouterContextValue>(
    () => ({ pathname, route: parseRoute(pathname), navigate }),
    [pathname, navigate],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error("useRouter must be used inside RouterProvider");
  }
  return ctx;
}
