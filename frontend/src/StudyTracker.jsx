
import { useEffect, useMemo, useState } from 'react'
import {
  Plus, Pencil, Trash2, X, BookOpen, Clock,
  CalendarDays, TrendingUp, Activity, LoaderCircle
} from 'lucide-react'
import api from './api'

const getLocalDate = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const initialForm = { studyDate: getLocalDate(), hours: '', activity: '' }

function StudyTracker() {
  const [sessions, setSessions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [pageError, setPageError] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let active = true

    api.get('/study')
      .then(({ data }) => {
        if (active) setSessions(data)
      })
      .catch(() => {
        if (active) setPageError('Unable to load study sessions. Please try again.')
      })
      .finally(() => {
        if (active) setFetching(false)
      })

    return () => {
      active = false
    }
  }, [])

  const totalHours = sessions.reduce((sum, s) => sum + Number(s.hours || 0), 0)
  const studyDays = new Set(sessions.map(s => s.studyDate)).size
  const averageHours = sessions.length ? totalHours / sessions.length : 0

  const sortedSessions = useMemo(
    () => [...sessions].sort((a, b) => b.studyDate.localeCompare(a.studyDate)),
    [sessions]
  )

  const weeklyActivity = useMemo(() => {
    const days = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)

      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

      const hours = sessions
        .filter(s => s.studyDate === key)
        .reduce((sum, s) => sum + Number(s.hours || 0), 0)

      days.push({
        date: key,
        label: date.toLocaleDateString('en-IN', { weekday: 'short' }),
        hours
      })
    }

    return days
  }, [sessions])

  const weeklyTotal = weeklyActivity.reduce((sum, day) => sum + day.hours, 0)
  const maxWeeklyHours = Math.max(...weeklyActivity.map(day => day.hours), 1)

  const openAddModal = () => {
    setEditingId(null)
    setForm({ ...initialForm, studyDate: getLocalDate() })
    setError('')
    setPageError('')
    setShowModal(true)
  }

  const openEditModal = (session) => {
    setEditingId(session.id)
    setForm({
      studyDate: session.studyDate,
      hours: session.hours,
      activity: session.activity
    })
    setError('')
    setPageError('')
    setShowModal(true)
  }

  const closeModal = () => {
    if (loading) return

    setShowModal(false)
    setEditingId(null)
    setForm({ ...initialForm, studyDate: getLocalDate() })
    setError('')
  }

  const handleChange = (e) => {
    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.studyDate || !form.hours || !form.activity.trim()) {
      return setError('Please fill in all fields.')
    }

    const hours = Number(form.hours)

    if (!Number.isFinite(hours) || hours < 0.1) {
      return setError('Study hours must be at least 0.1.')
    }

    const payload = {
      studyDate: form.studyDate,
      hours,
      activity: form.activity.trim()
    }

    setLoading(true)

    try {
      if (editingId !== null) {
        const { data } = await api.put(`/study/${editingId}`, payload)

        setSessions(previous =>
          previous.map(s => s.id === editingId ? data : s)
        )
      } else {
        const { data } = await api.post('/study', payload)

        setSessions(previous => [...previous, data])
      }

      setShowModal(false)
      setEditingId(null)
      setForm({ ...initialForm, studyDate: getLocalDate() })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save the study session. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this study session?')) return

    setPageError('')
    setDeletingId(id)

    try {
      await api.delete(`/study/${id}`)
      setSessions(previous => previous.filter(s => s.id !== id))
    } catch {
      setPageError('Unable to delete the study session. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  const formatDate = (date) => date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : '-'

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Study Tracker</h2>
          <p style={styles.subtitle}>
            Record and monitor your daily preparation.
          </p>
        </div>

        <button style={styles.primaryButton} onClick={openAddModal}>
          <Plus size={17} />
          Add Study Session
        </button>
      </div>

      {pageError && (
        <div style={styles.errorBanner}>
          {pageError}
          <button
            onClick={() => setPageError('')}
            style={styles.dismiss}
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div style={styles.statsGrid}>
        {[
          {
            label: 'Total Sessions',
            value: sessions.length,
            icon: <BookOpen size={20} />
          },
          {
            label: 'Total Study Hours',
            value: totalHours.toFixed(1),
            icon: <Clock size={20} />
          },
          {
            label: 'Study Days',
            value: studyDays,
            icon: <CalendarDays size={20} />
          },
          {
            label: 'Average Hours / Session',
            value: averageHours.toFixed(1),
            icon: <TrendingUp size={20} />
          }
        ].map(item => (
          <div style={styles.statCard} key={item.label}>
            <div style={styles.statIcon}>{item.icon}</div>
            <p style={styles.statLabel}>{item.label}</p>
            <h2 style={styles.statNumber}>{item.value}</h2>
          </div>
        ))}
      </div>

      <div style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h3 style={styles.sectionTitle}>Last 7 Days</h3>
            <p style={styles.subtitle}>Your daily study activity</p>
          </div>

          <div style={styles.weeklyTotal}>
            <Activity size={17} />
            {weeklyTotal.toFixed(1)} hrs this week
          </div>
        </div>

        <div style={styles.chart}>
          {weeklyActivity.map(day => (
            <div key={day.date} style={styles.chartColumn}>
              <span style={styles.barValue}>
                {day.hours > 0 ? `${day.hours.toFixed(1)}h` : ''}
              </span>

              <div style={styles.barTrack}>
                <div
                  style={{
                    ...styles.bar,
                    height: `${day.hours > 0
                      ? Math.max((day.hours / maxWeeklyHours) * 100, 8)
                      : 0}%`
                  }}
                  title={`${day.date}: ${day.hours.toFixed(1)} hours`}
                />
              </div>

              <span style={styles.dayLabel}>{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h3 style={styles.sectionTitle}>Study History</h3>
            <p style={styles.subtitle}>Your recorded study sessions</p>
          </div>

          <span style={styles.recordCount}>
            {sessions.length} Records
          </span>
        </div>

        {fetching ? (
          <div style={styles.empty}>
            <LoaderCircle size={26} />
            Loading study sessions...
          </div>
        ) : sessions.length === 0 ? (
          <div style={styles.empty}>
            <BookOpen size={30} />
            <h3>No study sessions yet</h3>
            <p>Add your first study session to get started.</p>

            <button
              style={styles.secondaryButton}
              onClick={openAddModal}
            >
              <Plus size={15} />
              Add First Session
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {['Date', 'Activity', 'Study Hours', 'Actions'].map(x => (
                    <th style={styles.th} key={x}>{x}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {sortedSessions.map(session => (
                  <tr key={session.id}>
                    <td style={styles.td}>
                      <div style={styles.dateCell}>
                        <CalendarDays size={15} />
                        {formatDate(session.studyDate)}
                      </div>
                    </td>

                    <td style={styles.td}>
                      <strong>{session.activity}</strong>
                    </td>

                    <td style={styles.td}>
                      <span style={styles.hoursBadge}>
                        <Clock size={13} />
                        {Number(session.hours).toFixed(1)} hrs
                      </span>
                    </td>

                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button
                          style={styles.iconButton}
                          onClick={() => openEditModal(session)}
                          title="Edit session"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          style={styles.iconButton}
                          onClick={() => handleDelete(session.id)}
                          title="Delete session"
                          disabled={deletingId !== null}
                        >
                          {deletingId === session.id
                            ? <LoaderCircle size={15} />
                            : <Trash2 size={15} />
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

      {showModal && (
        <div
          style={styles.overlay}
          onMouseDown={e =>
            e.target === e.currentTarget && closeModal()
          }
        >
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={styles.modalTitle}>
                  {editingId !== null
                    ? 'Edit Study Session'
                    : 'Add Study Session'}
                </h3>

                <p style={styles.subtitle}>
                  Enter your preparation details below.
                </p>
              </div>

              <button
                style={styles.closeButton}
                onClick={closeModal}
                disabled={loading}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label style={styles.label}>Study Date</label>
              <input
                style={styles.input}
                type="date"
                name="studyDate"
                value={form.studyDate}
                onChange={handleChange}
                required
              />

              <label style={styles.label}>Study Hours</label>
              <input
                style={styles.input}
                type="number"
                name="hours"
                value={form.hours}
                onChange={handleChange}
                placeholder="Example: 2.5"
                min="0.1"
                step="0.1"
                required
              />

              <label style={styles.label}>Study Activity</label>
              <textarea
                style={styles.textarea}
                name="activity"
                value={form.activity}
                onChange={handleChange}
                placeholder="Example: Practised Java and solved 3 DSA problems"
                rows="3"
                required
              />

              {error && (
                <p style={styles.formError}>{error}</p>
              )}

              <div style={styles.modalActions}>
                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={closeModal}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={styles.primaryButton}
                  disabled={loading}
                >
                  {loading
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Update Session'
                      : 'Save Session'}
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
    gap: 16,
    flexWrap: 'wrap',
    marginBottom: 24
  },

  title: {
    color: '#263348',
    fontSize: 24,
    fontWeight: 700,
    margin: '0 0 6px'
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
    background: '#93AEBF',
    color: '#263348',
    border: 'none',
    borderRadius: 8,
    padding: '11px 16px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer'
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit,minmax(175px,1fr))',
    gap: 15,
    marginBottom: 20
  },

  statCard: {
    background: '#FFFFFF',
    border: '1px solid rgba(147,174,191,0.35)',
    borderRadius: 12,
    padding: 19
  },

  statIcon: {
    width: 41,
    height: 41,
    display: 'grid',
    placeItems: 'center',
    borderRadius: 10,
    background: 'rgba(147,174,191,0.22)',
    color: '#526D80',
    marginBottom: 13
  },

  statLabel: {
    color: '#7B8794',
    fontSize: 12,
    margin: '0 0 7px'
  },

  statNumber: {
    color: '#263348',
    fontSize: 27,
    margin: 0
  },

  panel: {
    background: '#FFFFFF',
    border: '1px solid rgba(147,174,191,0.35)',
    borderRadius: 12,
    padding: 21,
    marginBottom: 20,
    minWidth: 0
  },

  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 20
  },

  sectionTitle: {
    color: '#263348',
    fontSize: 17,
    fontWeight: 700,
    margin: '0 0 5px'
  },

  weeklyTotal: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    color: '#526D80',
    background: 'rgba(147,174,191,0.22)',
    padding: '9px 12px',
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 700
  },

  chart: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7,minmax(0,1fr))',
    gap: 12,
    height: 145,
    alignItems: 'end'
  },

  chartColumn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    height: '100%',
    minWidth: 0
  },

  barValue: {
    color: '#7B8794',
    fontSize: 11,
    height: 18,
    marginBottom: 5
  },

  barTrack: {
    width: '100%',
    maxWidth: 34,
    flex: 1,
    display: 'flex',
    alignItems: 'end',
    background: 'rgba(242,206,174,0.45)',
    borderRadius: 6,
    overflow: 'hidden'
  },

  bar: {
    width: '100%',
    background: '#D48D91',
    borderRadius: '6px 6px 0 0',
    transition: 'height 0.3s ease'
  },

  dayLabel: {
    color: '#7B8794',
    fontSize: 12,
    marginTop: 9
  },

  recordCount: {
    background: 'rgba(242,206,174,0.55)',
    color: '#765344',
    padding: '6px 11px',
    borderRadius: 20,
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
    color: '#765344',
    background: 'rgba(242,206,174,0.45)',
    fontSize: 12,
    padding: 13,
    whiteSpace: 'nowrap'
  },

  td: {
    color: '#263348',
    fontSize: 13,
    padding: 15,
    borderBottom: '1px solid rgba(147,174,191,0.25)'
  },

  dateCell: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    whiteSpace: 'nowrap'
  },

  hoursBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    background: 'rgba(212,141,145,0.18)',
    color: '#985E64',
    padding: '6px 10px',
    borderRadius: 20,
    fontWeight: 700,
    fontSize: 12,
    whiteSpace: 'nowrap'
  },

  actions: {
    display: 'flex',
    gap: 8
  },

  iconButton: {
    display: 'grid',
    placeItems: 'center',
    width: 32,
    height: 32,
    border: 'none',
    borderRadius: 7,
    background: 'rgba(212,141,145,0.18)',
    color: '#985E64',
    cursor: 'pointer'
  },

  empty: {
    textAlign: 'center',
    padding: 40,
    color: '#526D80'
  },

  secondaryButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 7,
    background: 'rgba(242,206,174,0.55)',
    color: '#765344',
    border: 'none',
    borderRadius: 8,
    padding: '10px 14px',
    fontWeight: 700,
    marginTop: 10,
    cursor: 'pointer'
  },

  errorBanner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    color: '#765344',
    background: 'rgba(212,141,145,0.18)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 18,
    fontSize: 13
  },

  dismiss: {
    display: 'flex',
    background: 'transparent',
    color: '#985E64',
    border: 'none',
    cursor: 'pointer'
  },

  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(38,51,72,0.55)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    zIndex: 1000
  },

  modal: {
    background: '#FFFFFF',
    width: '100%',
    maxWidth: 480,
    borderRadius: 14,
    padding: 25,
    maxHeight: '90vh',
    overflowY: 'auto'
  },

  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 20
  },

  modalTitle: {
    color: '#263348',
    fontSize: 19,
    margin: '0 0 5px'
  },

  closeButton: {
    display: 'flex',
    background: 'rgba(147,174,191,0.22)',
    border: 'none',
    color: '#526D80',
    borderRadius: 7,
    padding: 7,
    cursor: 'pointer'
  },

  label: {
    display: 'block',
    color: '#263348',
    fontSize: 13,
    fontWeight: 700,
    margin: '16px 0 7px'
  },

  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: 11,
    border: '1px solid rgba(147,174,191,0.55)',
    borderRadius: 8,
    fontSize: 14,
    color: '#263348',
    background: '#FFFFFF'
  },

  textarea: {
    width: '100%',
    boxSizing: 'border-box',
    padding: 11,
    border: '1px solid rgba(147,174,191,0.55)',
    borderRadius: 8,
    fontSize: 14,
    color: '#263348',
    resize: 'vertical',
    fontFamily: 'inherit',
    lineHeight: 1.5
  },

  formError: {
    color: '#985E64',
    background: 'rgba(212,141,145,0.18)',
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
    background: 'rgba(242,206,174,0.55)',
    color: '#765344',
    border: 'none',
    borderRadius: 8,
    padding: '11px 16px',
    fontWeight: 700,
    cursor: 'pointer'
  }
}

export default StudyTracker
