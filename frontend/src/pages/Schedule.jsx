import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL

const EMPTY_FORM = {
  day: 'Monday',
  time: '',
  subject: '',
  teacher: '',
  room: '',
  color: 'blue',
}

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

function Schedule() {
  const [schedule, setSchedule] = useState([])

  const [showForm, setShowForm] = useState(false)

  const [loading, setLoading] = useState(true)

  const [submitting, setSubmitting] =
    useState(false)

  const [error, setError] = useState('')

  const [editingId, setEditingId] =
    useState(null)

  const [form, setForm] =
    useState(EMPTY_FORM)

  // =========================================
  // GET SCHEDULE
  // =========================================

  // =========================================
// GET SCHEDULE
// =========================================

const loadSchedule = async () => {
  try {
    setLoading(true)
    setError('')

    const response = await fetch(
      `${API_URL}/api/schedule`
    )

    if (!response.ok) {
      throw new Error(
        `Server error: ${response.status}`
      )
    }

    const result = await response.json()

    if (!result.success) {
      throw new Error(
        result.message ||
          'Failed to load schedule'
      )
    }

    setSchedule(
      Array.isArray(result.data)
        ? result.data
        : []
    )
  } catch (error) {
    console.error(
      'Failed to load schedule:',
      error
    )

    setError(
      'ไม่สามารถโหลดตารางเรียนได้'
    )

    setSchedule([])
  } finally {
    setLoading(false)
  }
}

// =========================================
// INITIAL LOAD
// =========================================

useEffect(() => {
  const timer = setTimeout(() => {
    loadSchedule()
  }, 0)

  return () => {
    clearTimeout(timer)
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
  // OPEN ADD FORM
  // =========================================

  const handleAddClick = () => {
    setEditingId(null)

    setForm(EMPTY_FORM)

    setShowForm(true)

    setError('')
  }

  // =========================================
  // OPEN EDIT FORM
  // =========================================

  const handleEdit = (item) => {
    setEditingId(item.id)

    setForm({
      day: item.day || 'Monday',
      time: item.time || '',
      subject: item.subject || '',
      teacher: item.teacher || '',
      room: item.room || '',
      color: item.color || 'blue',
    })

    setShowForm(true)

    setError('')
  }

  // =========================================
  // CLOSE FORM
  // =========================================

  const handleCancel = () => {
    setShowForm(false)

    setEditingId(null)

    setForm(EMPTY_FORM)
  }

  // =========================================
  // CREATE / UPDATE
  // =========================================

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.day) {
      alert('กรุณาเลือกวัน')
      return
    }

    if (!form.time.trim()) {
      alert('กรุณาใส่เวลา')
      return
    }

    if (!form.subject.trim()) {
      alert('กรุณาใส่วิชา')
      return
    }

    try {
      setSubmitting(true)

      setError('')

      const isEditing =
        editingId !== null

      const url = isEditing
        ? `${API_URL}/api/schedule/${editingId}`
        : `${API_URL}/api/schedule`

      const method = isEditing
        ? 'PUT'
        : 'POST'

      const response = await fetch(
        url,
        {
          method,

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            day: form.day,
            time: form.time.trim(),
            subject:
              form.subject.trim(),
            teacher:
              form.teacher.trim() || null,
            room:
              form.room.trim() || null,
            color: form.color || null,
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
            'Failed to save schedule'
        )
      }

      if (isEditing) {
        setSchedule((previous) =>
          previous.map((item) =>
            item.id === editingId
              ? result.data
              : item
          )
        )

        alert(
          'แก้ไขตารางเรียนเรียบร้อยแล้ว'
        )
      } else {
        setSchedule((previous) => [
          ...previous,
          result.data,
        ])

        alert(
          'เพิ่มตารางเรียนเรียบร้อยแล้ว'
        )
      }

      handleCancel()
    } catch (error) {
      console.error(
        'Failed to save schedule:',
        error
      )

      setError(
        `ไม่สามารถ${
          editingId !== null
            ? 'แก้ไข'
            : 'เพิ่ม'
        }ตารางเรียนได้: ${
          error.message
        }`
      )
    } finally {
      setSubmitting(false)
    }
  }

  // =========================================
  // DELETE
  // =========================================

  const handleDelete = async (id) => {
    const confirmed =
      window.confirm(
        'คุณต้องการลบตารางเรียนนี้หรือไม่?'
      )

    if (!confirmed) {
      return
    }

    try {
      setError('')

      const response = await fetch(
        `${API_URL}/api/schedule/${id}`,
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
            'Failed to delete schedule'
        )
      }

      setSchedule((previous) =>
        previous.filter(
          (item) => item.id !== id
        )
      )

      alert(
        'ลบตารางเรียนเรียบร้อยแล้ว'
      )
    } catch (error) {
      console.error(
        'Failed to delete schedule:',
        error
      )

      setError(
        `ไม่สามารถลบตารางเรียนได้: ${
          error.message
        }`
      )
    }
  }

  // =========================================
  // SORT
  // =========================================

  const sortedSchedule = [
    ...schedule,
  ].sort((a, b) => {
    const dayA =
      DAYS.indexOf(a.day)

    const dayB =
      DAYS.indexOf(b.day)

    if (dayA !== dayB) {
      return dayA - dayB
    }

    return String(a.time || '').localeCompare(
      String(b.time || '')
    )
  })

  // =========================================
  // UI
  // =========================================

  return (
    <div className="mx-auto w-full max-w-7xl">

      {/* Header */}

      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">

        <div className="min-w-0">

          <p className="text-sm font-medium text-blue-600">
            Class Schedule
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Schedule 📚
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your weekly class schedule.
          </p>

        </div>

        <button
          type="button"
          onClick={handleAddClick}
          className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
        >
          + Add Class
        </button>

      </div>

      {/* Error */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Form */}

      {showForm && (
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

          <h2 className="mb-5 text-lg font-bold text-slate-900">
            {editingId !== null
              ? 'Edit Class'
              : 'Add Class'}
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >

            {/* Day */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Day
              </label>

              <select
                name="day"
                value={form.day}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {DAYS.map((day) => (
                  <option
                    key={day}
                    value={day}
                  >
                    {day}
                  </option>
                ))}
              </select>

            </div>

            {/* Time */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Time
              </label>

              <input
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* Teacher */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Teacher
              </label>

              <input
                type="text"
                name="teacher"
                value={form.teacher}
                onChange={handleChange}
                placeholder="Teacher name"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* Room */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Room
              </label>

              <input
                type="text"
                name="room"
                value={form.room}
                onChange={handleChange}
                placeholder="Room 301"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* Color */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Color
              </label>

              <select
                name="color"
                value={form.color}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="blue">
                  Blue
                </option>

                <option value="green">
                  Green
                </option>

                <option value="purple">
                  Purple
                </option>

                <option value="orange">
                  Orange
                </option>

                <option value="red">
                  Red
                </option>
              </select>

            </div>

            {/* Buttons */}

            <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row lg:col-span-3">

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {submitting
                  ? 'Saving...'
                  : editingId !== null
                  ? 'Save Changes'
                  : 'Add Class'}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                className="w-full rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-600 hover:bg-slate-50 sm:w-auto"
              >
                Cancel
              </button>

            </div>

          </form>

        </div>
      )}

      {/* Loading */}

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="text-3xl">
            ⏳
          </div>

          <p className="mt-3 text-sm text-slate-500">
            Loading schedule...
          </p>
        </div>
      )}

      {/* Empty */}

      {!loading &&
        sortedSchedule.length ===
          0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">

            <div className="text-4xl">
              📚
            </div>

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              No classes yet
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Add your first class to build your schedule.
            </p>

            <button
              type="button"
              onClick={handleAddClick}
              className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              + Add Class
            </button>

          </div>
        )}

      {/* Schedule List */}

      {!loading &&
        sortedSchedule.length >
          0 && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {sortedSchedule.map(
              (item) => (
                <div
                  key={item.id}
                  className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">

                      <p className="text-sm font-medium text-blue-600">
                        {item.day}
                      </p>

                      <h2 className="mt-1 break-words text-lg font-bold text-slate-900">
                        {item.subject}
                      </h2>

                    </div>

                    <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                      {item.time}
                    </span>

                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-500">

                    {item.teacher && (
                      <p className="break-words">
                        👨‍🏫 {item.teacher}
                      </p>
                    )}

                    {item.room && (
                      <p className="break-words">
                        🏫 {item.room}
                      </p>
                    )}

                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">

                    <button
                      type="button"
                      onClick={() =>
                        handleEdit(item)
                      }
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(item.id)
                      }
                      className="rounded-lg px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50"
                    >
                      Delete
                    </button>

                  </div>

                </div>
              )
            )}

          </div>
        )}

    </div>
  )
}

export default Schedule