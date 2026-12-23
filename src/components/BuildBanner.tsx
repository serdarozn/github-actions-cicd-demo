import { GitBranch, GitCommitHorizontal, Globe, Layers, Server, Tag } from 'lucide-react';
import type { BuildMetadata } from '../utils/buildInfo';

interface BuildBannerProps {
  meta: BuildMetadata;
}

export function BuildBanner({ meta }: BuildBannerProps) {
  const commitLink = meta.commitSha ? `${meta.repoUrl}/commit/${meta.commitSha}` : undefined;

  return (
    <section
      aria-label="CI/CD Derleme Bilgileri"
      className="telemetry-bar"
      data-testid="build-banner"
    >
      <div className="telemetry-item">
        <Tag size={15} className="telemetry-icon accent-emerald" />
        <span className="telemetry-label">Sürüm</span>
        <strong className="telemetry-value mono">v{meta.version}</strong>
      </div>

      <div className="telemetry-item">
        <GitCommitHorizontal size={15} className="telemetry-icon accent-sky" />
        <span className="telemetry-label">Commit</span>
        {commitLink ? (
          <a
            href={commitLink}
            target="_blank"
            rel="noreferrer"
            className="telemetry-value mono telemetry-link"
          >
            {meta.shortSha}
          </a>
        ) : (
          <strong className="telemetry-value mono">{meta.shortSha}</strong>
        )}
      </div>

      <div className="telemetry-item">
        <Layers size={15} className="telemetry-icon accent-violet" />
        <span className="telemetry-label">Run</span>
        <strong className="telemetry-value mono">{meta.buildNumber}</strong>
      </div>

      <div className="telemetry-item">
        <GitBranch size={15} className="telemetry-icon accent-amber" />
        <span className="telemetry-label">Dal</span>
        <strong className="telemetry-value mono">{meta.branch}</strong>
      </div>

      <div className="telemetry-item">
        {meta.isProduction ? (
          <Globe size={15} className="telemetry-icon accent-emerald" />
        ) : (
          <Server size={15} className="telemetry-icon accent-sky" />
        )}
        <span className="telemetry-label">Ortam</span>
        <strong className="telemetry-value">
          {meta.environment} · <span className="muted-inline">{meta.buildTime}</span>
        </strong>
      </div>
    </section>
  );
}
