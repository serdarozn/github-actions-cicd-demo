export interface BuildMetadata {
  version: string;
  commitSha: string;
  shortSha: string;
  buildNumber: string;
  branch: string;
  buildTime: string;
  environment: string;
  repoUrl: string;
  isProduction: boolean;
}

export function formatShortSha(sha?: string): string {
  if (!sha || sha.trim().length === 0) {
    return 'lokal-dev';
  }
  const clean = sha.trim();
  return clean.length > 7 ? clean.slice(0, 7) : clean;
}

export function formatBuildTime(isoString?: string): string {
  if (!isoString || isoString.trim().length === 0) {
    return 'Canlı Geliştirme';
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

export function getBuildMetadata(
  env: Record<string, string | undefined> = import.meta.env,
): BuildMetadata {
  const commitSha = env.VITE_COMMIT_SHA?.trim() || '';
  const buildNumber = env.VITE_BUILD_NUMBER?.trim() || 'Lokal';
  const branch = env.VITE_BRANCH?.trim() || 'local';
  const environment = env.VITE_DEPLOY_ENV?.trim() || 'Lokal Geliştirme';
  const repoUrl =
    env.VITE_REPO_URL?.trim() || 'https://github.com/serdarozn/github-actions-cicd-demo';
  const version = env.VITE_APP_VERSION?.trim() || '1.0.0';

  return {
    version,
    commitSha,
    shortSha: formatShortSha(commitSha),
    buildNumber: buildNumber === 'Lokal' ? 'Lokal' : `#${buildNumber}`,
    branch,
    buildTime: formatBuildTime(env.VITE_BUILD_TIME),
    environment,
    repoUrl,
    isProduction: environment.toLowerCase().includes('production'),
  };
}
