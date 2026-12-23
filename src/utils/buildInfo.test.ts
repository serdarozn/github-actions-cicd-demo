import { describe, expect, it } from 'vitest';
import { formatBuildTime, formatShortSha, getBuildMetadata } from './buildInfo';

describe('formatShortSha', () => {
  it('uzun commit SHA değerini ilk 7 karaktere kısaltır', () => {
    expect(formatShortSha('a1b2c3d4e5f67890')).toBe('a1b2c3d');
  });

  it('boş değerde lokal-dev döndürür', () => {
    expect(formatShortSha(undefined)).toBe('lokal-dev');
    expect(formatShortSha('   ')).toBe('lokal-dev');
  });
});

describe('formatBuildTime', () => {
  it('boş tarihte Canlı Geliştirme döndürür', () => {
    expect(formatBuildTime(undefined)).toBe('Canlı Geliştirme');
  });

  it('geçerli ISO tarihini biçimlendirir', () => {
    const formatted = formatBuildTime('2026-12-16T10:30:00.000Z');
    expect(formatted).toContain('2026');
  });
});

describe('getBuildMetadata', () => {
  it('GitHub Actions ortam değişkenlerini doğru okur', () => {
    const meta = getBuildMetadata({
      VITE_APP_VERSION: '1.2.0',
      VITE_COMMIT_SHA: '9f8e7d6c5b4a',
      VITE_BUILD_NUMBER: '14',
      VITE_BRANCH: 'main',
      VITE_BUILD_TIME: '2026-12-16T12:00:00.000Z',
      VITE_DEPLOY_ENV: 'GitHub Pages (Production)',
      VITE_REPO_URL: 'https://github.com/serdarozn/github-actions-cicd-demo',
    });

    expect(meta.version).toBe('1.2.0');
    expect(meta.shortSha).toBe('9f8e7d6');
    expect(meta.buildNumber).toBe('#14');
    expect(meta.branch).toBe('main');
    expect(meta.isProduction).toBe(true);
  });

  it('ortam değişkeni yoksa lokal varsayılanları kullanır', () => {
    const meta = getBuildMetadata({});
    expect(meta.shortSha).toBe('lokal-dev');
    expect(meta.buildNumber).toBe('Lokal');
    expect(meta.isProduction).toBe(false);
  });
});
