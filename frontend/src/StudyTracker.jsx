
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Plus, Pencil, Trash2, X, BookOpen, Clock,
  CalendarDays, TrendingUp, Activity, LoaderCircle,
  RefreshCw, CheckCircle2
} from 'lucide-react'
import api from './api'

const getLocalDate = (date = new Date()) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const initialForm = {
  studyDate: getLocalDate(),
  hours: '',
  activity: ''
}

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

function StudyTracker() {
  const [sessions, setSessions] = useState([])

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)

  const [error, setError] = useState('')
  const [pageError, setPageError] = useState('')
  const [success, setSuccess] = useState('')

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  // Used by Retry buttons.
  const fetchSessions = useCallback(async () => {
    setFetching(true)
    setPageError('')

    try {
      const { data } = await api.get('/study')

      if (!Array.isArray(data)) {
        throw new Error('Invalid response received from server.')
      }

      setSessions(data)
    } catch (err) {
      setPageError(
        getErrorMessage(
          err,
          'Unable to load study sessions. Please try again.'
        )
      )
    } finally {
      setFetching(false)
    }
  }, [])

  // Initial API loading.
  // State updates happen after the asynchronous request completes.
  useEffect(() => {
    let active = true

    const loadSessions = async () => {
      try {
        const { data } = await api.get('/study')

        if (!Array.isArray(data)) {
          throw new Error('Invalid response received from server.')
        }

        if (active) {
          setSessions(data)
          setPageError('')
        }
      } catch (err) {
        if (active) {
          setPageError(
            getErrorMessage(
              err,
              'Unable to load study sessions. Please try again.'
            )
          )
        }
      } finally {
        if (active) {
          setFetching(false)
        }
      }
    }

    loadSessions()

    return () => {
      active = false
    }
  }, [])

  // Statistics

  const totalHours = sessions.reduce(
    (sum, session) => sum + Number(session.hours || 0),
    0
  )

  const studyDays = new Set(
    sessions.map(session => session.studyDate)
  ).size

  const averageHours = sessions.length
    ? totalHours / sessions.length
    : 0

  const sortedSessions = useMemo(
    () => [...sessions].sort(
      (a, b) => b.studyDate.localeCompare(a.studyDate)
    ),
    [sessions]
  )

  // Weekly activity

  const weeklyActivity = useMemo(() => {
    const days = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)

      const key = getLocalDate(date)

      const hours = sessions
        .filter(session => session.studyDate === key)
        .reduce(
          (sum, session) => sum + Number(session.hours || 0),
          0
        )

      days.push({
        date: key,
        label: date.toLocaleDateString('en-IN', {
          weekday: 'short'
        }),
        hours
      })
    }

    return days
  }, [sessions])

  const weeklyTotal = weeklyActivity.reduce(
    (sum, day) => sum + day.hours,
    0
  )

  const maxWeeklyHours = Math.max(
    ...weeklyActivity.map(day => day.hours),
    1
  )

  // Modal actions

  const openAddModal = () => {
    setEditingId(null)
    setForm({
      ...initialForm,
      studyDate: getLocalDate()
    })
    setError('')
    setPageError('')
    setSuccess('')
    setShowModal(true)
  }

  const openEditModal = (session) => {
    setEditingId(session.id)

    setForm({
      studyDate: session.studyDate,
      hours: String(session.hours),
      activity: session.activity
    })

    setError('')
    setPageError('')
    setSuccess('')
    setShowModal(true)
  }

  const closeModal = () => {
    if (loading) return

    setShowModal(false)
    setEditingId(null)
    setForm({
      ...initialForm,
      studyDate: getLocalDate()
    })
    setError('')
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setError('')
  }

  // Add / Edit session

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading) return

    setError('')
    setPageError('')
    setSuccess('')

    const studyDate = form.studyDate
    const activity = form.activity.trim()
    const hours = Number(form.hours)

    if (!studyDate || !form.hours || !activity) {
      setError('Please fill in all fields.')
      return
    }

    // Validate date format and actual calendar date.
    const dateParts = studyDate.split('-').map(Number)

    if (
      dateParts.length !== 3 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(studyDate)
    ) {
      setError('Please enter a valid study date.')
      return
    }

    const [year, month, day] = dateParts
    const dateCheck = new Date(year, month - 1, day)

    if (
      dateCheck.getFullYear() !== year ||
      dateCheck.getMonth() !== month - 1 ||
      dateCheck.getDate() !== day
    ) {
      setError('Please enter a valid calendar date.')
      return
    }

    if (!Number.isFinite(hours) || hours < 0.1) {
      setError('Study hours must be at least 0.1.')
      return
    }

    if (activity.length > 500) {
      setError('Activity description cannot exceed 500 characters.')
      return
    }

    const payload = {
      studyDate,
      hours,
      activity
    }

    setLoading(true)

    try {
      if (editingId !== null) {
        const { data } = await api.put(
          `/study/${editingId}`,
          payload
        )

        setSessions(previous =>
          previous.map(session =>
            session.id === editingId ? data : session
          )
        )

        setSuccess('Study session updated successfully.')
      } else {
        const { data } = await api.post('/study', payload)

        setSessions(previous => [...previous, data])

        setSuccess('Study session added successfully.')
      }

      // Close modal only after successful save.
      setShowModal(false)
      setEditingId(null)
      setForm({
        ...initialForm,
        studyDate: getLocalDate()
      })
      setError('')

    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Unable to save the study session. Please try again.'
        )
      )
    } finally {
      setLoading(false)
    }
  }

  // Delete session

  const handleDelete = async (id) => {
    if (deletingId !== null || loading) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this study session?'
    )

    if (!confirmed) return

    setPageError('')
    setSuccess('')
    setDeletingId(id)

    try {
      await api.delete(`/study/${id}`)

      setSessions(previous =>
        previous.filter(session => session.id !== id)
      )

      setSuccess('Study session deleted successfully.')

    } catch (err) {
      setPageError(
        getErrorMessage(
          err,
          'Unable to delete the study session. Please try again.'
        )
      )
    } finally {
      setDeletingId(null)
    }
  }

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }
    )
  }

  return (
    <div style={styles.page}>

      {/* HEADER */}

      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Study Tracker</h2>
          <p style={styles.subtitle}>
            Record and monitor your daily preparation.
          </p>
        </div>

        <button
          style={styles.primaryButton}
          onClick={openAddModal}
          disabled={fetching}
        >
          <Plus size={17} />
          Add Study Session
        </button>
      </div>

      {/* ERROR AND SUCCESS MESSAGES */}

      {pageError && (
        <div style={styles.errorBanner} role="alert">
          <span>{pageError}</span>

          <div style={styles.messageActions}>
            <button
              onClick={fetchSessions}
              style={styles.retryButton}
              disabled={fetching}
            >
              <RefreshCw size={14} />
              Retry
            </button>

            <button
              onClick={() => setPageError('')}
              style={styles.dismiss}
              aria-label="Dismiss error"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {success && (
        <div style={styles.successBanner} role="status">
          <CheckCircle2 size={16} />
          {success}
        </div>
      )}

      {/* STATISTICS */}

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
            <div style={styles.statIcon}>
              {item.icon}
            </div>

            <p style={styles.statLabel}>
              {item.label}
            </p>

            <h2 style={styles.statNumber}>
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* WEEKLY ACTIVITY */}

      <div style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h3 style={styles.sectionTitle}>Last 7 Days</h3>
            <p style={styles.subtitle}>
              Your daily study activity
            </p>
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
                {day.hours > 0
                  ? `${day.hours.toFixed(1)}h`
                  : ''
                }
              </span>

              <div style={styles.barTrack}>
                <div
                  style={{
                    ...styles.bar,
                    height: `${day.hours > 0
                      ? Math.max(
                          (day.hours / maxWeeklyHours) * 100,
                          8
                        )
                      : 0}%`
                  }}
                  title={`${day.date}: ${day.hours.toFixed(1)} hours`}
                />
              </div>

              <span style={styles.dayLabel}>
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* STUDY HISTORY */}

      <div style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h3 style={styles.sectionTitle}>Study History</h3>
            <p style={styles.subtitle}>
              Your recorded study sessions
            </p>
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
        ) : pageError && sessions.length === 0 ? (
          <div style={styles.empty}>
            <BookOpen size={30} />
            <h3>Unable to load study sessions</h3>
            <p>Please check your connection and try again.</p>

            <button
              style={styles.secondaryButton}
              onClick={fetchSessions}
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        ) : sessions.length === 0 ? (
          <div style={styles.empty}>
            <BookOpen size={30} />
            <h3>No study sessions yet</h3>
            <p>
              Add your first study session to get started.
            </p>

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
                  {[
                    'Date',
                    'Activity',
                    'Study Hours',
                    'Actions'
                  ].map(item => (
                    <th style={styles.th} key={item}>
                      {item}
                    </th>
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
                          aria-label={`Edit session from ${formatDate(session.studyDate)}`}
                          disabled={deletingId !== null}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          style={styles.iconButton}
                          onClick={() => handleDelete(session.id)}
                          title="Delete session"
                          aria-label={`Delete session from ${formatDate(session.studyDate)}`}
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
              <div>
                <h3 style={styles.modalTitle}>
                  {editingId !== null
                    ? 'Edit Study Session'
                    : 'Add Study Session'
                  }
                </h3>

                <p style={styles.subtitle}>
                  Enter your preparation details below.
                </p>
              </div>

              <button
                style={styles.closeButton}
                onClick={closeModal}
                disabled={loading}
                type="button"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label style={styles.label}>
                Study Date
              </label>

              <input
                style={styles.input}
                type="date"
                name="studyDate"
                value={form.studyDate}
                onChange={handleChange}
                required
              />

              <label style={styles.label}>
                Study Hours
              </label>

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

              <label style={styles.label}>
                Study Activity
              </label>

              <textarea
                style={styles.textarea}
                name="activity"
                value={form.activity}
                onChange={handleChange}
                placeholder="Example: Practised Java and solved 3 DSA problems"
                rows={3}
                maxLength={500}
                required
              />

              <p style={styles.characterCount}>
                {form.activity.length}/500 characters
              </p>

              {error && (
                <p style={styles.formError} role="alert">
                  {error}
                </p>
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
                  style={{
                    ...styles.primaryButton,
                    opacity: loading ? 0.7 : 1
                  }}
                  disabled={loading}
                >
                  {loading
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Update Session'
                      : 'Save Session'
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

  messageActions: {
    display: 'flex',
    alignItems: 'center',
    gap: 10
  },

  retryButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    background: 'transparent',
    color: '#765344',
    border: 'none',
    fontWeight: 700,
    cursor: 'pointer'
  },

  dismiss: {
    display: 'flex',
    background: 'transparent',
    color: '#985E64',
    border: 'none',
    cursor: 'pointer'
  },

  successBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    color: '#315C49',
    background: '#E8F1EC',
    border: '1px solid #C9DED1',
    padding: 12,
    borderRadius: 8,
    marginBottom: 18,
    fontSize: 13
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

  characterCount: {
    textAlign: 'right',
    color: '#7B8794',
    fontSize: 11,
    margin: '5px 0 0'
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
