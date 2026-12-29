export function KpiCard({ label, value, icon, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-100 text-blue-700", green: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700", violet: "bg-violet-100 text-violet-700",
    red: "bg-rose-100 text-rose-700",
  };
  return <article className="flex items-center gap-3 rounded-xl border border-[#eef2f7] bg-white p-4 shadow-sm">
    <span className={`grid size-11 shrink-0 place-items-center rounded-full ${tones[tone]}`} aria-hidden="true">{icon}</span>
    <div className="min-w-0"><p className="text-2xl font-extrabold leading-none text-slate-900">{value}</p><p className="mt-1 truncate text-xs text-slate-500">{label}</p></div>
  </article>;
}

export function StatusBadge({ status }) {
  const tones = {
    approved: "bg-green-100 text-green-700", active: "bg-green-100 text-green-700", "in hostel": "bg-green-100 text-green-700",
    pending: "bg-amber-100 text-amber-700", "in progress": "bg-amber-100 text-amber-700", "out on outing": "bg-amber-100 text-amber-700",
    rejected: "bg-red-100 text-red-700", inactive: "bg-red-100 text-red-700",
    leave: "bg-violet-100 text-violet-700", "on leave": "bg-violet-100 text-violet-700",
    outing: "bg-blue-100 text-blue-700",
  };
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${tones[String(status).toLowerCase()] || "bg-slate-100 text-slate-600"}`}>{status}</span>;
}

export function Tabs({ items, value, onChange }) {
  return <div role="tablist" className="flex overflow-x-auto border-b border-slate-100 px-3 pt-2">
    {items.map((item) => <button key={item.value} type="button" role="tab" aria-selected={value === item.value} onClick={() => onChange(item.value)} className={`-mb-px whitespace-nowrap border-b-2 px-3 py-3 text-xs font-bold sm:text-sm ${value === item.value ? "border-brand text-brand" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
      {item.label} <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] ${value === item.value ? "bg-blue-100 text-brand" : "bg-slate-100 text-slate-500"}`}>{item.count}</span>
    </button>)}
  </div>;
}

export function Pagination({ page, pages, onChange, start, end, total, noun }) {
  if (!total) return <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">No {noun} to show</div>;
  const shown = [...new Set([1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages))];
  return <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
    <p className="text-xs text-slate-500">Showing {start} to {end} of {total} {noun}</p>
    <nav aria-label="Pagination" className="flex items-center gap-1">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40">‹</button>
      {shown.map((number, index) => <span key={number} className="flex items-center gap-1">{index > 0 && number - shown[index - 1] > 1 && <span className="px-1 text-slate-400">…</span>}<button type="button" aria-current={page === number ? "page" : undefined} onClick={() => onChange(number)} className={`size-8 rounded-lg text-xs font-bold ${page === number ? "bg-brand text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}>{number}</button></span>)}
      <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)} className="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40">›</button>
    </nav>
  </footer>;
}

export function IconAction({ label, tone = "slate", onClick, children, disabled = false }) {
  const colors = { blue: "bg-blue-50 text-blue-700 hover:bg-blue-100", green: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100", red: "bg-rose-50 text-rose-700 hover:bg-rose-100", slate: "bg-slate-100 text-slate-600 hover:bg-slate-200" };
  return <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className={`grid size-8 place-items-center rounded-lg ${colors[tone]} disabled:opacity-40`}>{children}</button>;
}

export function SearchField({ value, onChange, placeholder }) {
  return <label className="relative min-w-[210px] flex-1"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true">⌕</span><input aria-label={placeholder} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="min-h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-blue-100" /></label>;
}

export function Dialog({ title, onClose, children, width = "max-w-xl" }) {
  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="dialog-title" className={`my-auto w-full ${width} rounded-2xl border border-slate-100 bg-white p-5 shadow-2xl sm:p-6`}><div className="mb-5 flex items-start justify-between gap-4"><h2 id="dialog-title" className="font-display text-xl font-extrabold text-slate-900">{title}</h2><button type="button" aria-label="Close dialog" onClick={onClose} className="rounded-lg px-2 text-xl text-slate-400 hover:bg-slate-100">×</button></div>{children}</section></div>;
}
