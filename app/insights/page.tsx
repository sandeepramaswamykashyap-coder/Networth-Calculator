'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { RecommendationSeverity } from '@/lib/recommendations/engine'

interface Recommendation {
  severity: RecommendationSeverity
  title: string
  rationale: string
  suggestedAction: string
  estimatedImpact?: string
  ruleId: string
}

export default function InsightsPage() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [snapshots, setSnapshots] = useState<any[]>([])
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSnapshots()
  }, [])

  useEffect(() => {
    if (selectedSnapshotId) {
      fetchRecommendations()
    }
  }, [selectedSnapshotId])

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

  async function fetchRecommendations() {
    if (!selectedSnapshotId) return

    try {
      const response = await fetch(`/api/recommendations?snapshotId=${selectedSnapshotId}`)
      const data = await response.json()
      setRecommendations(data)
    } catch (error) {
      console.error('Error fetching recommendations:', error)
    }
  }

  function getSeverityColor(severity: RecommendationSeverity) {
    switch (severity) {
      case RecommendationSeverity.CRITICAL:
        return 'bg-red-100 border-red-500 text-red-900'
      case RecommendationSeverity.WARN:
        return 'bg-yellow-100 border-yellow-500 text-yellow-900'
      case RecommendationSeverity.INFO:
        return 'bg-blue-100 border-blue-500 text-blue-900'
      default:
        return 'bg-gray-100 border-gray-500 text-gray-900'
    }
  }

  function getSeverityBadge(severity: RecommendationSeverity) {
    switch (severity) {
      case RecommendationSeverity.CRITICAL:
        return 'Critical'
      case RecommendationSeverity.WARN:
        return 'Warning'
      case RecommendationSeverity.INFO:
        return 'Info'
      default:
        return 'Info'
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (snapshots.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">No Snapshots Yet</h2>
        <p className="text-gray-600 mb-6">Create a snapshot to generate insights and recommendations.</p>
        <Button onClick={() => window.location.href = '/snapshots'}>Create Snapshot</Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Insights & Recommendations</h1>
        <p className="text-gray-600 mb-4">
          Get personalized recommendations based on your financial situation
        </p>
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Snapshot:</label>
          <select
            value={selectedSnapshotId}
            onChange={(e) => setSelectedSnapshotId(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {snapshots.map((snapshot) => (
              <option key={snapshot.id} value={snapshot.id}>
                {new Date(snapshot.date).toLocaleDateString()}
              </option>
            ))}
          </select>
          <Button size="sm" variant="secondary" onClick={fetchRecommendations}>
            Refresh
          </Button>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">
              No recommendations at this time. Your financial situation looks good!
            </p>
            <p className="text-sm text-gray-500">
              Continue tracking your net worth and goals to receive personalized insights.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {recommendations.map((rec, index) => (
            <Card key={index} className={`border-l-4 ${getSeverityColor(rec.severity)}`}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-semibold">{rec.title}</h3>
                <span className={`px-2 py-1 text-xs font-semibold rounded ${getSeverityColor(rec.severity)}`}>
                  {getSeverityBadge(rec.severity)}
                </span>
              </div>
              <p className="text-sm mb-3">{rec.rationale}</p>
              <div className="bg-white bg-opacity-50 rounded p-3 mb-3">
                <p className="text-sm font-medium mb-1">Suggested Action:</p>
                <p className="text-sm">{rec.suggestedAction}</p>
              </div>
              {rec.estimatedImpact && (
                <div className="bg-white bg-opacity-50 rounded p-3">
                  <p className="text-sm font-medium mb-1">Estimated Impact:</p>
                  <p className="text-sm">{rec.estimatedImpact}</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
