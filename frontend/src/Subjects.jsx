import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, BookOpen, CheckCircle2 } from 'lucide-react'
import api from './api'

const initialForm = {
  name: '',
  totalTopics: '',
  completedTopics: ''
}

function Subjects() {
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true

    api.get('/subjects')
      .then(({ data }) => {
        if (active) setSubjects(data)
      })
      .catch(() => {
        if (active) setError('Unable to load subjects. Please try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  const totalTopics = subjects.reduce((sum, s) => sum + Number(s.totalTopics || 0), 0)
  const completedTopics = subjects.reduce((sum, s) => sum + Number(s.completedTopics || 0), 0)
  const progress = totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0

  const openAdd = () => {
    setEditingId(null)
    setFormData(initialForm)
    setFormError('')
    setShowModal(true)
  }

  const openEdit = (subject) => {
    setEditingId(subject.id)
    setFormData({
      name: subject.name,
      totalTopics: subject.totalTopics,
      completedTopics: subject.completedTopics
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
    setFormData(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    const name = formData.name.trim()
    const total = Number(formData.totalTopics)
    const completed = Number(formData.completedTopics)

    if (!name) return setFormError('Please enter the subject name.')
    if (!Number.isInteger(total) || total < 1) {
      return setFormError('Total topics must be at least 1.')
    }
    if (!Number.isInteger(completed) || completed < 0 || completed > total) {
      return setFormError('Completed topics must be between 0 and total topics.')
    }

    const payload = { name, totalTopics: total, completedTopics: completed }

    setSaving(true)
    try {
      if (editingId !== null) {
        const { data } = await api.put(`/subjects/${editingId}`, payload)
        setSubjects(previous => previous.map(s => s.id === editingId ? data : s))
      } else {
        const { data } = await api.post('/subjects', payload)
        setSubjects(previous => [...previous, data])
      }
      closeModal()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Unable to save subject. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return

    try {
      await api.delete(`/subjects/${id}`)
      setSubjects(previous => previous.filter(s => s.id !== id))
    } catch {
      setError('Unable to delete subject. Please try again.')
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Subject Tracker</h2>
          <p style={styles.subtitle}>Organise your subjects and monitor topic completion.</p>
        </div>
        <button style={styles.primaryButton} onClick={openAdd}>
          <Plus size={17} /> Add Subject
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.statsGrid}>
        {[
          ['Total Subjects', subjects.length],
          ['Total Topics', totalTopics],
          ['Completed Topics', completedTopics],
          ['Overall Progress', `${progress}%`]
        ].map(([label, value], index) => (
          <div style={styles.statCard} key={label}>
            <div style={styles.statIcon}>
              {index === 2 ? <CheckCircle2 size={20} /> : <BookOpen size={20} />}
            </div>
            <p style={styles.statLabel}>{label}</p>
            <h2 style={styles.statValue}>{value}</h2>
          </div>
        ))}
      </div>

      <div style={styles.overallCard}>
        <div style={styles.overallHeader}>
          <div>
            <h3 style={styles.sectionTitle}>Overall Preparation Progress</h3>
            <p style={styles.subtitle}>Your completed topics across all subjects</p>
          </div>
          <strong style={styles.progressNumber}>{progress}%</strong>
        </div>
        <div style={styles.progressTrack}>
          <div style={{ ...styles.progressFill, width: `${progress}%` }} />
        </div>
        <p style={styles.progressCaption}>{completedTopics} of {totalTopics} topics completed</p>
      </div>

      <div style={styles.sectionHeader}>
        <h3 style={styles.sectionTitle}>Your Subjects</h3>
        <span style={styles.countBadge}>{subjects.length} Subjects</span>
      </div>

      {loading ? (
        <p style={styles.subtitle}>Loading subjects...</p>
      ) : subjects.length === 0 ? (
        <div style={styles.empty}>
          <BookOpen size={35} />
          <h3>No subjects added yet</h3>
          <p>Add your first subject to start tracking your preparation.</p>
        </div>
      ) : (
        <div style={styles.subjectGrid}>
          {subjects.map(subject => {
            const percent = subject.totalTopics
              ? Math.round((subject.completedTopics / subject.totalTopics) * 100)
              : 0

            return (
              <div style={styles.subjectCard} key={subject.id}>
                <div style={styles.subjectTop}>
                  <div style={styles.subjectIcon}><BookOpen size={21} /></div>
                  <div style={styles.actions}>
                    <button style={styles.iconButton} onClick={() => openEdit(subject)} title="Edit">
                      <Pencil size={16} />
                    </button>
                    <button style={styles.iconButton} onClick={() => handleDelete(subject.id)} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3 style={styles.subjectName}>{subject.name}</h3>
                <div style={styles.subjectDetails}>
                  <span>{subject.completedTopics} of {subject.totalTopics} topics</span>
                  <strong>{percent}%</strong>
                </div>
                <div style={styles.progressTrack}>
                  <div style={{ ...styles.progressFill, width: `${percent}%` }} />
                </div>
                {percent === 100 && <span style={styles.completedBadge}>Completed</span>}
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <div style={styles.overlay} onMouseDown={e => e.target === e.currentTarget && closeModal()}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editingId !== null ? 'Edit Subject' : 'Add Subject'}</h3>
              <button style={styles.closeButton} onClick={closeModal} disabled={saving}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <label style={styles.label}>Subject Name</label>
              <input style={styles.input} name="name" value={formData.name} onChange={handleChange} placeholder="Example: Java" />

              <label style={styles.label}>Total Topics</label>
              <input style={styles.input} type="number" min="1" name="totalTopics" value={formData.totalTopics} onChange={handleChange} placeholder="Example: 20" />

              <label style={styles.label}>Completed Topics</label>
              <input style={styles.input} type="number" min="0" name="completedTopics" value={formData.completedTopics} onChange={handleChange} placeholder="Example: 5" />

              {formError && <p style={styles.formError}>{formError}</p>}

              <div style={styles.modalActions}>
                <button type="button" style={styles.cancelButton} onClick={closeModal} disabled={saving}>Cancel</button>
                <button type="submit" style={styles.primaryButton} disabled={saving}>
                  {saving ? 'Saving...' : editingId !== null ? 'Update Subject' : 'Add Subject'}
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
    borderRadius: 9,
    padding: '11px 16px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer'
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: 15,
    marginBottom: 20
  },

  statCard: {
    background: '#FFFFFF',
    border: '1px solid rgba(147,174,191,0.45)',
    borderRadius: 13,
    padding: 19
  },

  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: 'rgba(242,206,174,0.55)',
    color: '#1C2F4D',
    display: 'grid',
    placeItems: 'center',
    marginBottom: 14
  },

  statLabel: {
    color: '#7B8794',
    fontSize: 13,
    margin: '0 0 7px'
  },

  statValue: {
    color: '#1C2F4D',
    fontSize: 27,
    margin: 0
  },

  overallCard: {
    background: '#FFFFFF',
    border: '1px solid rgba(147,174,191,0.45)',
    borderRadius: 13,
    padding: 21,
    marginBottom: 25
  },

  overallHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 17
  },

  sectionTitle: {
    color: '#1C2F4D',
    fontSize: 17,
    fontWeight: 700,
    margin: 0
  },

  progressNumber: {
    color: '#1C2F4D',
    fontSize: 23
  },

  progressTrack: {
    height: 9,
    width: '100%',
    background: 'rgba(242,206,174,0.65)',
    borderRadius: 20,
    overflow: 'hidden'
  },

  progressFill: {
    height: '100%',
    background: '#93AEBF',
    borderRadius: 20,
    transition: 'width 0.3s ease'
  },

  progressCaption: {
    color: '#7B8794',
    fontSize: 12,
    margin: '10px 0 0'
  },

  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },

  countBadge: {
    color: '#1C2F4D',
    background: 'rgba(242,206,174,0.65)',
    borderRadius: 20,
    padding: '6px 10px',
    fontSize: 12,
    fontWeight: 700
  },

  subjectGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
    gap: 16
  },

  subjectCard: {
    background: '#FFFFFF',
    border: '1px solid rgba(147,174,191,0.45)',
    borderRadius: 13,
    padding: 19,
    minWidth: 0
  },

  subjectTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17
  },

  subjectIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    background: 'rgba(147,174,191,0.25)',
    color: '#1C2F4D',
    display: 'grid',
    placeItems: 'center'
  },

  actions: {
    display: 'flex',
    gap: 7
  },

  iconButton: {
    width: 32,
    height: 32,
    border: 'none',
    borderRadius: 7,
    background: 'rgba(147,174,191,0.22)',
    color: '#1C2F4D',
    display: 'grid',
    placeItems: 'center',
    cursor: 'pointer'
  },

  subjectName: {
    color: '#1C2F4D',
    fontSize: 17,
    margin: '0 0 18px'
  },

  subjectDetails: {
    display: 'flex',
    justifyContent: 'space-between',
    color: '#7B8794',
    fontSize: 12,
    marginBottom: 9
  },

  completedBadge: {
    display: 'inline-block',
    marginTop: 12,
    background: 'rgba(242,206,174,0.65)',
    color: '#1C2F4D',
    padding: '5px 9px',
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700
  },

  empty: {
    textAlign: 'center',
    padding: 40,
    color: '#1C2F4D',
    background: '#FFFFFF',
    border: '1px solid rgba(147,174,191,0.35)',
    borderRadius: 13
  },

  error: {
    color: '#1C2F4D',
    background: 'rgba(242,206,174,0.55)',
    border: '1px solid rgba(147,174,191,0.35)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 13
  },

  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(28,47,77,0.55)',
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
    background: 'rgba(147,174,191,0.22)',
    color: '#1C2F4D',
    padding: 7,
    borderRadius: 7,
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
    border: '1px solid rgba(147,174,191,0.65)',
    borderRadius: 8,
    color: '#1C2F4D',
    fontSize: 14,
    outlineColor: '#93AEBF'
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
    background: 'rgba(147,174,191,0.22)',
    color: '#1C2F4D',
    border: 'none',
    borderRadius: 8,
    padding: '11px 16px',
    cursor: 'pointer',
    fontWeight: 600
  }
}


export default Subjects