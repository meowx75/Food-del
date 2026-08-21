
import { useEffect, useMemo, useState } from 'react'

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearNotifications,
} from '../services/notificationStorage'

function Notifications() {
  const [notifications, setNotifications] =
    useState(() => getNotifications())

  // ========================================
  // SYNC NOTIFICATIONS
  // ========================================

  useEffect(() => {
    const handleNotificationsUpdated = () => {
      setNotifications(getNotifications())
    }

    window.addEventListener(
      'notificationsUpdated',
      handleNotificationsUpdated
    )

    return () => {
      window.removeEventListener(
        'notificationsUpdated',
        handleNotificationsUpdated
      )
    }
  }, [])

  // ========================================
  // UNREAD COUNT
  // ========================================

  const unreadCount = useMemo(() => {
    return notifications.filter(
      (notification) => !notification.read
    ).length
  }, [notifications])

  // ========================================
  // FORMAT TIME
  // ========================================

  const formatTime = (time) => {
    if (!time) {
      return ''
    }

    const date = new Date(time)

    if (Number.isNaN(date.getTime())) {
      return time
    }

    return date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  // ========================================
  // MARK AS READ
  // ========================================

  const handleMarkAsRead = (id) => {
    const updated =
      markNotificationAsRead(id)

    setNotifications(updated)
  }

  // ========================================
  // MARK ALL AS READ
  // ========================================

  const handleMarkAllAsRead = () => {
    const updated =
      markAllNotificationsAsRead()

    setNotifications(updated)
  }

  // ========================================
  // DELETE
  // ========================================

  const handleDelete = (id) => {
    const updated =
      deleteNotification(id)

    setNotifications(updated)
  }

  // ========================================
  // CLEAR ALL
  // ========================================

  const handleClearAll = () => {
    const confirmed = window.confirm(
      'Clear all notifications?'
    )

    if (!confirmed) {
      return
    }

    const updated =
      clearNotifications()

    setNotifications(updated)
  }

  // ========================================
  // UI
  // ========================================

  return (
    <div className="mx-auto w-full max-w-4xl">

      {/* ======================================
          HEADER
      ======================================= */}

      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">

        <div className="min-w-0">

          <p className="text-sm font-medium text-blue-600">
            Updates & Activities
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Notifications 🔔
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Stay updated with your study activities.
          </p>

        </div>

        {/* ACTIONS */}

        {notifications.length > 0 && (
          <div className="flex flex-wrap gap-2">

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Mark all as read
              </button>
            )}

            <button
              type="button"
              onClick={handleClearAll}
              className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              Clear all
            </button>

          </div>
        )}

      </div>

      {/* ======================================
          UNREAD SUMMARY
      ======================================= */}

      <div className="mb-5 rounded-2xl border border-blue-100 bg-blue-50 p-4">

        <div className="flex items-center justify-between gap-3">

          <div className="min-w-0">

            <p className="text-sm font-semibold text-blue-900">
              Notification Center
            </p>

            <p className="mt-1 text-sm text-blue-600">
              {unreadCount === 0
                ? 'You are all caught up.'
                : `You have ${unreadCount} unread notification${
                    unreadCount > 1 ? 's' : ''
                  }.`}
            </p>

          </div>

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-blue-600">
            {unreadCount}
          </div>

        </div>

      </div>

      {/* ======================================
          EMPTY STATE
      ======================================= */}

      {notifications.length === 0 ? (

        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-3xl">
            🔔
          </div>

          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No notifications
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            You're all caught up. New study activity
            notifications will appear here.
          </p>

        </div>

      ) : (

        /* ======================================
           NOTIFICATION LIST
        ======================================= */

        <div className="space-y-3">

          {notifications.map(
            (notification) => (

              <div
                key={notification.id}
                className={`flex min-w-0 gap-3 rounded-2xl border bg-white p-4 shadow-sm transition sm:gap-4 sm:p-5 ${
                  notification.read
                    ? 'border-slate-200'
                    : 'border-blue-200 bg-blue-50/30'
                }`}
              >

                {/* ICON */}

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
                    notification.read
                      ? 'bg-slate-100'
                      : 'bg-blue-100'
                  }`}
                >
                  {notification.icon || '🔔'}
                </div>

                {/* CONTENT */}

                <div className="min-w-0 flex-1">

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">

                    <div className="min-w-0">

                      <div className="flex flex-wrap items-center gap-2">

                        <h2 className="break-words font-semibold text-slate-900">
                          {notification.title}
                        </h2>

                        {!notification.read && (
                          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                            NEW
                          </span>
                        )}

                      </div>

                      <p className="mt-1 break-words text-sm leading-6 text-slate-500">
                        {notification.message}
                      </p>

                    </div>

                    <span className="shrink-0 text-xs text-slate-400">
                      {formatTime(notification.time)}
                    </span>

                  </div>

                  {/* ACTIONS */}

                  <div className="mt-3 flex flex-wrap gap-2">

                    {!notification.read && (
                      <button
                        type="button"
                        onClick={() =>
                          handleMarkAsRead(
                            notification.id
                          )
                        }
                        className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                      >
                        Mark as read
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(
                          notification.id
                        )
                      }
                      className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      Delete
                    </button>

                  </div>

                </div>

              </div>

            )
          )}

        </div>

      )}

    </div>
  )
}

export default Notifications
