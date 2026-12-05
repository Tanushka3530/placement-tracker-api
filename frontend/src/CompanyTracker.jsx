
import { useEffect, useState } from 'react'
import {
  Building2,
  Plus,
  Pencil,
  Trash2,
  X,
  BriefcaseBusiness,
  RefreshCw
} from 'lucide-react'
import api from './api'

const emptyForm = {
  companyName: '',
  applicationStatus: 'Applied',
  interviewRounds: 0
}

const statusOptions = [
  'Applied',
  'Online Assessment',
  'Technical Interview',
  'HR Interview',
  'Selected',
  'Rejected',
  'Offer Received'
]

const getErrorMessage = (err, fallback) => {
  if (!err.response) {
    return 'Unable to connect to the server. Please check whether the backend is running.'
  }

  const status = err.response.status
  const data = err.response.data

  if (status === 401) {
    return 'Your session has expired. Please log in again.'
  }

  if (status === 403) {
    return 'You do not have permission to perform this action.'
  }

  if (status === 404) {
    return 'The requested company was not found.'
  }

  if (status === 400) {
    return data?.message || 'Please check the information you entered.'
  }

  if (data?.message) {
    return data.message
  }

  if (data?.error) {
    return data.error
  }

  return fallback
}

const getStatusStyle = (status) => {
  const completed = ['Selected', 'Offer Received'].includes(status)
  const inactive = status === 'Rejected'

  if (completed) {
    return {
      background: 'rgba(212,141,145,0.28)',
      color: '#400D01',
      border: '1px solid #D48D91'
    }
  }

  if (inactive) {
    return {
      background: 'rgba(64,13,1,0.08)',
      color: '#400D01',
      border: '1px solid rgba(64,13,1,0.2)'
    }
  }

  if (status === 'Applied') {
    return {
      background: 'rgba(242,206,174,0.5)',
      color: '#400D01',
      border: '1px solid #F2CEAE'
    }
  }

  if (status === 'Online Assessment') {
    return {
      background: 'rgba(212,141,145,0.16)',
      color: '#400D01',
      border: '1px solid rgba(212,141,145,0.65)'
    }
  }

  return {
    background: 'rgba(242,206,174,0.3)',
    color: '#400D01',
    border: '1px solid rgba(242,206,174,0.9)'
  }
}

function CompanyTracker() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)

  const [pageError, setPageError] = useState('')
  const [formError, setFormError] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editingCompany, setEditingCompany] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  // Initial data loading.
  // State updates happen after the API request, not directly inside the effect.
  useEffect(() => {
    let active = true

    const loadCompanies = async () => {
      try {
        const { data } = await api.get('/companies')

        if (!Array.isArray(data)) {
          throw new Error('Invalid response received from server.')
        }

        if (active) {
          setCompanies(data)
          setPageError('')
        }
      } catch (err) {
        if (active) {
          setPageError(
            err.message === 'Invalid response received from server.'
              ? err.message
              : getErrorMessage(
                  err,
                  'Unable to load companies. Please try again.'
                )
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadCompanies()

    return () => {
      active = false
    }
  }, [])

  // Retry loading companies.
  const handleRetry = async () => {
    setLoading(true)
    setPageError('')

    try {
      const { data } = await api.get('/companies')

      if (!Array.isArray(data)) {
        throw new Error('Invalid response received from server.')
      }

      setCompanies(data)
    } catch (err) {
      setPageError(
        err.message === 'Invalid response received from server.'
          ? err.message
          : getErrorMessage(
              err,
              'Unable to load companies. Please try again.'
            )
      )
    } finally {
      setLoading(false)
    }
  }

  const selectedCount = companies.filter(company =>
    ['selected', 'offer received'].includes(
      String(company.applicationStatus || '').toLowerCase()
    )
  ).length

  const activeCount = companies.filter(company =>
    !['selected', 'offer received', 'rejected'].includes(
      String(company.applicationStatus || '').toLowerCase()
    )
  ).length

  const openAddModal = () => {
    setEditingCompany(null)
    setFormData({ ...emptyForm })
    setFormError('')
    setPageError('')
    setShowModal(true)
  }

  const openEditModal = (company) => {
    setEditingCompany(company)

    setFormData({
      companyName: company.companyName || '',
      applicationStatus: company.applicationStatus || 'Applied',
      interviewRounds: company.interviewRounds ?? 0
    })

    setFormError('')
    setPageError('')
    setShowModal(true)
  }

  const closeModal = () => {
    if (saving) return

    setShowModal(false)
    setEditingCompany(null)
    setFormData({ ...emptyForm })
    setFormError('')
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (saving) return

    const companyName = formData.companyName.trim()

    if (!companyName) {
      setFormError('Please enter the company name.')
      return
    }

    if (!formData.applicationStatus) {
      setFormError('Please select an application status.')
      return
    }

    if (
      String(formData.interviewRounds).trim() === ''
    ) {
      setFormError('Please enter the number of interview rounds.')
      return
    }

    const rounds = Number(formData.interviewRounds)

    if (!Number.isInteger(rounds) || rounds < 0) {
      setFormError(
        'Interview rounds must be a whole number of 0 or more.'
      )
      return
    }

    // Prevent duplicate company names for the current user.
    const duplicateCompany = companies.some(company =>
      company.companyName?.trim().toLowerCase() ===
        companyName.toLowerCase() &&
      company.id !== editingCompany?.id
    )

    if (duplicateCompany) {
      setFormError('This company has already been added.')
      return
    }

    const payload = {
      companyName,
      applicationStatus: formData.applicationStatus,
      interviewRounds: rounds
    }

    setSaving(true)
    setFormError('')
    setPageError('')

    try {
      if (editingCompany) {
        const { data } = await api.put(
          `/companies/${editingCompany.id}`,
          payload
        )

        setCompanies(previous =>
          previous.map(company =>
            company.id === editingCompany.id ? data : company
          )
        )
      } else {
        const { data } = await api.post('/companies', payload)

        setCompanies(previous => [...previous, data])
      }

      // Close the modal directly after a successful save.
      // Do not call closeModal() while saving is still true.
      setShowModal(false)
      setEditingCompany(null)
      setFormData({ ...emptyForm })
      setFormError('')
    } catch (err) {
      setFormError(
        getErrorMessage(
          err,
          'Unable to save company. Please try again.'
        )
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (deletingId !== null) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this company?'
    )

    if (!confirmed) return

    setDeletingId(id)
    setPageError('')

    try {
      await api.delete(`/companies/${id}`)

      setCompanies(previous =>
        previous.filter(company => company.id !== id)
      )
    } catch (err) {
      setPageError(
        getErrorMessage(
          err,
          'Unable to delete company. Please try again.'
        )
      )
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Company Tracker</h2>
          <p style={styles.subtitle}>
            Track your job applications and interview progress.
          </p>
        </div>

        <button
          type="button"
          style={styles.primaryButton}
          onClick={openAddModal}
        >
          <Plus size={17} />
          Add Company
        </button>
      </div>

      {pageError && (
        <div style={styles.error}>
          <span>{pageError}</span>

          {!loading && (
            <button
              type="button"
              style={styles.retryButton}
              onClick={handleRetry}
            >
              <RefreshCw size={14} />
              Retry
            </button>
          )}
        </div>
      )}

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>
            <Building2 size={21} />
          </div>
          <p style={styles.statLabel}>Total Companies</p>
          <h2 style={styles.statNumber}>{companies.length}</h2>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>
            <BriefcaseBusiness size={21} />
          </div>
          <p style={styles.statLabel}>Active Applications</p>
          <h2 style={styles.statNumber}>{activeCount}</h2>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>
            <Building2 size={21} />
          </div>
          <p style={styles.statLabel}>Selected / Offers</p>
          <h2 style={styles.statNumber}>{selectedCount}</h2>
        </div>
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <div>
            <h3 style={styles.sectionTitle}>Your Applications</h3>
            <p style={styles.subtitle}>
              Monitor each company's hiring progress.
            </p>
          </div>

          <span style={styles.countBadge}>
            {companies.length} Companies
          </span>
        </div>

        {loading ? (
          <p style={styles.subtitle}>Loading companies...</p>
        ) : companies.length === 0 ? (
          <div style={styles.empty}>
            <Building2 size={38} />
            <h3>No companies added yet</h3>
            <p>
              Click Add Company to record your first application.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {[
                    'Company Name',
                    'Application Status',
                    'Interview Rounds',
                    'Actions'
                  ].map(item => (
                    <th style={styles.th} key={item}>
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {companies.map(company => (
                  <tr key={company.id}>
                    <td style={styles.td}>
                      <strong>{company.companyName}</strong>
                    </td>

                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.statusBadge,
                          ...getStatusStyle(company.applicationStatus)
                        }}
                      >
                        {company.applicationStatus}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <span style={styles.roundCount}>
                        {company.interviewRounds}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button
                          type="button"
                          style={styles.iconButton}
                          onClick={() => openEditModal(company)}
                          title="Edit company"
                          disabled={deletingId !== null}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          style={{
                            ...styles.iconButton,
                            opacity: deletingId === company.id ? 0.5 : 1
                          }}
                          onClick={() => handleDelete(company.id)}
                          title="Delete company"
                          disabled={deletingId !== null}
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
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              closeModal()
            }
          }}
        >
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                {editingCompany ? 'Edit Company' : 'Add Company'}
              </h3>

              <button
                type="button"
                style={styles.closeButton}
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label style={styles.label}>
                Company Name
              </label>

              <input
                style={styles.input}
                type="text"
                name="companyName"
                placeholder="Enter company name"
                value={formData.companyName}
                onChange={handleChange}
                maxLength={100}
                required
                disabled={saving}
              />

              <label style={styles.label}>
                Application Status
              </label>

              <select
                style={styles.input}
                name="applicationStatus"
                value={formData.applicationStatus}
                onChange={handleChange}
                required
                disabled={saving}
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <label style={styles.label}>
                Interview Rounds
              </label>

              <input
                style={styles.input}
                type="number"
                name="interviewRounds"
                min="0"
                step="1"
                value={formData.interviewRounds}
                onChange={handleChange}
                required
                disabled={saving}
              />

              {formError && (
                <p style={styles.formError}>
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
                    : editingCompany
                      ? 'Update Company'
                      : 'Save Company'}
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
    color: '#400D01',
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
    background: '#400D01',
    color: '#F2CEAE',
    border: '1px solid #400D01',
    borderRadius: 8,
    padding: '11px 16px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer'
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
    gap: 15,
    marginBottom: 20
  },

  statCard: {
    background: '#FFFFFF',
    border: '1px solid rgba(212,141,145,0.4)',
    borderRadius: 12,
    padding: 20
  },

  statIcon: {
    width: 42,
    height: 42,
    display: 'grid',
    placeItems: 'center',
    background: 'rgba(242,206,174,0.55)',
    color: '#400D01',
    borderRadius: 10,
    marginBottom: 13
  },

  statLabel: {
    color: '#7B8794',
    fontSize: 13,
    margin: '0 0 7px'
  },

  statNumber: {
    color: '#400D01',
    fontSize: 27,
    margin: 0
  },

  tableCard: {
    background: '#FFFFFF',
    border: '1px solid rgba(212,141,145,0.4)',
    borderRadius: 12,
    padding: 20
  },

  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 18
  },

  sectionTitle: {
    color: '#400D01',
    fontSize: 17,
    fontWeight: 700,
    margin: '0 0 5px'
  },

  countBadge: {
    color: '#400D01',
    background: 'rgba(242,206,174,0.6)',
    padding: '6px 10px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 700
  },

  table: {
    width: '100%',
    minWidth: 600,
    borderCollapse: 'collapse',
    textAlign: 'left'
  },

  th: {
    background: 'rgba(242,206,174,0.5)',
    color: '#400D01',
    padding: 14,
    fontSize: 12,
    whiteSpace: 'nowrap'
  },

  td: {
    color: '#400D01',
    padding: 15,
    fontSize: 13,
    borderBottom: '1px solid rgba(212,141,145,0.25)'
  },

  statusBadge: {
    display: 'inline-block',
    padding: '6px 10px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 700,
    whiteSpace: 'nowrap'
  },

  roundCount: {
    display: 'inline-grid',
    placeItems: 'center',
    minWidth: 28,
    height: 28,
    borderRadius: 8,
    background: 'rgba(242,206,174,0.6)',
    color: '#400D01',
    fontWeight: 700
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
    background: 'rgba(212,141,145,0.2)',
    color: '#400D01',
    border: 'none',
    borderRadius: 7,
    cursor: 'pointer'
  },

  empty: {
    textAlign: 'center',
    padding: 40,
    color: '#400D01'
  },

  error: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    background: 'rgba(212,141,145,0.2)',
    color: '#400D01',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 13
  },

  retryButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 10px',
    border: '1px solid rgba(64,13,1,0.25)',
    borderRadius: 7,
    background: '#FFFFFF',
    color: '#400D01',
    cursor: 'pointer',
    fontSize: 12,
    fontWeight: 600
  },

  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(40,20,15,0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    zIndex: 1000
  },

  modal: {
    background: '#FFFFFF',
    borderRadius: 14,
    padding: 25,
    width: '100%',
    maxWidth: 450,
    boxSizing: 'border-box',
    maxHeight: '90vh',
    overflowY: 'auto'
  },

  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },

  modalTitle: {
    color: '#400D01',
    fontSize: 19,
    margin: 0
  },

  closeButton: {
    display: 'flex',
    background: 'rgba(212,141,145,0.2)',
    border: 'none',
    color: '#400D01',
    borderRadius: 7,
    padding: 7,
    cursor: 'pointer'
  },

  label: {
    display: 'block',
    marginTop: 16,
    marginBottom: 7,
    fontSize: 13,
    fontWeight: 700,
    color: '#400D01'
  },

  input: {
    width: '100%',
    padding: 11,
    border: '1px solid rgba(212,141,145,0.65)',
    borderRadius: 8,
    fontSize: 14,
    boxSizing: 'border-box',
    color: '#400D01',
    background: '#FFFFFF'
  },

  formError: {
    color: '#400D01',
    background: 'rgba(212,141,145,0.2)',
    padding: 10,
    borderRadius: 7,
    fontSize: 13
  },

  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 23
  },

  cancelButton: {
    padding: '11px 16px',
    border: '1px solid rgba(212,141,145,0.55)',
    borderRadius: 8,
    background: 'rgba(242,206,174,0.35)',
    color: '#400D01',
    cursor: 'pointer',
    fontWeight: 600
  }
}

export default CompanyTracker
