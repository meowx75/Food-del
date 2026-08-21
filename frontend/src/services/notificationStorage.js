
const STORAGE_KEY = 'studymate_notifications'

const DEFAULT_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Welcome to StudyMate',
    message: 'Your StudyMate account is ready to use.',
    time: new Date().toISOString(),
    icon: '👋',
    read: false,
  },
  {
    id: 2,
    title: 'Assignment Reminder',
    message: 'Check your assignments and upcoming deadlines.',
    time: new Date().toISOString(),
    icon: '📝',
    read: false,
  },
  {
    id: 3,
    title: 'Schedule',
    message: 'Your weekly class schedule is available.',
    time: new Date().toISOString(),
    icon: '📅',
    read: true,
  },
]

// ========================================
// GET NOTIFICATIONS
// ========================================

export function getNotifications() {
  try {
    const stored =
      localStorage.getItem(STORAGE_KEY)

    if (!stored) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(DEFAULT_NOTIFICATIONS)
      )

      return DEFAULT_NOTIFICATIONS
    }

    const parsed = JSON.parse(stored)

    return Array.isArray(parsed)
      ? parsed
      : DEFAULT_NOTIFICATIONS
  } catch (error) {
    console.error(
      'Failed to load notifications:',
      error
    )

    return DEFAULT_NOTIFICATIONS
  }
}

// ========================================
// SAVE NOTIFICATIONS
// ========================================

export function saveNotifications(
  notifications
) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(notifications)
    )

    window.dispatchEvent(
      new Event('notificationsUpdated')
    )

    return true
  } catch (error) {
    console.error(
      'Failed to save notifications:',
      error
    )

    return false
  }
}

// ========================================
// ADD NOTIFICATION
// ========================================

export function addNotification(
  notification
) {
  const notifications =
    getNotifications()

  const newNotification = {
    id: Date.now(),
    title:
      notification.title ||
      'Notification',
    message:
      notification.message || '',
    time:
      notification.time ||
      new Date().toISOString(),
    icon:
      notification.icon || '🔔',
    read: false,
  }

  const updated = [
    newNotification,
    ...notifications,
  ]

  saveNotifications(updated)

  return newNotification
}

// ========================================
// MARK AS READ
// ========================================

export function markNotificationAsRead(
  id
) {
  const notifications =
    getNotifications()

  const updated = notifications.map(
    (notification) =>
      notification.id === id
        ? {
            ...notification,
            read: true,
          }
        : notification
  )

  saveNotifications(updated)

  return updated
}

// ========================================
// MARK ALL AS READ
// ========================================

export function markAllNotificationsAsRead() {
  const notifications =
    getNotifications()

  const updated = notifications.map(
    (notification) => ({
      ...notification,
      read: true,
    })
  )

  saveNotifications(updated)

  return updated
}

// ========================================
// DELETE NOTIFICATION
// ========================================

export function deleteNotification(id) {
  const notifications =
    getNotifications()

  const updated = notifications.filter(
    (notification) =>
      notification.id !== id
  )

  saveNotifications(updated)

  return updated
}

// ========================================
// CLEAR ALL
// ========================================

export function clearNotifications() {
  saveNotifications([])

  return []
}

