/**
 * Escape a CSV cell value and neutralize formula injection prefixes (=, +, -, @, tab, CR).
 */
export function escapeCsvCell(raw) {
  if (raw === null || raw === undefined) return '""'
  let str = String(raw)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`
  }
  return `"${str.replace(/"/g, '""')}"`
}

/**
 * Trigger a UTF-8 CSV file download with Blob URL cleanup.
 */
export function downloadCsvFile({ data = [], columns = [], filename = 'export' }) {
  if (!Array.isArray(data) || data.length === 0) return

  const keys = columns.length > 0 ? columns.map((c) => c.key) : Object.keys(data[0])
  const headerRow = (columns.length > 0 ? columns.map((c) => c.label || c.key) : keys)
    .map(escapeCsvCell)
    .join(',')

  const bodyRows = data.map((row) => keys.map((k) => escapeCsvCell(row?.[k])).join(','))
  const csvContent = `\uFEFF${[headerRow, ...bodyRows].join('\n')}`

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
