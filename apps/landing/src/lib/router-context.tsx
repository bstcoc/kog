import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { canonicalPath, parseRoute, type AppRoute } from "./router";

type RouterLocation = {
  pathname: string;
  hash: string;
};

type RouterContextValue = {
  pathname: string;
  route: AppRoute;
  navigate: (to: string) => void;
};

const RouterContext = createContext<RouterContextValue | null>(null);

function readWindowLocation(): RouterLocation {
  return {
    pathname: canonicalPath(parseRoute(window.location.pathname)),
    hash: window.location.hash,
  };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<RouterLocation>(readWindowLocation);
  const route = useMemo(() => parseRoute(location.pathname), [location.pathname]);

  useEffect(() => {
    const handlePopState = () => {
      setLocation(readWindowLocation());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const scrolledPathname = useRef<string | null>(null);

  useEffect(() => {
    if (window.location.pathname !== location.pathname) {
      window.history.replaceState(null, "", `${location.pathname}${location.hash}`);
    }

    const samePage = scrolledPathname.current === location.pathname;
    scrolledPathname.current = location.pathname;
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;

    if (target) {
      target.scrollIntoView({ behavior: samePage ? "smooth" : "instant", block: "start" });
      return;
    }
    window.scrollTo({ top: 0, behavior: samePage ? "smooth" : "instant" });
  }, [location]);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const targetPath = canonicalPath(parseRoute(url.pathname));
    const targetHash = url.hash;
    const nextUrl = `${targetPath}${targetHash}`;
    const currentUrl = `${window.location.pathname}${window.location.hash}`;

    if (nextUrl !== currentUrl) {
      window.history.pushState(null, "", nextUrl);
    }
    setLocation({ pathname: targetPath, hash: targetHash });
  }, []);

  const value = useMemo<RouterContextValue>(
    () => ({ pathname: location.pathname, route, navigate }),
    [location.pathname, route, navigate],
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
