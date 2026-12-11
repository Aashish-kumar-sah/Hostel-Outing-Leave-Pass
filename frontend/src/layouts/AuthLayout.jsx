import { Link } from "react-router-dom";

export default function AuthLayout({ children, eyebrow, title, description }) {
  return (
    <main className="min-h-[calc(100vh-73px)] bg-slate-50 px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto grid min-h-[650px] max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/70 md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand p-10 text-white md:flex lg:p-14">
          <div className="absolute -right-28 -top-20 size-96 rounded-full border-[1px] border-white/15" />
          <div className="absolute -bottom-40 -left-20 size-96 rounded-full bg-white/5" />
          <Link to="/" className="relative flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-white/15 text-lg font-extrabold">H</span>
            <span className="text-sm font-extrabold">HOSTEL PASS</span>
          </Link>
          <div className="relative max-w-md py-12">
            <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.25em] text-blue-100">
              Safe stay, easy apply
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-tight lg:text-5xl">
              Safe Stay, Easy Apply, Better Campus
            </h1>
            <p className="mt-6 max-w-sm text-base leading-7 text-blue-100">
              A clearer, more connected way for students and hostel teams to manage every outing.
            </p>
          </div>
          <p className="relative text-xs text-blue-100">Simple requests. Safer campus living.</p>
        </aside>
        <section className="flex items-center justify-center px-5 py-8 sm:px-10 lg:px-16">
          <div className="w-full max-w-md">
            <div className="mb-7 md:hidden">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand">
                Safe Stay, Easy Apply, Better Campus
              </p>
            </div>
            <p className="mb-2 text-sm font-bold text-brand">{eyebrow}</p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">{title}</h2>
            <p className="mb-7 mt-2 text-sm leading-6 text-slate-500">{description}</p>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
