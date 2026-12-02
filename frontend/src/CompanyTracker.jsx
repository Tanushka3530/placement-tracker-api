
import { useEffect, useState } from 'react'
import {
  Building2, Plus, Pencil, Trash2, X, BriefcaseBusiness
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
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCompany, setEditingCompany] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true

    api.get('/companies')
      .then(({ data }) => {
        if (active) setCompanies(data)
      })
      .catch(() => {
        if (active) setError('Unable to load companies. Please try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selectedCount = companies.filter(c =>
    ['selected', 'offer received'].includes(c.applicationStatus.toLowerCase())
  ).length

  const activeCount = companies.filter(c =>
    !['selected', 'offer received', 'rejected'].includes(c.applicationStatus.toLowerCase())
  ).length

  const openAddModal = () => {
    setEditingCompany(null)
    setFormData(emptyForm)
    setError('')
    setShowModal(true)
  }

  const openEditModal = (company) => {
    setEditingCompany(company)
    setFormData({
      companyName: company.companyName,
      applicationStatus: company.applicationStatus,
      interviewRounds: company.interviewRounds
    })
    setError('')
    setShowModal(true)
  }

  const closeModal = () => {
    if (saving) return

    setShowModal(false)
    setEditingCompany(null)
    setFormData(emptyForm)
    setError('')
  }

  const handleChange = (e) => {
    setFormData(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.companyName.trim()) {
      return setError('Please enter the company name.')
    }

    if (!formData.applicationStatus.trim()) {
      return setError('Please select an application status.')
    }

    const rounds = Number(formData.interviewRounds)

    if (!Number.isInteger(rounds) || rounds < 0) {
      return setError('Interview rounds must be a whole number of 0 or more.')
    }

    const payload = {
      companyName: formData.companyName.trim(),
      applicationStatus: formData.applicationStatus,
      interviewRounds: rounds
    }

    setSaving(true)
    setError('')

    try {
      if (editingCompany) {
        const { data } = await api.put(
          `/companies/${editingCompany.id}`,
          payload
        )

        setCompanies(previous =>
          previous.map(c => c.id === editingCompany.id ? data : c)
        )
      } else {
        const { data } = await api.post('/companies', payload)

        setCompanies(previous => [...previous, data])
      }

      closeModal()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save company. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this company?')) return

    try {
      await api.delete(`/companies/${id}`)

      setCompanies(previous =>
        previous.filter(c => c.id !== id)
      )
    } catch {
      setError('Unable to delete company. Please try again.')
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
          style={styles.primaryButton}
          onClick={openAddModal}
        >
          <Plus size={17} />
          Add Company
        </button>
      </div>

      {error && !showModal && (
        <div style={styles.error}>{error}</div>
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
            <p>Click Add Company to record your first application.</p>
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
                  ].map(x => (
                    <th style={styles.th} key={x}>{x}</th>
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
                          style={styles.iconButton}
                          onClick={() => openEditModal(company)}
                          title="Edit company"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          style={styles.iconButton}
                          onClick={() => handleDelete(company.id)}
                          title="Delete company"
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
                {editingCompany ? 'Edit Company' : 'Add Company'}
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
              <label style={styles.label}>Company Name</label>
              <input
                style={styles.input}
                name="companyName"
                placeholder="Enter company name"
                value={formData.companyName}
                onChange={handleChange}
                required
              />

              <label style={styles.label}>Application Status</label>
              <select
                style={styles.input}
                name="applicationStatus"
                value={formData.applicationStatus}
                onChange={handleChange}
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <label style={styles.label}>Interview Rounds</label>
              <input
                style={styles.input}
                type="number"
                name="interviewRounds"
                min="0"
                step="1"
                value={formData.interviewRounds}
                onChange={handleChange}
              />

              {error && (
                <p style={styles.formError}>{error}</p>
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
    background: 'rgba(212,141,145,0.2)',
    color: '#400D01',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 13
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
