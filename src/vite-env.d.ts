/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_SCRIPT_URL: string;
  readonly VITE_WEDDING_DATE?: string;
  readonly VITE_WEDDING_START_TIME?: string;
  readonly VITE_WEDDING_END_TIME?: string;
  readonly VITE_WEDDING_LOCATION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
