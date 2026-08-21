import { useEffect, useMemo, useState } from 'react'

const API_URL = ''

const EMPTY_FORM = {
  title: '',
  subject: '',
  description: '',
  due_date: '',
  due_time: '',
  priority: 'medium',
}

function Assignments() {
  const [assignments, setAssignments] = useState([])

  const [showForm, setShowForm] = useState(false)

  const [loading, setLoading] = useState(true)

  const [submitting, setSubmitting] =
    useState(false)

  const [error, setError] = useState('')

  const [form, setForm] =
    useState(EMPTY_FORM)

  // =========================================
  // GET ASSIGNMENTS
  // =========================================

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `${API_URL}/api/assignments`
        )

        if (!response.ok) {
          throw new Error(
            `Server error: ${response.status}`
          )
        }

        const result =
          await response.json()

        if (!result.success) {
          throw new Error(
            result.message ||
              'Failed to load assignments'
          )
        }

        if (!cancelled) {
          setAssignments(
            Array.isArray(result.data)
              ? result.data
              : []
          )
        }
      } catch (error) {
        console.error(
          'Failed to load assignments:',
          error
        )

        if (!cancelled) {
          setError(
            'ไม่สามารถโหลดข้อมูลการบ้านได้'
          )

          setAssignments([])
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  // =========================================
  // FORM CHANGE
  // =========================================

  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // =========================================
  // POST ASSIGNMENT
  // =========================================

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.title.trim()) {
      alert('กรุณาใส่ชื่อการบ้าน')
      return
    }

    if (!form.subject.trim()) {
      alert('กรุณาใส่วิชา')
      return
    }

    try {
      setSubmitting(true)
      setError('')

      const response = await fetch(
        `${API_URL}/api/assignments`,
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            title: form.title.trim(),

            subject:
              form.subject.trim(),

            description:
              form.description.trim(),

            due_date:
              form.due_date || null,

            due_time:
              form.due_time || null,

            priority:
              form.priority,

            status: 'pending',

            user_id: null,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(
          `Server error: ${response.status}`
        )
      }

      const result =
        await response.json()

      if (!result.success) {
        throw new Error(
          result.message ||
            'Failed to create assignment'
        )
      }

      setAssignments((previous) => [
        ...previous,
        result.data,
      ])

      setForm(EMPTY_FORM)

      setShowForm(false)

      alert(
        'เพิ่มการบ้านเรียบร้อยแล้ว'
      )
    } catch (error) {
      console.error(
        'Failed to create assignment:',
        error
      )

      setError(
        'ไม่สามารถเพิ่มการบ้านได้'
      )

      alert(
        'ไม่สามารถเพิ่มการบ้านได้'
      )
    } finally {
      setSubmitting(false)
    }
  }

  // =========================================
  // UPDATE STATUS
  // =========================================

  const handleToggleComplete = async (
    assignment
  ) => {
    const currentStatus =
      assignment.status?.toLowerCase()

    const nextStatus =
      currentStatus === 'completed'
        ? 'pending'
        : 'completed'

    try {
      setError('')

      const response = await fetch(
        `${API_URL}/api/assignments/${assignment.id}`,
        {
          method: 'PUT',

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            status: nextStatus,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(
          `Server error: ${response.status}`
        )
      }

      const result =
        await response.json()

      if (!result.success) {
        throw new Error(
          result.message ||
            'Failed to update assignment'
        )
      }

      setAssignments((previous) =>
        previous.map((item) =>
          item.id === assignment.id
            ? {
                ...item,
                ...(result.data || {}),
                status: nextStatus,
              }
            : item
        )
      )
    } catch (error) {
      console.error(
        'Failed to update assignment:',
        error
      )

      setError(
        'ไม่สามารถเปลี่ยนสถานะการบ้านได้'
      )

      alert(
        'ไม่สามารถเปลี่ยนสถานะการบ้านได้'
      )
    }
  }

  // =========================================
  // DELETE ASSIGNMENT
  // =========================================

  const handleDelete = async (
    id
  ) => {
    const confirmed =
      window.confirm(
        'คุณต้องการลบการบ้านนี้หรือไม่?'
      )

    if (!confirmed) {
      return
    }

    try {
      setError('')

      const response = await fetch(
        `${API_URL}/api/assignments/${id}`,
        {
          method: 'DELETE',
        }
      )

      if (!response.ok) {
        throw new Error(
          `Server error: ${response.status}`
        )
      }

      const result =
        await response.json()

      if (!result.success) {
        throw new Error(
          result.message ||
            'Failed to delete assignment'
        )
      }

      setAssignments((previous) =>
        previous.filter(
          (item) => item.id !== id
        )
      )
    } catch (error) {
      console.error(
        'Failed to delete assignment:',
        error
      )

      setError(
        'ไม่สามารถลบการบ้านได้'
      )

      alert(
        'ไม่สามารถลบการบ้านได้'
      )
    }
  }

  // =========================================
  // SORT
  // =========================================

  const sortedAssignments =
    useMemo(() => {
      return [...assignments].sort(
        (a, b) => {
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
        }
      )
    }, [assignments])

  // =========================================
  // UI
  // =========================================

  return (
    <div className="mx-auto w-full max-w-7xl">

      {/* ================================ */}
      {/* HEADER */}
      {/* ================================ */}

      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">

        <div className="min-w-0">

          <p className="text-sm font-medium text-blue-600">
            Assignment Manager
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Assignments 📝
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your homework and deadlines.
          </p>

        </div>

        <button
          type="button"
          onClick={() =>
            setShowForm(
              (previous) => !previous
            )
          }
          className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
        >
          {showForm
            ? 'Close'
            : '+ Add Assignment'}
        </button>

      </div>

      {/* ================================ */}
      {/* ERROR */}
      {/* ================================ */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* ================================ */}
      {/* FORM */}
      {/* ================================ */}

      {showForm && (
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

          <h2 className="mb-5 text-lg font-bold text-slate-900">
            Add Assignment
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >

            {/* Title */}

            <div className="sm:col-span-2 lg:col-span-3">

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Assignment
              </label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Programming Homework"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* Subject */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Subject
              </label>

              <input
                type="text"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="Programming"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* Date */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Due Date
              </label>

              <input
                type="date"
                name="due_date"
                value={form.due_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* Time */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Due Time
              </label>

              <input
                type="time"
                name="due_time"
                value={form.due_time}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* Priority */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Priority
              </label>

              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="low">
                  Low
                </option>

                <option value="medium">
                  Medium
                </option>

                <option value="high">
                  High
                </option>
              </select>

            </div>

            {/* Description */}

            <div className="sm:col-span-2 lg:col-span-3">

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Complete chapter 5"
                rows={4}
                className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* Buttons */}

            <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row lg:col-span-3">

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {submitting
                  ? 'Adding...'
                  : 'Add Assignment'}
              </button>

              <button
                type="button"
                onClick={() =>
                  setShowForm(false)
                }
                className="w-full rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-50 sm:w-auto"
              >
                Cancel
              </button>

            </div>

          </form>

        </div>
      )}

      {/* ================================ */}
      {/* LOADING */}
      {/* ================================ */}

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <div className="text-3xl">
            ⏳
          </div>

          <p className="mt-3 text-sm text-slate-500">
            Loading assignments...
          </p>

        </div>
      )}

      {/* ================================ */}
      {/* EMPTY */}
      {/* ================================ */}

      {!loading &&
        sortedAssignments.length ===
          0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">

            <div className="text-4xl">
              📝
            </div>

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              No assignments yet
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Add your first assignment
              to start tracking it.
            </p>

            <button
              type="button"
              onClick={() =>
                setShowForm(true)
              }
              className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              + Add Assignment
            </button>

          </div>
        )}

      {/* ================================ */}
      {/* ASSIGNMENT LIST */}
      {/* ================================ */}

      {!loading &&
        sortedAssignments.length >
          0 && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {sortedAssignments.map(
              (assignment) => {
                const completed =
                  assignment.status?.toLowerCase() ===
                  'completed'

                return (
                  <div
                    key={assignment.id}
                    className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                  >

                    <div className="flex min-w-0 gap-3">

                      {/* Complete */}

                      <button
                        type="button"
                        onClick={() =>
                          handleToggleComplete(
                            assignment
                          )
                        }
                        className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs transition ${
                          completed
                            ? 'border-green-500 bg-green-500 text-white'
                            : 'border-slate-300 hover:border-blue-500'
                        }`}
                        aria-label={
                          completed
                            ? 'Mark as pending'
                            : 'Mark as completed'
                        }
                      >
                        {completed
                          ? '✓'
                          : ''}
                      </button>

                      {/* Content */}

                      <div className="min-w-0 flex-1">

                        <div className="flex flex-col gap-3">

                          <div className="min-w-0">

                            <h2
                              className={`break-words font-semibold ${
                                completed
                                  ? 'text-slate-400 line-through'
                                  : 'text-slate-900'
                              }`}
                            >
                              {assignment.title}
                            </h2>

                            <p className="mt-1 break-words text-sm text-slate-500">
                              {assignment.subject}
                            </p>

                          </div>

                          {/* Delete */}

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(
                                assignment.id
                              )
                            }
                            className="self-start text-sm font-medium text-red-400 transition hover:text-red-600"
                          >
                            Delete
                          </button>

                        </div>

                        {/* Description */}

                        {assignment.description && (
                          <p className="mt-3 break-words text-sm leading-6 text-slate-600">
                            {
                              assignment.description
                            }
                          </p>
                        )}

                        {/* Metadata */}

                        <div className="mt-4 flex flex-wrap gap-2 text-xs">

                          {assignment.due_date && (
                            <span className="max-w-full break-all rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                              📅{' '}
                              {
                                assignment.due_date
                              }
                            </span>
                          )}

                          {assignment.due_time && (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                              ⏰{' '}
                              {
                                assignment.due_time
                              }
                            </span>
                          )}

                          {assignment.priority && (
                            <span
                              className={`rounded-full px-3 py-1 ${
                                assignment.priority?.toLowerCase() ===
                                'high'
                                  ? 'bg-red-50 text-red-600'
                                  : assignment.priority?.toLowerCase() ===
                                    'medium'
                                  ? 'bg-purple-50 text-purple-600'
                                  : 'bg-green-50 text-green-600'
                              }`}
                            >
                              {assignment.priority}
                            </span>
                          )}

                          <span
                            className={`rounded-full px-3 py-1 ${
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

                      </div>

                    </div>

                  </div>
                )
              }
            )}

          </div>
        )}

    </div>
  )
}

export default Assignments