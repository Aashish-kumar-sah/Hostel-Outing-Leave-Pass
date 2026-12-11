import { useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer.jsx";
import Navbar from "../components/Navbar.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";

const features = [
  {
    icon: "↗",
    title: "Apply for Leave / Outing",
    text: "Send clear requests with the details your hostel team needs to review.",
  },
  {
    icon: "✓",
    title: "Safe & Secure",
    text: "Keep permissions, check-ins, and return expectations easy to follow.",
  },
  {
    icon: "⌂",
    title: "Easy Management",
    text: "Give wardens and administrators one place to manage student requests.",
  },
];

const roles = [
  ["01", "Student", "Submit an outing or leave request and keep track of its progress."],
  ["02", "Warden", "Review requests and help students plan a safe return."],
  ["03", "Admin", "Oversee hostel operations and keep records organized."],
];

export default function Landing() {
  useEffect(() => {
    document.title = "Hostel Outing & Leave Pass";
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <section className="overflow-hidden bg-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
            <div>
              <p className="mb-5 inline-flex rounded-full bg-blue-50 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-brand">
                Hostel Outing &amp; Leave Pass
              </p>
              <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:text-6xl">
                Safe Stay, Easy Apply, <span className="text-brand">Better Campus.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                Make hostel leave and outing requests simple, transparent, and easier to manage for everyone.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/register"><PrimaryButton>Create an account <span aria-hidden="true">→</span></PrimaryButton></Link>
                <Link to="/login" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:text-brand">
                  Sign in
                </Link>
              </div>
              <p className="mt-5 text-xs text-slate-500">For students, wardens, and hostel administrators</p>
            </div>
            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute -inset-8 rounded-[3rem] bg-blue-100/70 blur-2xl" />
              <div className="relative rounded-[2rem] bg-gradient-to-br from-blue-700 to-blue-900 p-6 text-white shadow-2xl shadow-blue-900/20 sm:p-9">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-blue-100">Your campus, connected</p>
                    <h2 className="mt-1 text-2xl font-extrabold">A smoother way out.</h2>
                  </div>
                  <span className="grid size-12 place-items-center rounded-2xl bg-white/15 text-2xl">✦</span>
                </div>
                <div className="mt-8 space-y-3">
                  {["Request submitted", "Warden review", "Safe return"].map((item, index) => (
                    <div key={item} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-4">
                      <span className="grid size-9 place-items-center rounded-full bg-white text-sm font-extrabold text-brand">{index + 1}</span>
                      <span className="font-semibold">{item}</span>
                      <span className="ml-auto text-blue-100">✓</span>
                    </div>
                  ))}
                </div>
                <p className="mt-7 border-t border-white/15 pt-5 text-sm leading-6 text-blue-100">
                  Clear steps help students and hostel teams stay on the same page.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand">Thoughtful by design</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Everything in one simple flow</h2>
            <p className="mt-4 leading-7 text-slate-600">Less uncertainty for students. Better visibility for hostel teams.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.title} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                <span className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-xl font-extrabold text-brand">{feature.icon}</span>
                <h3 className="mt-5 text-lg font-extrabold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{feature.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="bg-blue-950 px-5 py-16 text-white sm:px-8 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-300">How it works</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">One campus. Clear responsibilities.</h2>
            </div>
            <div className="mt-9 grid gap-5 md:grid-cols-3">
              {roles.map(([number, title, text]) => (
                <article key={title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                  <span className="text-sm font-extrabold text-blue-300">{number}</span>
                  <h3 className="mt-4 text-xl font-extrabold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-blue-100">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
