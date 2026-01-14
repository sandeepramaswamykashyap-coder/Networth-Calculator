'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency, formatDate } from '@/utils/format'
import { format } from 'date-fns'

interface Goal {
  id: string
  type: string
  name: string
  targetAmount: number
  targetDate?: string
  priority: number
  currentAmount: number
  notes?: string
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
  const [formData, setFormData] = useState({
    type: 'EMERGENCY_FUND',
    name: '',
    targetAmount: 0,
    targetDate: '',
    priority: 5,
    currentAmount: 0,
    notes: '',
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGoals()
  }, [])

  async function fetchGoals() {
    try {
      const response = await fetch('/api/goals')
      const data = await response.json()
      setGoals(data)
    } catch (error) {
      console.error('Error fetching goals:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const url = editingGoal ? `/api/goals/${editingGoal.id}` : '/api/goals'
      const method = editingGoal ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          targetDate: formData.targetDate || undefined,
        }),
      })

      if (response.ok) {
        await fetchGoals()
        setIsModalOpen(false)
        setEditingGoal(null)
        setFormData({
          type: 'EMERGENCY_FUND',
          name: '',
          targetAmount: 0,
          targetDate: '',
          priority: 5,
          currentAmount: 0,
          notes: '',
        })
      }
    } catch (error) {
      console.error('Error saving goal:', error)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this goal?')) return

    try {
      const response = await fetch(`/api/goals/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchGoals()
      }
    } catch (error) {
      console.error('Error deleting goal:', error)
    }
  }

  function openEditModal(goal: Goal) {
    setEditingGoal(goal)
    setFormData({
      type: goal.type,
      name: goal.name,
      targetAmount: goal.targetAmount,
      targetDate: goal.targetDate ? format(new Date(goal.targetDate), 'yyyy-MM-dd') : '',
      priority: goal.priority,
      currentAmount: goal.currentAmount,
      notes: goal.notes || '',
    })
    setIsModalOpen(true)
  }

  function openNewModal() {
    setEditingGoal(null)
    setFormData({
      type: 'EMERGENCY_FUND',
      name: '',
      targetAmount: 0,
      targetDate: '',
      priority: 5,
      currentAmount: 0,
      notes: '',
    })
    setIsModalOpen(true)
  }

  const goalTypes = [
    'EMERGENCY_FUND',
    'DEBT_FREEDOM',
    'HOME_DOWN_PAYMENT',
    'RETIREMENT',
    'TRAVEL',
    'EDUCATION',
    'OTHER',
  ]

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Goals</h1>
          <p className="text-gray-600">Set and track your financial goals</p>
        </div>
        <Button onClick={openNewModal}>Create Goal</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal) => {
          const progress = goal.targetAmount > 0 
            ? (goal.currentAmount / goal.targetAmount) * 100 
            : 0
          const remaining = goal.targetAmount - goal.currentAmount

          return (
            <Card key={goal.id}>
              <div className="mb-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{goal.name}</h3>
                  <span className="text-xs text-gray-500">Priority: {goal.priority}</span>
                </div>
                <p className="text-sm text-gray-500 mb-2">
                  {goal.type.replace('_', ' ')}
                </p>
                {goal.targetDate && (
                  <p className="text-xs text-gray-400">
                    Target: {formatDate(goal.targetDate)}
                  </p>
                )}
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Progress</span>
                  <span className="font-semibold">
                    {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {progress.toFixed(1)}% complete
                </div>
              </div>

              {remaining > 0 && (
                <div className="text-sm text-gray-600 mb-4">
                  Remaining: {formatCurrency(remaining)}
                </div>
              )}

              {goal.notes && (
                <p className="text-sm text-gray-600 mb-4">{goal.notes}</p>
              )}

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => openEditModal(goal)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(goal.id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      {goals.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">No goals yet. Create your first goal to get started.</p>
          <Button onClick={openNewModal}>Create Goal</Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingGoal(null)
        }}
        title={editingGoal ? 'Edit Goal' : 'Create Goal'}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false)
                setEditingGoal(null)
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingGoal ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Goal Name *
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
              Goal Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              {goalTypes.map((type) => (
                <option key={type} value={type}>
                  {type.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Amount *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.targetAmount}
                onChange={(e) => setFormData({ ...formData, targetAmount: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Amount
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.currentAmount}
                onChange={(e) => setFormData({ ...formData, currentAmount: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Date (optional)
              </label>
              <input
                type="date"
                value={formData.targetDate}
                onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority (1-10)
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 5 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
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
