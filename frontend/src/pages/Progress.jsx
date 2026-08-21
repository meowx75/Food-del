import { useEffect, useMemo, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL

function Progress() {
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // =================================
  // LOAD ASSIGNMENTS
  // =================================

  useEffect(() => {
    let cancelled = false

    const loadAssignments = async () => {
      try {
        if (!cancelled) {
          setLoading(true)
          setError('')
        }

        const response = await fetch(
          `${API_URL}/api/assignments`
        )

        if (!response.ok) {
          throw new Error(
            `Assignments API error: ${response.status}`
          )
        }

        const result = await response.json()

        if (!result.success) {
          throw new Error(
            result.message ||
              'Assignments API failed'
          )
        }

        if (!cancelled) {
          setAssignments(
            Array.isArray(result.data)
              ? result.data
              : []
          )
        }
      } catch (err) {
        console.error(
          'Progress loading error:',
          err
        )

        if (!cancelled) {
          setError(
            err.message ||
              'ไม่สามารถโหลดข้อมูล Progress ได้'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadAssignments()

    return () => {
      cancelled = true
    }
  }, [])

  // =================================
  // REFRESH WHEN ASSIGNMENTS CHANGE
  // =================================

  useEffect(() => {
    const refreshProgress = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/assignments`
        )

        if (!response.ok) {
          return
        }

        const result = await response.json()

        if (result.success) {
          setAssignments(
            Array.isArray(result.data)
              ? result.data
              : []
          )
        }
      } catch (err) {
        console.error(
          'Progress refresh error:',
          err
        )
      }
    }

    const handleAssignmentsUpdated = () => {
      refreshProgress()
    }

    window.addEventListener(
      'assignmentsUpdated',
      handleAssignmentsUpdated
    )

    return () => {
      window.removeEventListener(
        'assignmentsUpdated',
        handleAssignmentsUpdated
      )
    }
  }, [])

  // =================================
  // STATISTICS
  // =================================

  const totalAssignments =
    assignments.length

  const completedAssignments =
    assignments.filter(
      (item) =>
        item.status?.toLowerCase() ===
        'completed'
    ).length

  const pendingAssignments =
    assignments.filter(
      (item) =>
        item.status?.toLowerCase() !==
        'completed'
    ).length

  const progressPercentage =
    totalAssignments === 0
      ? 0
      : Math.round(
          (completedAssignments /
            totalAssignments) *
            100
        )

  // =================================
  // PRIORITY STATISTICS
  // =================================

  const priorityStats = useMemo(() => {
    const high = assignments.filter(
      (item) =>
        item.priority?.toLowerCase() ===
        'high'
    ).length

    const medium = assignments.filter(
      (item) =>
        item.priority?.toLowerCase() ===
        'medium'
    ).length

    const low = assignments.filter(
      (item) =>
        item.priority?.toLowerCase() ===
        'low'
    ).length

    return {
      high,
      medium,
      low,
    }
  }, [assignments])

  // =================================
  // UI
  // =================================

  return (
    <div className="mx-auto w-full max-w-7xl">

      {/* HEADER */}

      <div className="mb-6 sm:mb-8">

        <p className="text-sm font-medium text-blue-600">
          Study Progress
        </p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Progress 📊
        </h1>

        <p className="mt-2 text-sm text-slate-500 sm:text-base">
          Track your assignment completion progress.
        </p>

      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">

          <p className="font-semibold">
            Progress ไม่สามารถโหลดข้อมูลได้
          </p>

          <p className="mt-1">
            {error}
          </p>

        </div>
      )}

      {/* LOADING */}

      {loading && (
        <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-600">
          Loading progress...
        </div>
      )}

      {/* OVERVIEW CARDS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* TOTAL */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-slate-400">
                Total Assignments
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-900">
                {totalAssignments}
              </p>

            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
              📝
            </div>

          </div>

        </div>

        {/* COMPLETED */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-slate-400">
                Completed
              </p>

              <p className="mt-2 text-3xl font-bold text-green-600">
                {completedAssignments}
              </p>

            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-2xl">
              ✅
            </div>

          </div>

        </div>

        {/* PENDING */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-slate-400">
                Pending
              </p>

              <p className="mt-2 text-3xl font-bold text-yellow-600">
                {pendingAssignments}
              </p>

            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-50 text-2xl">
              ⏰
            </div>

          </div>

        </div>

        {/* COMPLETION */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-slate-400">
                Completion
              </p>

              <p className="mt-2 text-3xl font-bold text-purple-600">
                {progressPercentage}%
              </p>

            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-2xl">
              📈
            </div>

          </div>

        </div>

      </div>

      {/* PROGRESS BAR */}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <h2 className="text-lg font-bold text-slate-900">
              Overall Progress
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Your assignment completion rate
            </p>

          </div>

          <span className="text-2xl font-bold text-blue-600">
            {progressPercentage}%
          </span>

        </div>

        <div className="h-4 overflow-hidden rounded-full bg-slate-100">

          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-500"
            style={{
              width: `${progressPercentage}%`,
            }}
          />

        </div>

        <p className="mt-3 text-sm text-slate-400">
          {completedAssignments} of{' '}
          {totalAssignments} assignments completed
        </p>

      </section>

      {/* PRIORITY */}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-5">

          <h2 className="text-lg font-bold text-slate-900">
            Assignment Priority
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Breakdown by priority level
          </p>

        </div>

        <div className="grid gap-4 sm:grid-cols-3">

          {/* HIGH */}

          <div className="rounded-xl bg-red-50 p-4">

            <div className="flex items-center justify-between">

              <span className="text-sm font-semibold text-red-600">
                High
              </span>

              <span className="text-2xl font-bold text-red-600">
                {priorityStats.high}
              </span>

            </div>

          </div>

          {/* MEDIUM */}

          <div className="rounded-xl bg-yellow-50 p-4">

            <div className="flex items-center justify-between">

              <span className="text-sm font-semibold text-yellow-600">
                Medium
              </span>

              <span className="text-2xl font-bold text-yellow-600">
                {priorityStats.medium}
              </span>

            </div>

          </div>

          {/* LOW */}

          <div className="rounded-xl bg-green-50 p-4">

            <div className="flex items-center justify-between">

              <span className="text-sm font-semibold text-green-600">
                Low
              </span>

              <span className="text-2xl font-bold text-green-600">
                {priorityStats.low}
              </span>

            </div>

          </div>

        </div>

      </section>

      {/* ASSIGNMENT STATUS */}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-5">

          <h2 className="text-lg font-bold text-slate-900">
            Assignment Status
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Current assignment overview
          </p>

        </div>

        {assignments.length === 0 ? (

          <div className="rounded-xl bg-slate-50 p-8 text-center">

            <div className="text-3xl">
              📚
            </div>

            <p className="mt-3 text-sm font-medium text-slate-600">
              No assignments yet
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Add assignments to start tracking your progress.
            </p>

          </div>

        ) : (

          <div className="space-y-3">

            {assignments.map((assignment) => {

              const completed =
                assignment.status?.toLowerCase() ===
                'completed'

              return (
                <div
                  key={assignment.id}
                  className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 p-4"
                >

                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      completed
                        ? 'bg-green-50 text-green-600'
                        : 'bg-yellow-50 text-yellow-600'
                    }`}
                  >
                    {completed ? '✓' : '○'}
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="break-words font-semibold text-slate-800">
                      {assignment.title}
                    </p>

                    <p className="mt-1 break-words text-sm text-slate-400">
                      {assignment.subject || 'No subject'}
                    </p>

                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      completed
                        ? 'bg-green-50 text-green-600'
                        : 'bg-yellow-50 text-yellow-600'
                    }`}
                  >
                    {completed
                      ? 'Completed'
                      : 'Pending'}
                  </span>

                </div>
              )
            })}

          </div>

        )}

      </section>

    </div>
  )
}

export default Progress