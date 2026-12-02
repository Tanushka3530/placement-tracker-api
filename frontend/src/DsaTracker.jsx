
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, Code2, CheckCircle2, Circle } from 'lucide-react'
import api from './api'

const initialForm = {
  problemName: '',
  topic: '',
  difficulty: 'Easy',
  solved: false
}

function DsaTracker() {
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true

    api.get('/dsa')
      .then(({ data }) => {
        if (active) setProblems(data)
      })
      .catch(() => {
        if (active) setError('Unable to load DSA problems. Please check the backend.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const solvedCount = problems.filter(p => p.solved).length
  const remainingCount = problems.length - solvedCount
  const percentage = problems.length
    ? Math.round((solvedCount / problems.length) * 100)
    : 0

  const openAdd = () => {
    setEditingId(null)
    setFormData(initialForm)
    setFormError('')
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
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!formData.problemName.trim()) {
      return setFormError('Please enter the problem name.')
    }

    if (!formData.topic.trim()) {
      return setFormError('Please enter the topic.')
    }

    if (!formData.difficulty) {
      return setFormError('Please select the difficulty.')
    }

    const payload = {
      problemName: formData.problemName.trim(),
      topic: formData.topic.trim(),
      difficulty: formData.difficulty,
      solved: formData.solved
    }

    setSaving(true)

    try {
      if (editingId !== null) {
        const { data } = await api.put(`/dsa/${editingId}`, payload)

        setProblems(previous =>
          previous.map(p => p.id === editingId ? data : p)
        )
      } else {
        const { data } = await api.post('/dsa', payload)

        setProblems(previous => [...previous, data])
      }

      closeModal()
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
        'Unable to save the problem. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this DSA problem?')) {
      return
    }

    try {
      await api.delete(`/dsa/${id}`)
      setProblems(previous => previous.filter(p => p.id !== id))
    } catch {
      setError('Unable to delete the problem. Please try again.')
    }
  }

  const handleStatusChange = async (problem) => {
    const payload = {
      problemName: problem.problemName,
      topic: problem.topic,
      difficulty: problem.difficulty,
      solved: !problem.solved
    }

    try {
      const { data } = await api.put(`/dsa/${problem.id}`, payload)

      setProblems(previous =>
        previous.map(p => p.id === problem.id ? data : p)
      )
    } catch {
      setError('Unable to update the problem status.')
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

      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>DSA Tracker</h2>
          <p style={styles.subtitle}>
            Track your coding practice and problem-solving progress.
          </p>
        </div>

        <button style={styles.primaryButton} onClick={openAdd}>
          <Plus size={17} /> Add Problem
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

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

      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.sectionTitle}>Your Problems</h3>
          <span style={styles.countBadge}>
            {problems.length} Problems
          </span>
        </div>

        {loading ? (
          <p style={styles.subtitle}>Loading DSA problems...</p>
        ) : problems.length === 0 ? (
          <div style={styles.empty}>
            <Code2 size={36} />
            <h3>No DSA problems added yet</h3>
            <p>Click Add Problem to start tracking your practice.</p>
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
                          color: '#1C2F4D'
                        }}
                        onClick={() => handleStatusChange(problem)}
                      >
                        {problem.solved ? 'Solved ✓' : 'Unsolved'}
                      </button>
                    </td>

                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button
                          style={styles.iconButton}
                          onClick={() => openEdit(problem)}
                          title="Edit problem"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          style={styles.iconButton}
                          onClick={() => handleDelete(problem.id)}
                          title="Delete problem"
                        >
                          <Trash2 size={16} />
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

      {showModal && (
        <div
          style={styles.overlay}
          onMouseDown={e =>
            e.target === e.currentTarget && closeModal()
          }
        >
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                {editingId !== null
                  ? 'Edit DSA Problem'
                  : 'Add DSA Problem'}
              </h3>

              <button
                style={styles.closeButton}
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label style={styles.label}>Problem Name</label>
              <input
                style={styles.input}
                name="problemName"
                value={formData.problemName}
                onChange={handleChange}
                placeholder="Example: Two Sum"
              />

              <label style={styles.label}>Topic</label>
              <input
                style={styles.input}
                name="topic"
                value={formData.topic}
                onChange={handleChange}
                placeholder="Example: Arrays"
              />

              <label style={styles.label}>Difficulty</label>
              <select
                style={styles.input}
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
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
                <p style={styles.formError}>{formError}</p>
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
                  style={styles.primaryButton}
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Update Problem'
                      : 'Add Problem'}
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
    color: '#1C2F4D',
    background: 'rgba(242,206,174,0.55)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 13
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
