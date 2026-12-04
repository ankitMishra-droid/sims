export default function KpiCard({
  label,
  title,
  value,
  subtitle,
  icon: Icon,
  variant, // 'emerald' | 'amber' | 'rose' | 'blue' | 'purple'
  color,
  onClick = null,
}) {
  const resolvedLabel = label || title || ''
  const resolvedVariant = variant || color || 'default'

  return (
    <div
      className={`kpi-card ${resolvedVariant}`}
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : {}}
    >
      <div className="kpi-content">
        <span className="kpi-label">{resolvedLabel}</span>
        <span className="kpi-value">{value}</span>
        {subtitle && <span className="kpi-subtitle">{subtitle}</span>}
      </div>
      {Icon && (
        <div className="kpi-icon-box">
          <Icon size={22} />
        </div>
      )}
    </div>
  )
}
