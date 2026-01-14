'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency, formatDate } from '@/utils/format'
import Link from 'next/link'

interface Account {
  id: string
  name: string
  type: string
  currency: string
}

interface Item {
  id: string
  name: string
  amount: number
  category?: string
  snapshotId: string
  snapshot?: {
    date: string
  }
}

export default function AccountItemsPage() {
  const params = useParams()
  const accountId = params.id as string
  const [account, setAccount] = useState<Account | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [snapshots, setSnapshots] = useState<any[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    amount: 0,
    category: '',
    snapshotId: '',
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (accountId) {
      fetchAccount()
      fetchItems()
      fetchSnapshots()
    }
  }, [accountId])

  async function fetchAccount() {
    try {
      const response = await fetch(`/api/accounts/${accountId}`)
      const data = await response.json()
      setAccount(data)
    } catch (error) {
      console.error('Error fetching account:', error)
    }
  }

  async function fetchItems() {
    try {
      const response = await fetch(`/api/items?accountId=${accountId}`)
      const data = await response.json()
      setItems(data)
    } catch (error) {
      console.error('Error fetching items:', error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchSnapshots() {
    try {
      const response = await fetch('/api/snapshots')
      const data = await response.json()
      setSnapshots(data)
      if (data.length > 0 && !formData.snapshotId) {
        setFormData(prev => ({ ...prev, snapshotId: data[0].id }))
      }
    } catch (error) {
      console.error('Error fetching snapshots:', error)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const url = editingItem ? `/api/items/${editingItem.id}` : '/api/items'
      const method = editingItem ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          accountId,
          amount: parseFloat(formData.amount.toString()),
        }),
      })

      if (response.ok) {
        await fetchItems()
        setIsModalOpen(false)
        setEditingItem(null)
        setFormData({
          name: '',
          amount: 0,
          category: '',
          snapshotId: snapshots[0]?.id || '',
        })
      }
    } catch (error) {
      console.error('Error saving item:', error)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this item?')) return

    try {
      const response = await fetch(`/api/items/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchItems()
      }
    } catch (error) {
      console.error('Error deleting item:', error)
    }
  }

  function openEditModal(item: Item) {
    setEditingItem(item)
    setFormData({
      name: item.name,
      amount: item.amount,
      category: item.category || '',
      snapshotId: item.snapshotId,
    })
    setIsModalOpen(true)
  }

  function openNewModal() {
    setEditingItem(null)
    setFormData({
      name: '',
      amount: 0,
      category: '',
      snapshotId: snapshots[0]?.id || '',
    })
    setIsModalOpen(true)
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!account) {
    return <div className="text-center py-12">Account not found</div>
  }

  return (
    <div>
      <div className="mb-8">
        <Link href="/accounts" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
          ← Back to Accounts
        </Link>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{account.name}</h1>
            <p className="text-gray-600">{account.type} • {account.currency}</p>
          </div>
          <Button onClick={openNewModal}>Add Item</Button>
        </div>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <Card key={item.id}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                {item.category && (
                  <p className="text-sm text-gray-500">{item.category}</p>
                )}
                {item.snapshot && (
                  <p className="text-xs text-gray-400 mt-1">
                    Snapshot: {formatDate(item.snapshot.date)}
                  </p>
                )}
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-gray-900">
                  {formatCurrency(item.amount, account.currency)}
                </div>
                <div className="flex gap-2 mt-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openEditModal(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {items.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">No items in this account yet.</p>
          <Button onClick={openNewModal}>Add Item</Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingItem(null)
        }}
        title={editingItem ? 'Edit Item' : 'Add Item'}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false)
                setEditingItem(null)
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingItem ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Item Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount *
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category (optional)
            </label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Snapshot *
            </label>
            <select
              value={formData.snapshotId}
              onChange={(e) => setFormData({ ...formData, snapshotId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              {snapshots.map((snapshot) => (
                <option key={snapshot.id} value={snapshot.id}>
                  {formatDate(snapshot.date)}
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>
    </div>
  )
}
