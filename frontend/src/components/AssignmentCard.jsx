function AssignmentCard({
  title,
  subject,
  due,
  priority,
  status,
}) {
  const priorityStyle = {
    High: 'bg-red-50 text-red-600',
    Medium: 'bg-yellow-50 text-yellow-600',
    Low: 'bg-green-50 text-green-600',
  }

  const statusStyle = {
    Completed: 'bg-green-50 text-green-600',
    Upcoming: 'bg-blue-50 text-blue-600',
    'Due Soon': 'bg-yellow-50 text-yellow-600',
    Overdue: 'bg-red-50 text-red-600',
  }

  return (
    <div className="rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50">

      <div className="flex items-start justify-between gap-4">

        <div className="min-w-0">

          <h3 className="truncate font-semibold text-slate-800">
            {title}
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            {subject}
          </p>

        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
            priorityStyle[priority]
          }`}
        >
          {priority}
        </span>

      </div>

      <div className="mt-4 flex items-center justify-between">

        <p className="text-sm text-slate-500">
          ⏰ {due}
        </p>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            statusStyle[status]
          }`}
        >
          {status}
        </span>

      </div>

    </div>
  )
}

export default AssignmentCard