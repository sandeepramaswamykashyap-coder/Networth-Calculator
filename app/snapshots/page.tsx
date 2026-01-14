'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatDate } from '@/utils/format'
import { format } from 'date-fns'

interface Snapshot {
  id: string
  date: string
  baseCurrency: string
  notes?: string
  items: any[]
}

export default function SnapshotsPage() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSnapshot, setEditingSnapshot] = useState<Snapshot | null>(null)
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    baseCurrency: 'USD',
    notes: '',
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSnapshots()
  }, [])

  async function fetchSnapshots() {
    try {
      const response = await fetch('/api/snapshots')
      const data = await response.json()
      setSnapshots(data)
    } catch (error) {
      console.error('Error fetching snapshots:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const url = editingSnapshot ? `/api/snapshots/${editingSnapshot.id}` : '/api/snapshots'
      const method = editingSnapshot ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        await fetchSnapshots()
        setIsModalOpen(false)
        setEditingSnapshot(null)
        setFormData({
          date: format(new Date(), 'yyyy-MM-dd'),
          baseCurrency: 'USD',
          notes: '',
        })
      }
    } catch (error) {
      console.error('Error saving snapshot:', error)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this snapshot?')) return

    try {
      const response = await fetch(`/api/snapshots/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchSnapshots()
      }
    } catch (error) {
      console.error('Error deleting snapshot:', error)
    }
  }

  async function handleCopy(id: string) {
    try {
      const snapshot = snapshots.find(s => s.id === id)
      if (!snapshot) return

      const newDate = new Date()
      newDate.setMonth(newDate.getMonth() + 1)
      newDate.setDate(1)

      const response = await fetch('/api/snapshots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: newDate.toISOString(),
          baseCurrency: snapshot.baseCurrency,
          notes: `Copied from ${formatDate(snapshot.date)}`,
        }),
      })

      if (response.ok) {
        await fetchSnapshots()
      }
    } catch (error) {
      console.error('Error copying snapshot:', error)
    }
  }

  function openEditModal(snapshot: Snapshot) {
    setEditingSnapshot(snapshot)
    setFormData({
      date: format(new Date(snapshot.date), 'yyyy-MM-dd'),
      baseCurrency: snapshot.baseCurrency,
      notes: snapshot.notes || '',
    })
    setIsModalOpen(true)
  }

  function openNewModal() {
    setEditingSnapshot(null)
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      baseCurrency: 'USD',
      notes: '',
    })
    setIsModalOpen(true)
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Snapshots</h1>
          <p className="text-gray-600">Track your net worth over time with monthly snapshots</p>
        </div>
        <Button onClick={openNewModal}>Create Snapshot</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {snapshots.map((snapshot) => (
          <Card key={snapshot.id}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {formatDate(snapshot.date)}
                </h3>
                <p className="text-sm text-gray-500">{snapshot.baseCurrency}</p>
              </div>
            </div>
            {snapshot.notes && (
              <p className="text-sm text-gray-600 mb-4">{snapshot.notes}</p>
            )}
            <div className="text-sm text-gray-600 mb-4">
              {snapshot.items?.length || 0} items
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => openEditModal(snapshot)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleCopy(snapshot.id)}
              >
                Copy
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => handleDelete(snapshot.id)}
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {snapshots.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">No snapshots yet. Create your first one to get started.</p>
          <Button onClick={openNewModal}>Create Snapshot</Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingSnapshot(null)
        }}
        title={editingSnapshot ? 'Edit Snapshot' : 'Create Snapshot'}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false)
                setEditingSnapshot(null)
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingSnapshot ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Base Currency
            </label>
            <select
              value={formData.baseCurrency}
              onChange={(e) => setFormData({ ...formData, baseCurrency: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes (optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>
        </form>
      </Modal>
    </div>
  )
}
