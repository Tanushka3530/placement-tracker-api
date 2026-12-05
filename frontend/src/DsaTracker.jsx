
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Code2,
  CheckCircle2,
  Circle,
  RefreshCw
} from 'lucide-react'
import api from './api'

const initialForm = {
  problemName: '',
  topic: '',
  difficulty: 'Easy',
  solved: false
}

const validDifficulties = ['Easy', 'Medium', 'Hard']

function getErrorMessage(err, fallback) {
  const data = err.response?.data

  if (typeof data?.message === 'string') return data.message
  if (typeof data?.error === 'string') return data.error

  if (data?.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).join(', ')
  }

  if (err.response?.status === 401) {
    return 'Your session has expired. Please log in again.'
  }

  if (err.response?.status === 403) {
    return 'You are not authorized to perform this action.'
  }

  if (!err.response) {
    return 'Unable to connect to the server. Please check your connection.'
  }

  return fallback
}

function DsaTracker() {
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [formError, setFormError] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)

  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  // Used by Retry buttons.
  const fetchProblems = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/dsa')

      if (!Array.isArray(data)) {
        throw new Error('Invalid response received from server.')
      }

      setProblems(data)
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Unable to load DSA problems. Please try again.'
        )
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial API loading.
  // State updates happen after the asynchronous request completes.
  useEffect(() => {
    let active = true

    const loadProblems = async () => {
      try {
        const { data } = await api.get('/dsa')

        if (!Array.isArray(data)) {
          throw new Error('Invalid response received from server.')
        }

        if (active) {
          setProblems(data)
          setError('')
        }
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(
              err,
              'Unable to load DSA problems. Please try again.'
            )
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProblems()

    return () => {
      active = false
    }
  }, [])

  // Statistics

  const solvedCount = problems.filter(p => p.solved).length
  const remainingCount = problems.length - solvedCount

  const percentage = problems.length
    ? Math.round((solvedCount / problems.length) * 100)
    : 0

  // Modal actions

  const openAdd = () => {
    setEditingId(null)
    setFormData(initialForm)
    setFormError('')
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  const openEdit = (problem) => {
    setEditingId(problem.id)

    setFormData({
      problemName: problem.problemName,
      topic: problem.topic,
      difficulty: problem.difficulty,
      solved: problem.solved
    })

    setFormError('')
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  const closeModal = () => {
    if (saving) return

    setShowModal(false)
    setEditingId(null)
    setFormData(initialForm)
    setFormError('')
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }))

    setFormError('')
  }

  // Add / Edit problem

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (saving) return

    setFormError('')
    setError('')
    setSuccess('')

    const problemName = formData.problemName.trim()
    const topic = formData.topic.trim()
    const difficulty = formData.difficulty

    if (!problemName) {
      setFormError('Please enter the problem name.')
      return
    }

    if (!topic) {
      setFormError('Please enter the topic.')
      return
    }

    if (!validDifficulties.includes(difficulty)) {
      setFormError('Please select a valid difficulty.')
      return
    }

    const duplicate = problems.some(problem => {
      const sameName =
        problem.problemName.trim().toLowerCase() ===
        problemName.toLowerCase()

      const sameTopic =
        problem.topic.trim().toLowerCase() ===
        topic.toLowerCase()

      return sameName && sameTopic && problem.id !== editingId
    })

    if (duplicate) {
      setFormError(
        'This problem already exists under the selected topic.'
      )
      return
    }

    const payload = {
      problemName,
      topic,
      difficulty,
      solved: Boolean(formData.solved)
    }

    setSaving(true)

    try {
      if (editingId !== null) {
        const { data } = await api.put(
          `/dsa/${editingId}`,
          payload
        )

        setProblems(previous =>
          previous.map(problem =>
            problem.id === editingId ? data : problem
          )
        )

        setSuccess('DSA problem updated successfully.')
      } else {
        const { data } = await api.post('/dsa', payload)

        setProblems(previous => [...previous, data])

        setSuccess('DSA problem added successfully.')
      }

      // Close the modal after a successful request.
      // Do not use closeModal() here because saving is still true.
      setShowModal(false)
      setEditingId(null)
      setFormData(initialForm)
      setFormError('')

    } catch (err) {
      setFormError(
        getErrorMessage(
          err,
          'Unable to save the problem. Please try again.'
        )
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete problem

  const handleDelete = async (id) => {
    if (deletingId !== null || saving || updatingId !== null) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this DSA problem?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')
    setDeletingId(id)

    try {
      await api.delete(`/dsa/${id}`)

      setProblems(previous =>
        previous.filter(problem => problem.id !== id)
      )

      setSuccess('DSA problem deleted successfully.')

    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Unable to delete the problem. Please try again.'
        )
      )
    } finally {
      setDeletingId(null)
    }
  }

  // Update solved status

  const handleStatusChange = async (problem) => {
    if (
      updatingId !== null ||
      deletingId !== null ||
      saving
    ) return

    setError('')
    setSuccess('')
    setUpdatingId(problem.id)

    const payload = {
      problemName: problem.problemName,
      topic: problem.topic,
      difficulty: problem.difficulty,
      solved: !problem.solved
    }

    try {
      const { data } = await api.put(
        `/dsa/${problem.id}`,
        payload
      )

      setProblems(previous =>
        previous.map(p => p.id === problem.id ? data : p)
      )

      setSuccess(
        data.solved
          ? 'Problem marked as solved!'
          : 'Problem marked as unsolved.'
      )

    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Unable to update the problem status.'
        )
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const difficultyStyle = (difficulty) => ({
    background:
      difficulty === 'Hard'
        ? 'rgba(28,47,77,0.12)'
        : difficulty === 'Medium'
          ? 'rgba(212,141,145,0.25)'
          : 'rgba(242,206,174,0.55)',
    color: '#1C2F4D'
  })

  return (
    <div style={styles.page}>

      {/* HEADER */}

      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>DSA Tracker</h2>
          <p style={styles.subtitle}>
            Track your coding practice and problem-solving progress.
          </p>
        </div>

        <button
          style={styles.primaryButton}
          onClick={openAdd}
          disabled={loading}
        >
          <Plus size={17} />
          Add Problem
        </button>
      </div>

      {/* MESSAGES */}

      {error && (
        <div style={styles.error} role="alert">
          <span>{error}</span>

          <button
            type="button"
            onClick={fetchProblems}
            disabled={loading}
            style={styles.retryButton}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {success && (
        <div style={styles.success} role="status">
          <CheckCircle2 size={16} />
          {success}
        </div>
      )}

      {/* STATISTICS */}

      <div style={styles.statsGrid}>

        <div style={styles.statCard}>
          <Code2 size={22} color="#1C2F4D" />
          <p style={styles.statLabel}>Total Problems</p>
          <h2 style={styles.statNumber}>{problems.length}</h2>
        </div>

        <div style={styles.statCard}>
          <CheckCircle2 size={22} color="#D48D91" />
          <p style={styles.statLabel}>Solved Problems</p>
          <h2 style={styles.statNumber}>{solvedCount}</h2>
        </div>

        <div style={styles.statCard}>
          <Circle size={22} color="#1C2F4D" />
          <p style={styles.statLabel}>Unsolved Problems</p>
          <h2 style={styles.statNumber}>{remainingCount}</h2>
        </div>

      </div>

      {/* PROGRESS */}

      <div style={styles.progressCard}>
        <div style={styles.progressHeader}>
          <div>
            <h3 style={styles.sectionTitle}>
              Problem-Solving Progress
            </h3>

            <p style={styles.subtitle}>
              Your overall DSA completion
            </p>
          </div>

          <strong style={styles.progressNumber}>
            {percentage}%
          </strong>
        </div>

        <div style={styles.progressTrack}>
          <div
            style={{
              ...styles.progressFill,
              width: `${percentage}%`
            }}
          />
        </div>

        <p style={styles.progressCaption}>
          {solvedCount} of {problems.length} problems solved
        </p>
      </div>

      {/* PROBLEM TABLE */}

      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.sectionTitle}>Your Problems</h3>

          <span style={styles.countBadge}>
            {problems.length} Problems
          </span>
        </div>

        {loading ? (
          <p style={styles.subtitle}>
            Loading DSA problems...
          </p>
        ) : error && problems.length === 0 ? (
          <div style={styles.empty}>
            <Code2 size={36} />
            <h3>Unable to load DSA problems</h3>
            <p>Please check your connection and try again.</p>

            <button
              style={styles.primaryButton}
              onClick={fetchProblems}
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        ) : problems.length === 0 ? (
          <div style={styles.empty}>
            <Code2 size={36} />
            <h3>No DSA problems added yet</h3>
            <p>
              Click Add Problem to start tracking your practice.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {[
                    'Problem Name',
                    'Topic',
                    'Difficulty',
                    'Status',
                    'Actions'
                  ].map(item => (
                    <th style={styles.th} key={item}>
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {problems.map(problem => (
                  <tr key={problem.id}>

                    <td style={styles.td}>
                      <strong>{problem.problemName}</strong>
                    </td>

                    <td style={styles.td}>
                      {problem.topic}
                    </td>

                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          ...difficultyStyle(problem.difficulty)
                        }}
                      >
                        {problem.difficulty}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <button
                        style={{
                          ...styles.statusButton,
                          background: problem.solved
                            ? 'rgba(212,141,145,0.25)'
                            : 'rgba(242,206,174,0.55)',
                          color: '#1C2F4D',
                          opacity: updatingId === problem.id ? 0.6 : 1
                        }}
                        onClick={() => handleStatusChange(problem)}
                        disabled={
                          updatingId !== null ||
                          deletingId !== null
                        }
                      >
                        {updatingId === problem.id
                          ? 'Updating...'
                          : problem.solved
                            ? 'Solved ✓'
                            : 'Unsolved'
                        }
                      </button>
                    </td>

                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button
                          style={styles.iconButton}
                          onClick={() => openEdit(problem)}
                          title="Edit problem"
                          aria-label={`Edit ${problem.problemName}`}
                          disabled={
                            updatingId !== null ||
                            deletingId !== null
                          }
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          style={styles.iconButton}
                          onClick={() => handleDelete(problem.id)}
                          title="Delete problem"
                          aria-label={`Delete ${problem.problemName}`}
                          disabled={
                            updatingId !== null ||
                            deletingId !== null
                          }
                        >
                          {deletingId === problem.id
                            ? <RefreshCw size={16} />
                            : <Trash2 size={16} />
                          }
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}

      {showModal && (
        <div
          style={styles.overlay}
          onMouseDown={e => {
            if (e.target === e.currentTarget) closeModal()
          }}
        >
          <div style={styles.modal}>

            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                {editingId !== null
                  ? 'Edit DSA Problem'
                  : 'Add DSA Problem'
                }
              </h3>

              <button
                style={styles.closeButton}
                onClick={closeModal}
                disabled={saving}
                type="button"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label style={styles.label}>
                Problem Name
              </label>

              <input
                style={styles.input}
                name="problemName"
                value={formData.problemName}
                onChange={handleChange}
                placeholder="Example: Two Sum"
                maxLength={150}
                required
                autoFocus
              />

              <label style={styles.label}>
                Topic
              </label>

              <input
                style={styles.input}
                name="topic"
                value={formData.topic}
                onChange={handleChange}
                placeholder="Example: Arrays"
                maxLength={100}
                required
              />

              <label style={styles.label}>
                Difficulty
              </label>

              <select
                style={styles.input}
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                required
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <label style={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="solved"
                  checked={formData.solved}
                  onChange={handleChange}
                />
                Mark as solved
              </label>

              {formError && (
                <p style={styles.formError} role="alert">
                  {formError}
                </p>
              )}

              <div style={styles.modalActions}>
                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={{
                    ...styles.primaryButton,
                    opacity: saving ? 0.7 : 1
                  }}
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Update Problem'
                      : 'Add Problem'
                  }
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

const styles = {
  page: {
    width: '100%',
    minWidth: 0
  },

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 15,
    flexWrap: 'wrap',
    marginBottom: 24
  },

  title: {
    color: '#1C2F4D',
    fontSize: 24,
    margin: '0 0 6px',
    fontWeight: 700
  },

  subtitle: {
    color: '#7B8794',
    fontSize: 13,
    margin: 0
  },

  primaryButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    background: '#1C2F4D',
    color: '#F2CEAE',
    border: 'none',
    borderRadius: 8,
    padding: '11px 16px',
    fontWeight: 700,
    cursor: 'pointer'
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))',
    gap: 15,
    marginBottom: 20
  },

  statCard: {
    background: '#FFFFFF',
    border: '1px solid rgba(212,141,145,0.35)',
    borderRadius: 12,
    padding: 19
  },

  statLabel: {
    color: '#7B8794',
    fontSize: 13,
    margin: '12px 0 6px'
  },

  statNumber: {
    color: '#1C2F4D',
    fontSize: 27,
    margin: 0
  },

  progressCard: {
    background: '#FFFFFF',
    border: '1px solid rgba(212,141,145,0.35)',
    borderRadius: 12,
    padding: 21,
    marginBottom: 22
  },

  progressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17
  },

  sectionTitle: {
    color: '#1C2F4D',
    fontSize: 17,
    fontWeight: 700,
    margin: 0
  },

  progressNumber: {
    color: '#D48D91',
    fontSize: 23
  },

  progressTrack: {
    height: 9,
    background: 'rgba(242,206,174,0.65)',
    borderRadius: 20,
    overflow: 'hidden'
  },

  progressFill: {
    height: '100%',
    background: '#D48D91',
    borderRadius: 20,
    transition: 'width 0.3s ease'
  },

  progressCaption: {
    color: '#7B8794',
    fontSize: 12,
    margin: '10px 0 0'
  },

  tableCard: {
    background: '#FFFFFF',
    border: '1px solid rgba(212,141,145,0.35)',
    borderRadius: 12,
    padding: 20
  },

  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 17
  },

  countBadge: {
    color: '#1C2F4D',
    background: 'rgba(242,206,174,0.65)',
    borderRadius: 20,
    padding: '6px 10px',
    fontSize: 12,
    fontWeight: 700
  },

  table: {
    width: '100%',
    minWidth: 650,
    borderCollapse: 'collapse',
    textAlign: 'left'
  },

  th: {
    color: '#1C2F4D',
    background: 'rgba(242,206,174,0.55)',
    padding: 13,
    fontSize: 12,
    whiteSpace: 'nowrap'
  },

  td: {
    color: '#1C2F4D',
    padding: 14,
    fontSize: 13,
    borderBottom: '1px solid rgba(212,141,145,0.22)'
  },

  badge: {
    display: 'inline-block',
    padding: '5px 10px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 700
  },

  statusButton: {
    border: 'none',
    borderRadius: 20,
    padding: '6px 12px',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer'
  },

  actions: {
    display: 'flex',
    gap: 8
  },

  iconButton: {
    width: 32,
    height: 32,
    display: 'grid',
    placeItems: 'center',
    border: 'none',
    borderRadius: 7,
    background: 'rgba(212,141,145,0.2)',
    color: '#1C2F4D',
    cursor: 'pointer'
  },

  empty: {
    textAlign: 'center',
    padding: 38,
    color: '#1C2F4D'
  },

  error: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    color: '#1C2F4D',
    background: 'rgba(242,206,174,0.55)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 13
  },

  success: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    color: '#315C49',
    background: '#E8F1EC',
    border: '1px solid #C9DED1',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 13
  },

  retryButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    border: 'none',
    background: 'transparent',
    color: '#1C2F4D',
    fontWeight: 700,
    cursor: 'pointer'
  },

  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(28,47,77,0.58)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    zIndex: 1000
  },

  modal: {
    background: '#FFFFFF',
    width: '100%',
    maxWidth: 450,
    maxHeight: '90vh',
    overflowY: 'auto',
    padding: 25,
    borderRadius: 14
  },

  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },

  modalTitle: {
    color: '#1C2F4D',
    fontSize: 19,
    margin: 0
  },

  closeButton: {
    border: 'none',
    background: 'rgba(212,141,145,0.2)',
    color: '#1C2F4D',
    borderRadius: 7,
    padding: 7,
    cursor: 'pointer'
  },

  label: {
    display: 'block',
    color: '#1C2F4D',
    fontSize: 13,
    fontWeight: 600,
    margin: '15px 0 7px'
  },

  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: 11,
    border: '1px solid rgba(212,141,145,0.55)',
    borderRadius: 8,
    color: '#1C2F4D',
    fontSize: 14
  },

  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    color: '#1C2F4D',
    fontSize: 13,
    marginTop: 18
  },

  formError: {
    color: '#1C2F4D',
    background: 'rgba(242,206,174,0.55)',
    padding: 10,
    borderRadius: 7,
    fontSize: 13
  },

  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 22
  },

  cancelButton: {
    background: 'rgba(212,141,145,0.2)',
    color: '#1C2F4D',
    border: 'none',
    borderRadius: 8,
    padding: '11px 16px',
    fontWeight: 600,
    cursor: 'pointer'
  }
}

export default DsaTracker
