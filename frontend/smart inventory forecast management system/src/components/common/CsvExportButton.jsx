import { Download } from 'lucide-react'
import { downloadCsvFile } from '../../utils/csvExport'

export default function CsvExportButton({ data = [], filename = 'export', columns = [], title = 'Export CSV' }) {
  const handleExport = () => {
    downloadCsvFile({ data, columns, filename })
  }

  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm"
      onClick={handleExport}
      disabled={!data.length}
      title="Download spreadsheet / CSV"
    >
      <Download size={13} />
      <span>{title}</span>
    </button>
  )
}
