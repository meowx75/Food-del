import { useEffect, useState } from 'react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

const WEEK_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

function Calendar() {
  const [currentDate, setCurrentDate] = useState(
    new Date()
  )

  const [assignments, setAssignments] = useState([])
  const [schedule, setSchedule] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ==========================================
  // LOAD CALENDAR DATA
  // ==========================================

  const loadCalendarData = async () => {
    try {
      setLoading(true)
      setError('')

      // ========================================
      // GET ASSIGNMENTS
      // ========================================

      const assignmentsResponse = await fetch(
        `${API_URL}/api/assignments`
      )

      if (!assignmentsResponse.ok) {
        throw new Error(
          `Assignments: ${assignmentsResponse.status}`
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

      // ========================================
      // GET SCHEDULE
      // ========================================

      const scheduleResponse = await fetch(
        `${API_URL}/api/schedule`
      )

      if (!scheduleResponse.ok) {
        throw new Error(
          `Schedule: ${scheduleResponse.status}`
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

      // ========================================
      // SET DATA
      // ========================================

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
    } catch (err) {
      console.error(
        'Calendar loading error:',
        err
      )

      setError(
        err?.message ||
          'ไม่สามารถโหลดข้อมูล Calendar ได้'
      )
    } finally {
      setLoading(false)
    }
  }

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCalendarData()
    }, 0)

    return () => {
      clearTimeout(timer)
    }
  }, [])

  // ==========================================
  // REFRESH WHEN DATA CHANGES
  // ==========================================

  useEffect(() => {
    const handleAssignmentsUpdated = () => {
      loadCalendarData()
    }

    const handleScheduleUpdated = () => {
      loadCalendarData()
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

  // ==========================================
  // DATE INFORMATION
  // ==========================================

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const monthName = currentDate.toLocaleString(
    'en-US',
    {
      month: 'long',
      year: 'numeric',
    }
  )

  const firstDay = new Date(
    year,
    month,
    1
  ).getDay()

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate()

  // ==========================================
  // CREATE CALENDAR DAYS
  // ==========================================

  const calendarDays = []

  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null)
  }

  for (
    let day = 1;
    day <= daysInMonth;
    day++
  ) {
    calendarDays.push(day)
  }

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (day) => {
    if (!day) {
      return ''
    }

    return `${year}-${String(
      month + 1
    ).padStart(2, '0')}-${String(
      day
    ).padStart(2, '0')}`
  }

  // ==========================================
  // GET ASSIGNMENTS FOR DAY
  // ==========================================

  const getAssignmentsForDay = (day) => {
    if (!day) {
      return []
    }

    const dateString = formatDate(day)

    return assignments.filter(
      (item) =>
        item.due_date === dateString
    )
  }

  // ==========================================
  // GET SCHEDULE FOR DAY
  // ==========================================

  const getScheduleForDay = (day) => {
    if (!day) {
      return []
    }

    const date = new Date(
      year,
      month,
      day
    )

    const dayName = WEEK_DAYS[
      date.getDay()
    ]

    return schedule.filter(
      (item) =>
        item.day?.toLowerCase() ===
        dayName.toLowerCase()
    )
  }

  // ==========================================
  // TODAY
  // ==========================================

  const today = new Date()

  const isToday = (day) => {
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    )
  }

  // ==========================================
  // CURRENT MONTH ASSIGNMENTS
  // ==========================================

  const monthAssignments = assignments
  .filter((item) => {
    if (!item.due_date) {
      return false
    }

    const date = new Date(
      `${item.due_date}T00:00:00`
    )

    return (
      date.getFullYear() === year &&
      date.getMonth() === month
    )
  })
  .sort((a, b) => {
    const dateA = new Date(
      `${a.due_date}T${
        a.due_time || '23:59'
      }`
    )

    const dateB = new Date(
      `${b.due_date}T${
        b.due_time || '23:59'
      }`
    )

    return dateA - dateB
  })

  // ==========================================
  // MONTH NAVIGATION
  // ==========================================

  const previousMonth = () => {
    setCurrentDate(
      new Date(
        year,
        month - 1,
        1
      )
    )
  }

  const nextMonth = () => {
    setCurrentDate(
      new Date(
        year,
        month + 1,
        1
      )
    )
  }

  const goToday = () => {
    setCurrentDate(new Date())
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="mx-auto w-full max-w-7xl">

      {/* ======================================
          HEADER
      ======================================= */}

      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">

        <div className="min-w-0">

          <p className="text-sm font-medium text-blue-600">
            Schedule & Deadlines
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Calendar 📅
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View your classes and assignment deadlines.
          </p>

        </div>

        {/* MONTH NAVIGATION */}

        <div className="flex w-full items-center gap-2 sm:w-auto">

          <button
            type="button"
            onClick={previousMonth}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm hover:bg-slate-50 sm:flex-none"
          >
            ←
          </button>

          <button
            type="button"
            onClick={goToday}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm hover:bg-slate-50 sm:flex-none"
          >
            Today
          </button>

          <button
            type="button"
            onClick={nextMonth}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm hover:bg-slate-50 sm:flex-none"
          >
            →
          </button>

        </div>

      </div>

      {/* ======================================
          ERROR
      ======================================= */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">

          <p className="font-semibold">
            Calendar ไม่สามารถโหลดข้อมูลได้
          </p>

          <p className="mt-1">
            {error}
          </p>

        </div>
      )}

      {/* ======================================
          LOADING
      ======================================= */}

      {loading && (
        <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-600">
          Loading calendar...
        </div>
      )}

      {/* ======================================
          CALENDAR
      ======================================= */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* MONTH TITLE */}

        <div className="border-b border-slate-200 p-4 sm:p-5">

          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            {monthName}
          </h2>

        </div>

        {/* HORIZONTAL SCROLL */}

        <div className="overflow-x-auto">

          <div className="min-w-[700px]">

            {/* WEEK HEADER */}

            <div className="grid grid-cols-7 border-b border-slate-200">

              {[
                'Sun',
                'Mon',
                'Tue',
                'Wed',
                'Thu',
                'Fri',
                'Sat',
              ].map((dayName) => (
                <div
                  key={dayName}
                  className="p-2 text-center text-[10px] font-semibold text-slate-400 sm:p-3 sm:text-xs"
                >
                  {dayName}
                </div>
              ))}

            </div>

            {/* CALENDAR DAYS */}

            <div className="grid grid-cols-7">

              {calendarDays.map(
                (day, index) => {

                  const dayAssignments =
                    getAssignmentsForDay(day)

                  const daySchedule =
                    getScheduleForDay(day)

                  return (
                    <div
                      key={index}
                      className="min-h-20 min-w-0 border-b border-r border-slate-100 p-1 sm:min-h-28 sm:p-2"
                    >

                      {day && (
                        <>

                          {/* DAY NUMBER */}

                          <div
                            className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold sm:h-7 sm:w-7 ${
                              isToday(day)
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-600'
                            }`}
                          >
                            {day}
                          </div>

                          {/* SCHEDULE */}

                          <div className="space-y-1">

                            {daySchedule
                              .slice(0, 2)
                              .map((item) => (
                                <div
                                  key={`schedule-${item.id}`}
                                  className="min-w-0 truncate rounded-md bg-blue-50 px-1.5 py-1 text-[9px] text-blue-600 sm:text-[10px]"
                                  title={`${item.time} - ${item.subject}`}
                                >
                                  <p className="truncate font-semibold">
                                    {item.subject}
                                  </p>

                                  <p className="truncate text-[8px] text-blue-400 sm:text-[9px]">
                                    {item.time}
                                  </p>
                                </div>
                              ))}

                            {daySchedule.length > 2 && (
                              <p className="text-[9px] text-slate-400">
                                +{daySchedule.length - 2} classes
                              </p>
                            )}

                          </div>

                          {/* ASSIGNMENTS */}

                          <div className="mt-1 space-y-1">

                            {dayAssignments
                              .slice(0, 2)
                              .map(
                                (assignment) => (
                                  <div
                                    key={`assignment-${assignment.id}`}
                                    className="min-w-0 truncate rounded-md bg-purple-50 px-1.5 py-1 text-[9px] text-purple-600 sm:text-[10px]"
                                    title={
                                      assignment.title
                                    }
                                  >
                                    {assignment.title}
                                  </div>
                                )
                              )}

                            {dayAssignments.length > 2 && (
                              <p className="text-[9px] text-slate-400">
                                +{dayAssignments.length - 2} more
                              </p>
                            )}

                          </div>

                        </>
                      )}

                    </div>
                  )
                }
              )}

            </div>

          </div>

        </div>

      </section>

      {/* ======================================
          THIS MONTH
      ======================================= */}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        <div className="mb-5">

          <h2 className="text-lg font-bold text-slate-900">
            This Month
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Assignment deadlines
          </p>

        </div>

        {monthAssignments.length === 0 ? (

          <p className="py-6 text-center text-sm text-slate-400">
            No assignments this month.
          </p>

        ) : (

          <div className="space-y-3">

            {monthAssignments.map(
              (assignment) => (

                <div
                  key={assignment.id}
                  className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                >

                  <div className="min-w-0">

                    <p className="break-words font-semibold text-slate-800">
                      {assignment.title}
                    </p>

                    <p className="mt-1 break-words text-sm text-slate-400">
                      {assignment.subject}
                    </p>

                    {assignment.description && (
                      <p className="mt-2 break-words text-sm text-slate-500">
                        {assignment.description}
                      </p>
                    )}

                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-600">
                      📅 {assignment.due_date}
                    </span>

                    {assignment.due_time && (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                        ⏰ {assignment.due_time}
                      </span>
                    )}

                    {assignment.priority && (
                      <span className="rounded-full bg-purple-50 px-3 py-1 text-purple-600">
                        {assignment.priority}
                      </span>
                    )}

                    <span
                      className={`rounded-full px-3 py-1 ${
                        assignment.status?.toLowerCase() ===
                        'completed'
                          ? 'bg-green-50 text-green-600'
                          : 'bg-yellow-50 text-yellow-600'
                      }`}
                    >
                      {assignment.status?.toLowerCase() ===
                      'completed'
                        ? 'Completed'
                        : 'Pending'}
                    </span>

                  </div>

                </div>

              )
            )}

          </div>

        )}

      </section>

      {/* ======================================
          WEEKLY CLASSES
      ======================================= */}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        <div className="mb-5">

          <h2 className="text-lg font-bold text-slate-900">
            Weekly Classes
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Your schedule
          </p>

        </div>

        {schedule.length === 0 ? (

          <p className="py-6 text-center text-sm text-slate-400">
            No classes scheduled.
          </p>

        ) : (

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

            {schedule.map((item) => (

              <div
                key={item.id}
                className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 p-4"
              >

                <div className="flex items-start justify-between gap-3">

                  <div className="min-w-0">

                    <p className="truncate text-sm font-semibold text-slate-800">
                      {item.subject}
                    </p>

                    <p className="mt-1 text-xs font-medium text-blue-600">
                      {item.day}
                    </p>

                  </div>

                  <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-600">
                    {item.time}
                  </span>

                </div>

                {item.teacher && (
                  <p className="mt-3 text-xs text-slate-500">
                    👨‍🏫 {item.teacher}
                  </p>
                )}

                {item.room && (
                  <p className="mt-1 text-xs text-slate-500">
                    📍 {item.room}
                  </p>
                )}

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  )
}

export default Calendar