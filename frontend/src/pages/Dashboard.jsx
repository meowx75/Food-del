import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import StatCard from '../components/StatCard'
import ScheduleCard from '../components/ScheduleCard'
import AssignmentCard from '../components/AssignmentCard'

const API_URL = import.meta.env.VITE_API_URL
function Dashboard() {
  const [assignments, setAssignments] = useState([])
  const [schedule, setSchedule] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // =================================
  // LOAD DATA FROM BACKEND
  // =================================

  useEffect(() => {
    let cancelled = false

    const loadDashboardData = async () => {
      try {
        if (!cancelled) {
          setLoading(true)
          setError('')
        }

        const assignmentsResponse = await fetch(
          `${API_URL}/api/assignments`
        )

        if (!assignmentsResponse.ok) {
          throw new Error(
            `Assignments API error: ${assignmentsResponse.status}`
          )
        }

        const assignmentsResult =
          await assignmentsResponse.json()

        if (!assignmentsResult.success) {
          throw new Error(
            assignmentsResult.message ||
              'Assignments API failed'
          )
        }

        const scheduleResponse = await fetch(
          `${API_URL}/api/schedule`
        )

        if (!scheduleResponse.ok) {
          throw new Error(
            `Schedule API error: ${scheduleResponse.status}`
          )
        }

        const scheduleResult =
          await scheduleResponse.json()

        if (!scheduleResult.success) {
          throw new Error(
            scheduleResult.message ||
              'Schedule API failed'
          )
        }

        if (!cancelled) {
          setAssignments(
            Array.isArray(assignmentsResult.data)
              ? assignmentsResult.data
              : []
          )

          setSchedule(
            Array.isArray(scheduleResult.data)
              ? scheduleResult.data
              : []
          )
        }
      } catch (err) {
        console.error(
          'Dashboard loading error:',
          err
        )

        if (!cancelled) {
          setError(
            err.message ||
              'ไม่สามารถโหลดข้อมูล Dashboard ได้'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadDashboardData()

    return () => {
      cancelled = true
    }
  }, [])

  // =================================
  // REFRESH WHEN DATA CHANGES
  // =================================

  useEffect(() => {
    const refreshDashboard = async () => {
      try {
        const [
          assignmentsResponse,
          scheduleResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/api/assignments`),
          fetch(`${API_URL}/api/schedule`),
        ])

        if (
          !assignmentsResponse.ok ||
          !scheduleResponse.ok
        ) {
          return
        }

        const [
          assignmentsResult,
          scheduleResult,
        ] = await Promise.all([
          assignmentsResponse.json(),
          scheduleResponse.json(),
        ])

        if (assignmentsResult.success) {
          setAssignments(
            Array.isArray(assignmentsResult.data)
              ? assignmentsResult.data
              : []
          )
        }

        if (scheduleResult.success) {
          setSchedule(
            Array.isArray(scheduleResult.data)
              ? scheduleResult.data
              : []
          )
        }
      } catch (err) {
        console.error(
          'Dashboard refresh error:',
          err
        )
      }
    }

    const handleAssignmentsUpdated = () => {
      refreshDashboard()
    }

    const handleScheduleUpdated = () => {
      refreshDashboard()
    }

    window.addEventListener(
      'assignmentsUpdated',
      handleAssignmentsUpdated
    )

    window.addEventListener(
      'scheduleUpdated',
      handleScheduleUpdated
    )

    return () => {
      window.removeEventListener(
        'assignmentsUpdated',
        handleAssignmentsUpdated
      )

      window.removeEventListener(
        'scheduleUpdated',
        handleScheduleUpdated
      )
    }
  }, [])

  // =================================
  // TODAY
  // =================================

  const today = new Date()

  const dayNames = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ]

  const todayName =
    dayNames[today.getDay()]

  // =================================
  // TODAY'S CLASSES
  // =================================

  const todayClasses = schedule.filter(
    (item) =>
      item.day?.toLowerCase() ===
      todayName.toLowerCase()
  )

  // =================================
  // ASSIGNMENTS
  // =================================

  const pendingAssignments =
    assignments.filter(
      (item) =>
        item.status?.toLowerCase() !==
        'completed'
    )

  const completedAssignments =
    assignments.filter(
      (item) =>
        item.status?.toLowerCase() ===
        'completed'
    )

  // =================================
  // SORT UPCOMING ASSIGNMENTS
  // =================================

  const upcomingAssignments = [
    ...pendingAssignments,
  ].sort((a, b) => {
    const dateA = new Date(
      `${a.due_date || '9999-12-31'}T${
        a.due_time || '23:59'
      }`
    )

    const dateB = new Date(
      `${b.due_date || '9999-12-31'}T${
        b.due_time || '23:59'
      }`
    )

    return dateA - dateB
  })

  // =================================
  // UI
  // =================================

  return (
    <div className="mx-auto w-full max-w-7xl">

      {/* HEADER */}

      <div className="mb-6 sm:mb-8">

        <p className="text-sm font-medium text-blue-600">
          {todayName}
        </p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Good Morning 👋
        </h1>

        <p className="mt-2 text-sm text-slate-500 sm:text-base">
          Here's your study overview for today.
        </p>

      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">

          <p className="font-semibold">
            Dashboard ไม่สามารถโหลดข้อมูลได้
          </p>

          <p className="mt-1">
            {error}
          </p>

        </div>
      )}

      {/* LOADING */}

      {loading && (
        <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-600">
          Loading dashboard...
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Classes Today"
          value={todayClasses.length}
          subtitle={`${todayClasses.length} scheduled`}
          icon="📚"
          iconBg="bg-blue-50"
        />

        <StatCard
          title="Assignments"
          value={assignments.length}
          subtitle={`${completedAssignments.length} completed`}
          icon="📝"
          iconBg="bg-purple-50"
        />

        <StatCard
          title="Pending"
          value={pendingAssignments.length}
          subtitle="Need attention"
          icon="⏰"
          iconBg="bg-yellow-50"
        />

        <StatCard
          title="XP Points"
          value="250"
          subtitle="Level 3"
          icon="⭐"
          iconBg="bg-orange-50"
        />

      </div>

      {/* MAIN SECTIONS */}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">

        {/* TODAY'S SCHEDULE */}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

          <div className="mb-5 flex items-start justify-between gap-3">

            <div className="min-w-0">

              <h2 className="text-lg font-bold text-slate-900">
                Today's Schedule
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Your classes for today
              </p>

            </div>

            <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
              {todayClasses.length} Classes
            </span>

          </div>

          <div className="space-y-2">

            {todayClasses.length === 0 ? (

              <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-400">
                No classes today 🎉
              </div>

            ) : (

              todayClasses.map((item) => (

                <ScheduleCard
                  key={item.id}
                  time={item.time}
                  subject={item.subject}
                  teacher={item.teacher}
                  room={item.room}
                />

              ))

            )}

          </div>

        </section>

        {/* UPCOMING ASSIGNMENTS */}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

          <div className="mb-5 flex items-start justify-between gap-3">

            <div className="min-w-0">

              <h2 className="text-lg font-bold text-slate-900">
                Upcoming Assignments
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Don't forget your deadlines
              </p>

            </div>

            <Link
              to="/assignments"
              className="shrink-0 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View All
            </Link>

          </div>

          <div className="space-y-3">

            {upcomingAssignments.length === 0 ? (

              <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-400">
                No pending assignments 🎉
              </div>

            ) : (

              upcomingAssignments
                .slice(0, 3)
                .map((item) => (

                  <AssignmentCard
                    key={item.id}
                    title={item.title}
                    subject={item.subject}
                    due={`${item.due_date || ''}${
                      item.due_time
                        ? `, ${item.due_time}`
                        : ''
                    }`}
                    priority={item.priority}
                    status={item.status}
                  />

                ))

            )}

          </div>

        </section>

      </div>

      {/* XP */}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

          <div className="flex items-center gap-3">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-yellow-50 text-2xl">
              ⭐
            </div>

            <div>

              <p className="text-sm text-slate-400">
                Current Level
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                Level 3
              </h2>

            </div>

          </div>

          <div className="w-full md:max-w-md">

            <div className="mb-2 flex justify-between gap-3 text-sm">

              <span className="font-medium text-slate-600">
                XP Progress
              </span>

              <span className="font-semibold text-slate-800">
                250 / 500 XP
              </span>

            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">

              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{
                  width: '50%',
                }}
              />

            </div>

            <p className="mt-2 text-xs text-slate-400">
              250 XP until Level 4 🚀
            </p>

          </div>

        </div>

      </section>

    </div>
  )
}

export default Dashboard