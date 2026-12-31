import type { CSSProperties } from 'react'

export interface ReleaseMark {
  version: string
  date?: string
  /** How many entries it holds, which is how tall it stands. */
  size: number
  isMinor: boolean
}

/** Every release as a bar, oldest to newest; each goes to its own entry. */
export function ReleaseMap({ label, releases }: { label: string; releases: ReleaseMark[] }) {
  const most = Math.max(...releases.map((release) => release.size))
  return (
    <nav aria-label={label} className="folio-release-map">
      {releases.map((release, index) => (
        <a
          key={release.version}
          href={`#v${release.version}`}
          aria-label={[release.version, release.date].filter(Boolean).join(', ')}
          data-minor={release.isMinor || undefined}
          className="folio-release-mark"
          style={{ '--share': Math.sqrt(release.size / most), '--step': index } as CSSProperties}
        >
          <span className="folio-release-bar" />
          <span aria-hidden className="folio-release-tip">{release.version}</span>
        </a>
      ))}
    </nav>
  )
}
