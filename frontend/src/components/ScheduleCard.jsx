function ScheduleCard({
  time,
  subject,
  teacher,
  room,
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50">

      <div className="w-16 shrink-0">

        <p className="text-sm font-bold text-slate-800">
          {time}
        </p>

      </div>

      <div className="h-10 w-1 rounded-full bg-blue-500" />

      <div className="min-w-0 flex-1">

        <p className="font-semibold text-slate-800">
          {subject}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {teacher} • {room}
        </p>

      </div>

    </div>
  )
}

export default ScheduleCard