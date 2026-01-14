'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency } from '@/utils/format'
import Link from 'next/link'

interface Account {
  id: string
  name: string
  type: string
  subtype?: string
  institution?: string
  currency: string
  ownership: string
  items: any[]
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    type: 'ASSET',
    subtype: '',
    institution: '',
    currency: 'USD',
    ownership: 'SELF',
    tags: [] as string[],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAccounts()
  }, [])

  async function fetchAccounts() {
    try {
      const response = await fetch('/api/accounts')
      const data = await response.json()
      setAccounts(data)
    } catch (error) {
      console.error('Error fetching accounts:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const url = editingAccount ? `/api/accounts/${editingAccount.id}` : '/api/accounts'
      const method = editingAccount ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        await fetchAccounts()
        setIsModalOpen(false)
        setEditingAccount(null)
        setFormData({
          name: '',
          type: 'ASSET',
          subtype: '',
          institution: '',
          currency: 'USD',
          ownership: 'SELF',
          tags: [],
        })
      }
    } catch (error) {
      console.error('Error saving account:', error)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this account? All items will be deleted.')) return

    try {
      const response = await fetch(`/api/accounts/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchAccounts()
      }
    } catch (error) {
      console.error('Error deleting account:', error)
    }
  }

  function openEditModal(account: Account) {
    setEditingAccount(account)
    setFormData({
      name: account.name,
      type: account.type,
      subtype: account.subtype || '',
      institution: account.institution || '',
      currency: account.currency,
      ownership: account.ownership,
      tags: [],
    })
    setIsModalOpen(true)
  }

  function openNewModal() {
    setEditingAccount(null)
    setFormData({
      name: '',
      type: 'ASSET',
      subtype: '',
      institution: '',
      currency: 'USD',
      ownership: 'SELF',
      tags: [],
    })
    setIsModalOpen(true)
  }

  const accountTypes = [
    'ASSET',
    'DEBT',
    'INVESTMENT',
    'INSURANCE',
    'INCOME',
    'REVOLVING_CREDIT',
  ]

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Accounts</h1>
          <p className="text-gray-600">Manage your financial accounts</p>
        </div>
        <Button onClick={openNewModal}>Create Account</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((account) => {
          const totalValue = account.items?.reduce((sum, item) => sum + (item.amount || 0), 0) || 0
          return (
            <Card key={account.id}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{account.name}</h3>
                  <p className="text-sm text-gray-500">{account.type}</p>
                  {account.subtype && (
                    <p className="text-xs text-gray-400">{account.subtype}</p>
                  )}
                </div>
              </div>
              {account.institution && (
                <p className="text-sm text-gray-600 mb-2">{account.institution}</p>
              )}
              <div className="text-lg font-semibold text-gray-900 mb-4">
                {formatCurrency(totalValue, account.currency)}
              </div>
              <div className="flex gap-2">
                <Link href={`/accounts/${account.id}`}>
                  <Button size="sm" variant="secondary">View Items</Button>
                </Link>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => openEditModal(account)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(account.id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      {accounts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">No accounts yet. Create your first account to get started.</p>
          <Button onClick={openNewModal}>Create Account</Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingAccount(null)
        }}
        title={editingAccount ? 'Edit Account' : 'Create Account'}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false)
                setEditingAccount(null)
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingAccount ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Account Name *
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
              Account Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              {accountTypes.map((type) => (
                <option key={type} value={type}>
                  {type.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subtype (optional)
            </label>
            <input
              type="text"
              value={formData.subtype}
              onChange={(e) => setFormData({ ...formData, subtype: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., SAVINGS, HOME_LOAN"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Institution (optional)
            </label>
            <input
              type="text"
              value={formData.institution}
              onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Currency
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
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
                Ownership
              </label>
              <select
                value={formData.ownership}
                onChange={(e) => setFormData({ ...formData, ownership: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="SELF">Self</option>
                <option value="SPOUSE">Spouse</option>
                <option value="JOINT">Joint</option>
                <option value="FAMILY">Family</option>
                <option value="BUSINESS">Business</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}
