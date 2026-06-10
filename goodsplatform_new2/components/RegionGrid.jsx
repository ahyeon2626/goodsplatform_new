import Link from 'next/link'

export default function RegionGrid({ regions = [] }) {
  return (
    <div className="region-grid">
      {regions.map(r => (
        <Link
          key={r.id}
          className="region-card"
          href={`/regional?region=${r.slug || r.id}`}
        >
          <span className="region-emoji">{r.emoji || '📦'}</span>
          <span className="region-name">{r.name}</span>
          {r.product_count && (
            <span className="region-count">{r.product_count}개</span>
          )}
        </Link>
      ))}
    </div>
  )
}
