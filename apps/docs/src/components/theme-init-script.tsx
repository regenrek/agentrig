import { THEME_STORAGE_KEY } from "@/lib/theme"

export function ThemeInitScript() {
  const script = `(() => {
    try {
      let theme = null;

      try {
        theme = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
      } catch (_) {}

      if (theme !== "light" && theme !== "dark") {
        theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }

      const root = document.documentElement;
      root.classList.remove("light", "dark");
      root.classList.add(theme);

      let meta = document.querySelector('meta[name="color-scheme"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "color-scheme");
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", "light dark");
    } catch (_) {}
  })();`

  return (
    <script id="theme-init" suppressHydrationWarning>
      {script}
    </script>
  )
}
