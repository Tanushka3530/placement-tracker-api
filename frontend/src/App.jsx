
import { useState, useEffect, useMemo } from 'react'

import {
  LayoutDashboard,
  BookOpen,
  Code2,
  CalendarDays,
  BriefcaseBusiness,
  GraduationCap,
  Clock3,
  Target,
  TrendingUp,
  CheckCircle2,
  Bell,
  UserRound,
  Pencil,
  X,
  Mail,
  Building2,
  Award,
  Sparkles,
  ArrowUpRight,
  Flame,
  CalendarCheck,
  Save,
  MapPin,
  BookMarked,
  Rocket,
  Star,
  LogOut
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts'

import api from './api'
import Subjects from './Subjects'
import DsaTracker from './DsaTracker'
import StudyTracker from './StudyTracker'
import CompanyTracker from './CompanyTracker'
import './App.css'

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Subjects', icon: BookOpen },
  { name: 'DSA Tracker', icon: Code2 },
  { name: 'Study Tracker', icon: CalendarDays },
  { name: 'Companies', icon: BriefcaseBusiness }
]

const progressColors = [
  '#93AEBF',
  '#1C2F4D',
  '#F2CEAE',
  '#D48D91',
  '#400D01'
]

const defaultProfile = {
  name: 'Student',
  email: '',
  college: '',
  degree: 'B.Tech',
  branch: '',
  graduationYear: '',
  cgpa: '',
  interests: '',
  photoUrl: ''
}

function getDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() || '')
    .join('') || 'S'
}

function getGreeting() {
  const hour = new Date().getHours()

  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function App({ user, onLogout }) {
  const [activePage, setActivePage] = useState('Overview')

  const [dashboard, setDashboard] = useState(null)
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  const [subjects, setSubjects] = useState([])
  const [subjectsLoading, setSubjectsLoading] = useState(true)
  const [subjectsError, setSubjectsError] = useState('')

  const [studySessions, setStudySessions] = useState([])

  const [profile, setProfile] = useState(() => {
    try {
      const savedProfile = localStorage.getItem('prepTrackProfile')
      const previousProfile = savedProfile
        ? JSON.parse(savedProfile)
        : {}

      return {
        ...defaultProfile,
        ...previousProfile,
        name: user?.fullName || previousProfile.name || 'Student',
        email: user?.email || previousProfile.email || ''
      }
    } catch {
      return {
        ...defaultProfile,
        name: user?.fullName || 'Student',
        email: user?.email || ''
      }
    }
  })

  const [editedProfile, setEditedProfile] = useState(profile)
  const [profileModalOpen, setProfileModalOpen] = useState(false)

  // Save profile information in local storage
  useEffect(() => {
    try {
      localStorage.setItem('prepTrackProfile', JSON.stringify(profile))
    } catch (error) {
      console.error('Unable to save student profile:', error)
    }
  }, [profile])

  // Fetch dashboard information
  useEffect(() => {
    if (activePage !== 'Overview') return

    let isMounted = true

    const fetchOverviewData = async () => {
      try {
        setDashboardLoading(true)
        setSubjectsLoading(true)
        setDashboardError('')
        setSubjectsError('')

        const [
          dashboardResponse,
          subjectsResponse,
          studyResponse
        ] = await Promise.all([
          api.get('/dashboard'),
          api.get('/subjects'),
          api.get('/study')
        ])

        if (!isMounted) return

        setDashboard(dashboardResponse.data)
        setSubjects(subjectsResponse.data)
        setStudySessions(studyResponse.data)

      } catch (error) {
        console.error('Error fetching overview data:', error)

        if (!isMounted) return

        setDashboardError(
          'Unable to load dashboard statistics. Please check the backend.'
        )

        setSubjectsError(
          'Unable to load subject progress. Please try again.'
        )

      } finally {
        if (isMounted) {
          setDashboardLoading(false)
          setSubjectsLoading(false)
        }
      }
    }

    fetchOverviewData()

    return () => {
      isMounted = false
    }
  }, [activePage])

  // Weekly study activity
  const weeklyStudyData = useMemo(() => {
    const today = new Date()

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - 6 + index
      )

      const dateKey = getDateKey(date)

      const totalHours = studySessions
        .filter(session => session.studyDate === dateKey)
        .reduce(
          (total, session) => total + Number(session.hours || 0),
          0
        )

      return {
        day: date.toLocaleDateString('en-IN', { weekday: 'short' }),
        hours: Number(totalHours.toFixed(2))
      }
    })
  }, [studySessions])

  const weeklyTotal = weeklyStudyData.reduce(
    (total, day) => total + day.hours,
    0
  )

  // Recent study sessions
  const recentStudySessions = useMemo(() => {
    return [...studySessions]
      .sort((a, b) => b.studyDate.localeCompare(a.studyDate))
      .slice(0, 4)
  }, [studySessions])

  // Subject progress calculations
  const totalSubjectTopics = subjects.reduce(
    (total, subject) => total + Number(subject.totalTopics || 0),
    0
  )

  const completedSubjectTopics = subjects.reduce(
    (total, subject) => total + Number(subject.completedTopics || 0),
    0
  )

  const subjectProgress = totalSubjectTopics > 0
    ? Math.round(
        (completedSubjectTopics / totalSubjectTopics) * 100
      )
    : 0

  // DSA progress calculation
  const dsaProgress = dashboard?.totalDsaProblems > 0
    ? Math.round(
        (dashboard.solvedProblems / dashboard.totalDsaProblems) * 100
      )
    : 0

  // =========================================
  // DYNAMIC WELCOME BANNER
  // =========================================

  const hasSubjects = subjects.length > 0

  const hasStudyActivity =
    studySessions.length > 0 ||
    (dashboard?.totalDsaProblems || 0) > 0

  const hasPreparationActivity =
    hasSubjects || hasStudyActivity

  const allGoalsCompleted =
    hasPreparationActivity &&
    totalSubjectTopics > 0 &&
    completedSubjectTopics === totalSubjectTopics &&
    (dashboard?.totalDsaProblems || 0) > 0 &&
    dashboard?.solvedProblems === dashboard?.totalDsaProblems

  const welcomeTitle = allGoalsCompleted
    ? 'Amazing work!'
    : hasStudyActivity
      ? 'Continue learning'
      : hasSubjects
        ? 'Continue your preparation'
        : 'Ready to start your preparation?'

  const welcomeDescription = allGoalsCompleted
    ? 'You have completed all your tracked goals. Keep challenging yourself and aim higher!'
    : hasStudyActivity
      ? 'Every problem you solve and every hour you study brings you closer to your dream career.'
      : hasSubjects
        ? 'Your preparation journey has started. Keep adding topics and build your learning consistency.'
        : 'Your placement journey starts here. Add your first subject, set your goals and take the first step towards your dream career.'

  const welcomeButtonText = allGoalsCompleted
    ? 'Review Your Progress'
    : hasPreparationActivity
      ? 'Continue Preparing'
      : 'Add Your First Subject'

  const welcomeButtonPage = hasPreparationActivity
    ? 'Study Tracker'
    : 'Subjects'

  // =========================================
  // GETTING STARTED CHECKLIST
  // =========================================

  const profileCompleted = Boolean(
    profile.name &&
    profile.name !== 'Student' &&
    profile.email &&
    profile.college &&
    profile.branch &&
    profile.graduationYear
  )

  const gettingStartedSteps = [
    {
      title: 'Add your first subject',
      description: 'Start by adding a subject you want to prepare for.',
      completed: subjects.length > 0,
      page: 'Subjects'
    },
    {
      title: 'Add your first DSA problem',
      description: 'Start tracking your coding practice.',
      completed: (dashboard?.totalDsaProblems || 0) > 0,
      page: 'DSA Tracker'
    },
    {
      title: 'Record your first study session',
      description: 'Keep track of your daily learning hours.',
      completed: studySessions.length > 0,
      page: 'Study Tracker'
    },
    {
      title: 'Track your first company',
      description: 'Add a company you are preparing for.',
      completed: (dashboard?.totalCompanies || 0) > 0,
      page: 'Companies'
    },
    {
      title: 'Complete your student profile',
      description: 'Add your college and academic details.',
      completed: profileCompleted,
      page: 'Overview',
      profileAction: true
    }
  ]

  const completedGettingStartedSteps =
    gettingStartedSteps.filter(step => step.completed).length

  const allGettingStartedCompleted =
    completedGettingStartedSteps === gettingStartedSteps.length

  // Today's date
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })

  // Dashboard statistics
  const stats = [
    {
      title: 'Total Subjects',
      value: dashboardLoading
        ? '...'
        : dashboard?.totalSubjects ?? '—',
      subtitle: 'Subjects being prepared',
      icon: BookOpen,
      theme: 'peach'
    },
    {
      title: 'DSA Problems',
      value: dashboardLoading
        ? '...'
        : dashboard?.totalDsaProblems ?? '—',
      subtitle: dashboard
        ? `${dashboard.solvedProblems} problems solved`
        : 'Track your coding practice',
      icon: Code2,
      theme: 'steel'
    },
    {
      title: 'Study Hours',
      value: dashboardLoading
        ? '...'
        : dashboard
          ? `${dashboard.totalStudyHours} hrs`
          : '—',
      subtitle: 'Total recorded hours',
      icon: Clock3,
      theme: 'rose'
    },
    {
      title: 'Companies',
      value: dashboardLoading
        ? '...'
        : dashboard?.totalCompanies ?? '—',
      subtitle: 'Applications tracked',
      icon: BriefcaseBusiness,
      theme: 'brown'
    }
  ]

  // =========================================
  // PROFILE FUNCTIONS
  // =========================================

  const saveProfile = (event) => {
    event.preventDefault()
    setProfile(editedProfile)
    setProfileModalOpen(false)
  }

  const openProfileEditor = () => {
    setEditedProfile({ ...profile })
    setProfileModalOpen(true)
  }

  const updateEditedProfile = (field, value) => {
    setEditedProfile(previous => ({
      ...previous,
      [field]: value
    }))
  }

  // =========================================
  // APPLICATION UI
  // =========================================

  return (
    <div className="pt-layout">

      {/* SIDEBAR */}

      <aside className="pt-sidebar">

        <div className="pt-brand">
          <div className="pt-brand-icon">
            <GraduationCap size={25} />
          </div>

          <div>
            <h2>PrepTrack</h2>
            <p>YOUR PLACEMENT JOURNEY</p>
          </div>
        </div>

        <div className="pt-sidebar-label">WORKSPACE</div>

        <nav className="pt-nav">
          {navigation.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`pt-nav-item ${
                  activePage === item.name ? 'active' : ''
                }`}
                onClick={() => setActivePage(item.name)}
                type="button"
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {activePage === item.name && (
                  <span className="pt-nav-indicator" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="pt-sidebar-spacer" />

        <div className="pt-goal-card">
          <div className="pt-goal-icon">
            <Target size={21} />
          </div>

          <h3>Dream it. Prepare for it.</h3>
          <p>
            Small daily efforts create big career opportunities.
          </p>

          <div className="pt-goal-decoration">✦</div>
        </div>

        <div className="pt-sidebar-footer">
          <div className="pt-footer-avatar">
            {profile.photoUrl ? (
              <img src={profile.photoUrl} alt="Student" />
            ) : (
              getInitials(profile.name)
            )}
          </div>

          <div>
            <strong>{profile.name || 'Student'}</strong>
            <span>Placement Aspirant</span>
          </div>

          <button
            className="pt-footer-edit"
            onClick={openProfileEditor}
            title="Edit profile"
            type="button"
          >
            <Pencil size={15} />
          </button>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="pt-main">

        {/* TOPBAR */}

        <header className="pt-topbar">

          <div className="pt-mobile-brand">
            <GraduationCap size={23} />
            <strong>PrepTrack</strong>
          </div>

          <div className="pt-breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{activePage}</strong>
          </div>

          <div className="pt-topbar-actions">

            <div className="pt-date">
              <CalendarDays size={16} />
              {todayLabel}
            </div>

            <button
              className="pt-notification"
              title="Notifications"
              type="button"
            >
              <Bell size={19} />
              <span />
            </button>

            <button
              className="pt-profile-button"
              onClick={openProfileEditor}
              type="button"
            >
              <div className="pt-avatar">
                {profile.photoUrl ? (
                  <img src={profile.photoUrl} alt="Student profile" />
                ) : (
                  getInitials(profile.name)
                )}
              </div>

              <div className="pt-profile-text">
                <strong>{profile.name || 'Student'}</strong>
                <span>My Profile</span>
              </div>
            </button>

            <button
              className="pt-logout-button"
              onClick={onLogout}
              type="button"
              title="Logout"
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>

          </div>

        </header>

        {/* =========================================
            DASHBOARD OVERVIEW
        ========================================= */}

        {activePage === 'Overview' ? (

          <div className="pt-dashboard">

            {/* WELCOME BANNER */}

            <section className="pt-welcome-banner">

              <div className="pt-welcome-content">

                <div className="pt-welcome-tag">
                  <Sparkles size={14} />
                  YOUR PERSONAL PLACEMENT SPACE
                </div>

                <h1>
                  {getGreeting()},{' '}
                  {profile.name === 'Student'
                    ? 'Future Achiever'
                    : profile.name.split(' ')[0]}!
                  <span className="pt-wave"> 👋</span>
                </h1>

                <h2 className="pt-dynamic-welcome-title">
                  {welcomeTitle}
                </h2>

                <p>
                  {welcomeDescription}
                </p>

                <button
                  className="pt-welcome-button"
                  onClick={() => setActivePage(welcomeButtonPage)}
                  type="button"
                >
                  {welcomeButtonText}
                  <ArrowUpRight size={17} />
                </button>

              </div>

              {/* STUDENT ILLUSTRATION */}

              <div className="pt-welcome-art" aria-hidden="true">

                <div className="pt-art-orbit pt-art-orbit-one" />
                <div className="pt-art-orbit pt-art-orbit-two" />

                <div className="pt-art-floating pt-art-book">
                  <BookMarked size={25} />
                </div>

                <div className="pt-art-floating pt-art-star">
                  <Star size={20} />
                </div>

                <div className="pt-art-floating pt-art-code">
                  <Code2 size={23} />
                </div>

                <div className="pt-art-laptop">
                  <div className="pt-art-screen">
                    <div className="pt-art-screen-top">
                      <span />
                      <span />
                      <span />
                    </div>

                    <div className="pt-art-screen-content">
                      <div className="pt-art-code-line line-one" />
                      <div className="pt-art-code-line line-two" />
                      <div className="pt-art-code-line line-three" />
                      <div className="pt-art-code-line line-four" />
                    </div>
                  </div>

                  <div className="pt-art-laptop-base" />
                </div>

                <div className="pt-art-student">
                  <div className="pt-art-hair" />

                  <div className="pt-art-head">
                    <div className="pt-art-face">
                      <span className="pt-art-eye eye-left" />
                      <span className="pt-art-eye eye-right" />
                      <span className="pt-art-smile" />
                    </div>
                  </div>

                  <div className="pt-art-body">
                    <div className="pt-art-arm arm-left" />
                    <div className="pt-art-arm arm-right" />
                  </div>
                </div>

                <div className="pt-art-ground" />

                <div className="pt-art-caption">
                  <Rocket size={14} />
                  <span>BUILD YOUR FUTURE</span>
                </div>

              </div>

              <div className="pt-banner-decoration decoration-one" />
              <div className="pt-banner-decoration decoration-two" />

            </section>

            {/* =========================================
                GETTING STARTED CHECKLIST
            ========================================= */}

            {!dashboardLoading &&
              !subjectsLoading &&
              !dashboardError &&
              !subjectsError &&
              !allGettingStartedCompleted && (

                <section className="pt-getting-started">

                  <div className="pt-getting-started-header">

                    <div className="pt-getting-started-title">

                      <div className="pt-getting-started-icon">
                        <Rocket size={20} />
                      </div>

                      <div>
                        <h2>Getting Started</h2>
                        <p>
                          Complete these steps to set up your placement journey.
                        </p>
                      </div>

                    </div>

                    <span className="pt-checklist-count">
                      {completedGettingStartedSteps}/5 completed
                    </span>

                  </div>

                  <div className="pt-checklist-progress">
                    <div
                      className="pt-checklist-progress-fill"
                      style={{
                        width: `${
                          (completedGettingStartedSteps / 5) * 100
                        }%`
                      }}
                    />
                  </div>

                  <div className="pt-checklist-items">

                    {gettingStartedSteps.map((step, index) => (

                      <div
                        className={`pt-checklist-item ${
                          step.completed ? 'completed' : ''
                        }`}
                        key={step.title}
                      >

                        <div className="pt-checklist-status">
                          {step.completed ? (
                            <CheckCircle2 size={22} />
                          ) : (
                            <span>{index + 1}</span>
                          )}
                        </div>

                        <div className="pt-checklist-details">
                          <strong>{step.title}</strong>
                          <p>{step.description}</p>
                        </div>

                        {step.completed ? (

                          <span className="pt-checklist-done">
                            Completed
                          </span>

                        ) : (

                          <button
                            className="pt-checklist-action"
                            onClick={() => {
                              if (step.profileAction) {
                                openProfileEditor()
                              } else {
                                setActivePage(step.page)
                              }
                            }}
                            type="button"
                          >
                            Start
                            <ArrowUpRight size={15} />
                          </button>

                        )}

                      </div>

                    ))}

                  </div>

                </section>

              )}

            {/* DASHBOARD SECTION HEADING */}

            <div className="pt-section-heading">

              <div>
                <h2>Your Preparation at a Glance</h2>
                <p>
                  Here is how your placement journey is progressing.
                </p>
              </div>

              <span className="pt-live-label">
                <span />
                LIVE OVERVIEW
              </span>

            </div>

            {dashboardError && (
              <div className="pt-error-message">
                {dashboardError}
              </div>
            )}

            {/* STATISTICS */}

            <section className="pt-stats-grid">

              {stats.map(stat => {
                const Icon = stat.icon

                return (
                  <div
                    className={`pt-stat-card pt-stat-${stat.theme}`}
                    key={stat.title}
                  >
                    <div className="pt-stat-top">
                      <div className="pt-stat-icon">
                        <Icon size={22} />
                      </div>

                      <span className="pt-stat-arrow">
                        <ArrowUpRight size={17} />
                      </span>
                    </div>

                    <h3>{stat.value}</h3>
                    <strong>{stat.title}</strong>
                    <p>{stat.subtitle}</p>
                  </div>
                )
              })}

            </section>

            {/* ANALYTICS */}

            <section className="pt-analytics-grid">

              {/* WEEKLY STUDY ACTIVITY */}

              <div className="pt-panel pt-weekly-panel">

                <div className="pt-panel-heading">

                  <div>
                    <div className="pt-heading-with-icon">
                      <div className="pt-heading-icon steel">
                        <TrendingUp size={18} />
                      </div>
                      <h3>Weekly Study Activity</h3>
                    </div>

                    <p>
                      Your learning consistency over the last 7 days
                    </p>
                  </div>

                  <div className="pt-weekly-total">
                    <strong>{weeklyTotal.toFixed(1)} hrs</strong>
                    <span>THIS WEEK</span>
                  </div>

                </div>

                <div className="pt-chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={weeklyStudyData}
                      margin={{
                        top: 12,
                        right: 8,
                        left: -20,
                        bottom: 0
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#E5E9EC"
                      />

                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#78838C', fontSize: 12 }}
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#78838C', fontSize: 11 }}
                      />

                      <Tooltip
                        cursor={{ fill: '#F3F5F6' }}
                        formatter={value => [
                          `${value} hours`,
                          'Study Time'
                        ]}
                        contentStyle={{
                          borderRadius: 12,
                          border: '1px solid #E5E9EC',
                          boxShadow: '0 8px 24px rgba(28, 47, 77, 0.08)'
                        }}
                      />

                      <Bar
                        dataKey="hours"
                        fill="#93AEBF"
                        radius={[7, 7, 0, 0]}
                        maxBarSize={38}
                        animationDuration={900}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

              </div>

              {/* SUBJECT PROGRESS */}

              <div className="pt-panel pt-progress-panel">

                <div className="pt-panel-heading">
                  <div>
                    <div className="pt-heading-with-icon">
                      <div className="pt-heading-icon rose">
                        <Target size={18} />
                      </div>
                      <h3>Subject Progress</h3>
                    </div>

                    <p>Track your topic completion</p>
                  </div>
                </div>

                {subjectsLoading ? (

                  <div className="pt-empty-message">
                    Loading subjects...
                  </div>

                ) : subjectsError ? (

                  <div className="pt-error-message">
                    {subjectsError}
                  </div>

                ) : subjects.length === 0 ? (

                  <div className="pt-empty-message">
                    No subjects added yet. Start by adding your subjects.
                  </div>

                ) : (

                  <div className="pt-subject-progress-list">

                    {subjects.map((subject, index) => {
                      const percentage = Number(subject.totalTopics) > 0
                        ? Math.round(
                            (Number(subject.completedTopics) /
                              Number(subject.totalTopics)) * 100
                          )
                        : 0

                      const color =
                        progressColors[index % progressColors.length]

                      return (
                        <div
                          className="pt-subject-progress"
                          key={subject.id}
                        >

                          <div className="pt-subject-row">
                            <div className="pt-subject-name">
                              <span
                                style={{ background: color }}
                              />
                              <strong>{subject.name}</strong>
                            </div>

                            <strong style={{ color }}>
                              {percentage}%
                            </strong>
                          </div>

                          <div className="pt-progress-track">
                            <div
                              className="pt-progress-fill"
                              style={{
                                width: `${percentage}%`,
                                background: color
                              }}
                            />
                          </div>

                          <span className="pt-subject-caption">
                            {subject.completedTopics} of{' '}
                            {subject.totalTopics} topics completed
                          </span>

                        </div>
                      )
                    })}

                  </div>

                )}

                <button
                  className="pt-text-link"
                  onClick={() => setActivePage('Subjects')}
                  type="button"
                >
                  View all subjects
                  <ArrowUpRight size={15} />
                </button>

              </div>

            </section>

            {/* BOTTOM DASHBOARD PANELS */}

            <section className="pt-bottom-grid">

              {/* RECENT STUDY SESSIONS */}

              <div className="pt-panel pt-activity-panel">

                <div className="pt-panel-heading">

                  <div>
                    <div className="pt-heading-with-icon">
                      <div className="pt-heading-icon peach">
                        <Flame size={18} />
                      </div>
                      <h3>Recent Study Sessions</h3>
                    </div>

                    <p>Your latest learning activities</p>
                  </div>

                  <button
                    className="pt-small-link"
                    onClick={() => setActivePage('Study Tracker')}
                    type="button"
                  >
                    View all
                    <ArrowUpRight size={14} />
                  </button>

                </div>

                {dashboardLoading ? (

                  <div className="pt-empty-message">
                    Loading activity...
                  </div>

                ) : recentStudySessions.length === 0 ? (

                  <div className="pt-empty-message">
                    No study sessions recorded yet.
                    Start your first session!
                  </div>

                ) : (

                  <div className="pt-activity-list">

                    {recentStudySessions.map((session, index) => (
                      <div
                        className="pt-activity-item"
                        key={session.id}
                      >

                        <div
                          className={`pt-activity-icon activity-${index % 4}`}
                        >
                          <BookOpen size={18} />
                        </div>

                        <div className="pt-activity-details">
                          <strong>{session.activity}</strong>

                          <span>
                            {new Date(
                              `${session.studyDate}T00:00:00`
                            ).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>

                        <div className="pt-hours-badge">
                          <Clock3 size={13} />
                          {session.hours} hrs
                        </div>

                      </div>
                    ))}

                  </div>

                )}

              </div>

              {/* PREPARATION SUMMARY */}

              <div className="pt-panel pt-summary-panel">

                <div className="pt-panel-heading">
                  <div>
                    <div className="pt-heading-with-icon">
                      <div className="pt-heading-icon brown">
                        <Award size={18} />
                      </div>
                      <h3>Preparation Summary</h3>
                    </div>

                    <p>Your overall preparation progress</p>
                  </div>
                </div>

                {dashboardLoading || subjectsLoading ? (

                  <div className="pt-empty-message">
                    Calculating progress...
                  </div>

                ) : dashboard ? (

                  <>

                    <div className="pt-summary-metric">

                      <div className="pt-summary-metric-heading">
                        <span>DSA Problems Solved</span>
                        <strong>{dsaProgress}%</strong>
                      </div>

                      <div className="pt-progress-track">
                        <div
                          className="pt-progress-fill"
                          style={{
                            width: `${dsaProgress}%`,
                            background: '#D48D91'
                          }}
                        />
                      </div>

                      <small>
                        {dashboard.solvedProblems} solved out of{' '}
                        {dashboard.totalDsaProblems}
                      </small>

                    </div>

                    <div className="pt-summary-metric">

                      <div className="pt-summary-metric-heading">
                        <span>Subject Topics Completed</span>
                        <strong>{subjectProgress}%</strong>
                      </div>

                      <div className="pt-progress-track">
                        <div
                          className="pt-progress-fill"
                          style={{
                            width: `${subjectProgress}%`,
                            background: '#93AEBF'
                          }}
                        />
                      </div>

                      <small>
                        {completedSubjectTopics} completed out of{' '}
                        {totalSubjectTopics}
                      </small>

                    </div>

                    <div className="pt-summary-hours">

                      <div className="pt-summary-hours-icon">
                        <Clock3 size={23} />
                      </div>

                      <div>
                        <strong>
                          {dashboard.totalStudyHours} hrs
                        </strong>
                        <span>Total study time recorded</span>
                      </div>

                      <TrendingUp size={22} />

                    </div>

                    <div className="pt-motivation">
                      <CheckCircle2 size={16} />
                      Keep going! Consistency is your superpower.
                    </div>

                  </>

                ) : (

                  <div className="pt-empty-message">
                    Preparation data is currently unavailable.
                  </div>

                )}

              </div>

            </section>

          </div>

        ) : activePage === 'Subjects' ? (

          <Subjects />

        ) : activePage === 'DSA Tracker' ? (

          <DsaTracker />

        ) : activePage === 'Study Tracker' ? (

          <StudyTracker />

        ) : activePage === 'Companies' ? (

          <CompanyTracker />

        ) : null}

      </main>

      {/* =========================================
          PROFILE EDIT MODAL
      ========================================= */}

      {profileModalOpen && (

        <div
          className="pt-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setProfileModalOpen(false)
            }
          }}
        >

          <form
            className="pt-profile-modal"
            onSubmit={saveProfile}
          >

            <div className="pt-modal-header">
              <div>
                <h2>Student Profile</h2>
                <p>
                  Update your personal and academic details.
                </p>
              </div>

              <button
                type="button"
                className="pt-modal-close"
                onClick={() => setProfileModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="pt-profile-preview">

              <div className="pt-profile-large-avatar">
                {editedProfile.photoUrl ? (
                  <img
                    src={editedProfile.photoUrl}
                    alt="Profile"
                  />
                ) : (
                  getInitials(editedProfile.name || 'Student')
                )}
              </div>

              <div>
                <strong>
                  {editedProfile.name || 'Your name'}
                </strong>
                <span>Student profile</span>
              </div>

            </div>

            <div className="pt-form-grid">

              <label>
                Full Name
                <div className="pt-input-wrap">
                  <UserRound size={16} />
                  <input
                    value={editedProfile.name}
                    onChange={event =>
                      updateEditedProfile('name', event.target.value)
                    }
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </label>

              <label>
                Email Address
                <div className="pt-input-wrap">
                  <Mail size={16} />
                  <input
                    type="email"
                    value={editedProfile.email}
                    onChange={event =>
                      updateEditedProfile('email', event.target.value)
                    }
                    placeholder="Enter your email"
                  />
                </div>
              </label>

              <label className="pt-form-full">
                College / University
                <div className="pt-input-wrap">
                  <Building2 size={16} />
                  <input
                    value={editedProfile.college}
                    onChange={event =>
                      updateEditedProfile('college', event.target.value)
                    }
                    placeholder="Enter your college name"
                  />
                </div>
              </label>

              <label>
                Degree
                <select
                  value={editedProfile.degree}
                  onChange={event =>
                    updateEditedProfile('degree', event.target.value)
                  }
                >
                  <option>B.Tech</option>
                  <option>B.E.</option>
                  <option>B.Sc</option>
                  <option>BCA</option>
                  <option>MCA</option>
                  <option>M.Tech</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                Branch
                <div className="pt-input-wrap">
                  <GraduationCap size={16} />
                  <input
                    value={editedProfile.branch}
                    onChange={event =>
                      updateEditedProfile('branch', event.target.value)
                    }
                    placeholder="e.g. Information Technology"
                  />
                </div>
              </label>

              <label>
                Graduation Year
                <div className="pt-input-wrap">
                  <CalendarCheck size={16} />
                  <input
                    type="number"
                    min="2000"
                    max="2100"
                    value={editedProfile.graduationYear}
                    onChange={event =>
                      updateEditedProfile(
                        'graduationYear',
                        event.target.value
                      )
                    }
                    placeholder="e.g. 2027"
                  />
                </div>
              </label>

              <label>
                CGPA
                <div className="pt-input-wrap">
                  <Award size={16} />
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    value={editedProfile.cgpa}
                    onChange={event =>
                      updateEditedProfile('cgpa', event.target.value)
                    }
                    placeholder="e.g. 8.8"
                  />
                </div>
              </label>

              <label className="pt-form-full">
                Career Interests
                <div className="pt-input-wrap">
                  <Target size={16} />
                  <input
                    value={editedProfile.interests}
                    onChange={event =>
                      updateEditedProfile('interests', event.target.value)
                    }
                    placeholder="e.g. Software Development, AI, Cloud"
                  />
                </div>
              </label>

              <label className="pt-form-full">
                Profile Photo URL (optional)
                <div className="pt-input-wrap">
                  <MapPin size={16} />
                  <input
                    type="url"
                    value={editedProfile.photoUrl}
                    onChange={event =>
                      updateEditedProfile('photoUrl', event.target.value)
                    }
                    placeholder="Paste an image URL"
                  />
                </div>
              </label>

            </div>

            <div className="pt-modal-actions">

              <button
                type="button"
                className="pt-cancel-button"
                onClick={() => setProfileModalOpen(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="pt-save-button"
              >
                <Save size={16} />
                Save Profile
              </button>

            </div>

          </form>

        </div>

      )}

    </div>
  )
}

export default App
