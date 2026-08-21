function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconBg,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {subtitle}
          </p>

        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${iconBg}`}
        >
          {icon}
        </div>

      </div>

    </div>
  )
}

export default StatCard