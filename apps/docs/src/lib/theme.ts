export type Theme = 'light' | 'dark' | 'system'

// The theme choice lives only in the browser, so the static site needs no server.
export const THEME_STORAGE_KEY = 'agentrig-theme'
