import clsx from "clsx";

export default function RoleTabs({ roles, selected, onChange }) {
  return (
    <div
      className="grid rounded-xl bg-slate-100 p-1"
      style={{ gridTemplateColumns: `repeat(${roles.length}, minmax(0, 1fr))` }}
      role="group"
      aria-label="Choose account role"
    >
      {roles.map((role) => (
        <button
          key={role}
          type="button"
          onClick={() => onChange(role)}
          aria-pressed={selected === role}
          className={clsx(
            "rounded-lg px-2 py-2.5 text-xs font-bold capitalize transition sm:text-sm",
            selected === role
              ? "bg-white text-brand shadow-sm"
              : "text-slate-500 hover:text-slate-800",
          )}
        >
          {role}
        </button>
      ))}
    </div>
  );
}
