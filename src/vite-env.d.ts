/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BOARD_API: string;
  readonly VITE_WIDGET_BASE_URL: string;
  // tirepro
  readonly VITE_CAFE24_TIREPRO_APP_CLIENT_ID: string;
  readonly VITE_TIREPRO_ALLOWED_HOSTS: string;
  readonly VITE_TIREPRO_PARENT_BASE_URL: string;
  readonly VITE_TIREPRO_BOARD_API: string;
  // kts
  readonly VITE_CAFE24_KTS_APP_CLIENT_ID: string;
  readonly VITE_KTS_ALLOWED_HOSTS: string;
  readonly VITE_KTS_PARENT_BASE_URL: string;
  readonly VITE_KTS_BOARD_API: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
