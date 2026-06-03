/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GEMINI_API_KEY: string
  readonly VITE_TURSO_DB_URL: string
  readonly VITE_TURSO_DB_AUTH_TOKEN: string
  readonly VITE_IMAGEKIT_PUBLIC_KEY: string
  readonly VITE_IMAGEKIT_PRIVATE_KEY: string
  readonly VITE_IMAGEKIT_URL_ENDPOINT: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
