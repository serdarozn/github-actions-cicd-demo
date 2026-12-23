/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_VERSION?: string;
  readonly VITE_COMMIT_SHA?: string;
  readonly VITE_BUILD_NUMBER?: string;
  readonly VITE_BRANCH?: string;
  readonly VITE_BUILD_TIME?: string;
  readonly VITE_DEPLOY_ENV?: string;
  readonly VITE_REPO_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
