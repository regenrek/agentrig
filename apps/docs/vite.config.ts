import { readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import Icons from 'unplugin-icons/vite'
import { defineConfig, type Plugin } from 'vite'
import tsConfigPaths from 'vite-tsconfig-paths'
import tailwindcss from '@tailwindcss/vite'
import mdx from 'fumadocs-mdx/vite'
import { SEARCH_INDEX_PATH } from './src/lib/search'

const LEGACY_DOCS_PREFIX = '/docs'
const LEGACY_REDIRECT_STATUS = 307

// Old links used a /docs prefix. Cloudflare serves these redirects from dist/client/_redirects.
// Only exact rules for prerendered pages are written (no wildcards or placeholders), so a
// request path can never become a redirect target on another host.
function legacyDocsRedirects(): Plugin {
  return {
    name: 'agentrig-docs:legacy-docs-redirects',
    apply: 'build',
    enforce: 'post',
    buildApp: {
      // Runs after the TanStack Start post-build hook, which prerenders the pages.
      order: 'post',
      async handler(builder) {
        const clientConfig = builder.environments.client.config
        const outDir = path.resolve(clientConfig.root, clientConfig.build.outDir)
        const files = await readdir(outDir, { recursive: true })
        const pagePaths = files
          .filter((file) => file.endsWith('.html'))
          .map((file) => `/${file.split(path.sep).join('/')}`.replace(/(\/index)?\.html$/, '') || '/')
          .sort()
        if (pagePaths.length === 0) {
          throw new Error(`No prerendered pages found in ${outDir}`)
        }
        const rules = [`${LEGACY_DOCS_PREFIX} / ${LEGACY_REDIRECT_STATUS}`, `${LEGACY_DOCS_PREFIX}/ / ${LEGACY_REDIRECT_STATUS}`]
        for (const pagePath of pagePaths) {
          if (pagePath === '/') continue
          rules.push(`${LEGACY_DOCS_PREFIX}${pagePath} ${pagePath} ${LEGACY_REDIRECT_STATUS}`)
          rules.push(`${LEGACY_DOCS_PREFIX}${pagePath}/ ${pagePath} ${LEGACY_REDIRECT_STATUS}`)
        }
        await writeFile(path.join(outDir, '_redirects'), `${rules.join('\n')}\n`)
      },
    },
  }
}

export default defineConfig({
  server: {
    port: 5173,
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    exclude: [
      'fumadocs-mdx:collections/browser',
      'fumadocs-mdx:collections/server',
    ],
  },
  ssr: {
    noExternal: ['fumadocs-ui', 'fumadocs-core', 'fumadocs-mdx'],
  },
  plugins: [
    mdx(await import('./source.config')),
    tailwindcss(),
    tsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    // Production is static: every page and the search index are prerendered into dist/client.
    tanstackStart({
      pages: [{ path: '/' }, { path: SEARCH_INDEX_PATH }],
      prerender: {
        enabled: true,
        crawlLinks: true,
        // The preview server runs in the build process; rendering one page at a time keeps a
        // long render (the search index) from stalling the next connection.
        concurrency: 1,
        // Write /cli/init as cli/init.html so the public URLs keep no trailing slash.
        autoSubfolderIndex: false,
      },
    }),
    Icons({
      compiler: 'jsx',
      jsx: 'react',
      autoInstall: false,
    }),
    react(),
    legacyDocsRedirects(),
  ],
})
