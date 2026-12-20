import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import * as React from "react";
import { RootProvider } from "fumadocs-ui/provider/tanstack";
import appCss from "@/styles/app.css?url";
import { ThemeInitScript } from "@/components/theme-init-script";
import { ThemeProvider } from "@/components/theme-provider";
import { SEARCH_INDEX_PATH } from "@/lib/search";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Agentrig Docs" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  // The inline theme script sets the light or dark class before the first paint.
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeInitScript />
        <HeadContent />
      </head>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <RootProvider
            theme={{ enabled: false }}
            search={{ options: { type: "static", api: SEARCH_INDEX_PATH } }}
          >
            {children}
          </RootProvider>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
