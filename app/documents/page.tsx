'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatDate } from '@/utils/format'

interface Document {
  id: string
  name: string
  fileName: string
  fileSize: number
  mimeType: string
  uploadedAt: string
  notes?: string
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    file: null as File | null,
    name: '',
    notes: '',
  })

  useEffect(() => {
    fetchDocuments()
  }, [])

  async function fetchDocuments() {
    try {
      const response = await fetch('/api/documents')
      const data = await response.json()
      setDocuments(data)
    } catch (error) {
      console.error('Error fetching documents:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.file) return

    setUploading(true)
    try {
      const uploadFormData = new FormData()
      uploadFormData.append('file', formData.file)
      uploadFormData.append('name', formData.name || formData.file.name)
      if (formData.notes) {
        uploadFormData.append('notes', formData.notes)
      }

      const response = await fetch('/api/documents', {
        method: 'POST',
        body: uploadFormData,
      })

      if (response.ok) {
        await fetchDocuments()
        setIsModalOpen(false)
        setFormData({ file: null, name: '', notes: '' })
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to upload document')
      }
    } catch (error) {
      console.error('Error uploading document:', error)
      alert('Failed to upload document')
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this document?')) return

    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchDocuments()
      }
    } catch (error) {
      console.error('Error deleting document:', error)
    }
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  function handleDownload(id: string, name: string) {
    window.open(`/api/documents/${id}`, '_blank')
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Documents</h1>
          <p className="text-gray-600">Upload and manage your financial documents</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>Upload Document</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{doc.name}</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p>Size: {formatFileSize(doc.fileSize)}</p>
                <p>Type: {doc.mimeType}</p>
                <p>Uploaded: {formatDate(doc.uploadedAt)}</p>
                {doc.notes && (
                  <p className="mt-2 text-gray-500">{doc.notes}</p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleDownload(doc.id, doc.name)}
              >
                Download
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => handleDelete(doc.id)}
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {documents.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">No documents yet. Upload your first document to get started.</p>
          <Button onClick={() => setIsModalOpen(true)}>Upload Document</Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setFormData({ file: null, name: '', notes: '' })
        }}
        title="Upload Document"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false)
                setFormData({ file: null, name: '', notes: '' })
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={!formData.file || uploading}>
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              File *
            </label>
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  setFormData({
                    ...formData,
                    file,
                    name: formData.name || file.name,
                  })
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="mt-1 text-xs text-gray-500">Max file size: 10MB</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name (optional)
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Document name"
            />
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
              placeholder="Add notes about this document"
            />
          </div>
        </form>
      </Modal>
    </div>
  )
}
