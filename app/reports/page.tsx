'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/utils/format'

interface Snapshot {
  id: string
  date: string
  baseCurrency: string
  items: any[]
}

export default function ReportsPage() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([])
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSnapshots()
  }, [])

  async function fetchSnapshots() {
    try {
      const response = await fetch('/api/snapshots')
      const data = await response.json()
      setSnapshots(data)
      if (data.length > 0) {
        setSelectedSnapshotId(data[0].id)
      }
    } catch (error) {
      console.error('Error fetching snapshots:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleExport(format: 'json' | 'csv') {
    try {
      let url = `/api/export?format=${format}`
      if (format === 'csv' && selectedSnapshotId) {
        url += `&snapshotId=${selectedSnapshotId}`
      }

      const response = await fetch(url)
      if (format === 'json') {
        const data = await response.json()
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'net-worth-export.json'
        a.click()
      } else {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        const snapshot = snapshots.find(s => s.id === selectedSnapshotId)
        const date = snapshot ? formatDate(snapshot.date).replace(/,/g, '') : 'export'
        a.download = `snapshot-${date}.csv`
        a.click()
      }
    } catch (error) {
      console.error('Error exporting data:', error)
      alert('Failed to export data')
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (snapshots.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">No Snapshots Yet</h2>
        <p className="text-gray-600 mb-6">Create a snapshot to generate reports.</p>
        <Button onClick={() => window.location.href = '/snapshots'}>Create Snapshot</Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Export</h1>
        <p className="text-gray-600 mb-4">
          Export your financial data in various formats
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card title="Export Options">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Snapshot (for CSV export)
              </label>
              <select
                value={selectedSnapshotId}
                onChange={(e) => setSelectedSnapshotId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {snapshots.map((snapshot) => (
                  <option key={snapshot.id} value={snapshot.id}>
                    {formatDate(snapshot.date)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => handleExport('json')}>
                Export JSON (Full Database)
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleExport('csv')}
                disabled={!selectedSnapshotId}
              >
                Export CSV (Snapshot)
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Export Information">
          <div className="space-y-3 text-sm text-gray-600">
            <p>
              <strong>JSON Export:</strong> Exports your complete database including all snapshots, accounts, items, and goals.
            </p>
            <p>
              <strong>CSV Export:</strong> Exports a single snapshot's items in a spreadsheet-friendly format.
            </p>
            <p className="text-xs text-gray-500 mt-4">
              All exports are generated locally. No data is sent to external servers.
            </p>
          </div>
        </Card>
      </div>

      <Card title="Data Summary">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-sm text-gray-600">Total Snapshots</div>
            <div className="text-2xl font-bold text-gray-900">{snapshots.length}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Total Items</div>
            <div className="text-2xl font-bold text-gray-900">
              {snapshots.reduce((sum, s) => sum + (s.items?.length || 0), 0)}
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
