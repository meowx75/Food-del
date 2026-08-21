const STORAGE_KEY = 'studymate_schedule'

const DEFAULT_SCHEDULE = [
  {
    id: 1,
    day: 'Monday',
    time: '08:00 - 09:00',
    subject: 'English',
    teacher: 'Mr. Smith',
    room: 'Room 401',
    color: 'bg-blue-500',
  },
  {
    id: 2,
    day: 'Monday',
    time: '10:00 - 11:00',
    subject: 'Programming',
    teacher: 'Mr. James',
    room: 'Room 302',
    color: 'bg-purple-500',
  },
  {
    id: 3,
    day: 'Tuesday',
    time: '09:00 - 10:00',
    subject: 'Mathematics',
    teacher: 'Mrs. Anna',
    room: 'Room 205',
    color: 'bg-green-500',
  },
  {
    id: 4,
    day: 'Wednesday',
    time: '13:00 - 14:00',
    subject: 'Computer Science',
    teacher: 'Mr. David',
    room: 'Lab 02',
    color: 'bg-orange-500',
  },
]

export const getSchedule = () => {
  try {
    const data = localStorage.getItem(
      STORAGE_KEY
    )

    if (!data) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(DEFAULT_SCHEDULE)
      )

      return DEFAULT_SCHEDULE
    }

    const parsed = JSON.parse(data)

    if (!Array.isArray(parsed)) {
      return DEFAULT_SCHEDULE
    }

    return parsed
  } catch (error) {
    console.error(
      'Failed to load schedule:',
      error
    )

    return DEFAULT_SCHEDULE
  }
}

export const saveSchedule = (schedule) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(schedule)
    )

    window.dispatchEvent(
      new Event('scheduleUpdated')
    )
  } catch (error) {
    console.error(
      'Failed to save schedule:',
      error
    )
  }
}

export const addClass = (classItem) => {
  const schedule = getSchedule()

  const newClass = {
    ...classItem,
    id: Date.now(),
  }

  const updatedSchedule = [
    ...schedule,
    newClass,
  ]

  saveSchedule(updatedSchedule)

  return newClass
}

export const deleteClass = (id) => {
  const schedule = getSchedule()

  const updatedSchedule =
    schedule.filter(
      (item) => item.id !== id
    )

  saveSchedule(updatedSchedule)
}