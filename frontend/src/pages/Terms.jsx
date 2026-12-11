import { Link } from "react-router-dom";

export default function Terms() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 sm:px-8">
      <article className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
        <Link to="/" className="text-sm font-bold text-brand hover:text-blue-800">← Back</Link>
        <p className="mt-8 text-xs font-extrabold uppercase tracking-[0.2em] text-brand">Hostel Outing &amp; Leave Pass</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">Terms &amp; Conditions</h1>
        <p className="mt-3 text-sm text-slate-500">Please read these guidelines before using the service.</p>
        <section className="mt-9 space-y-7 text-sm leading-7 text-slate-600">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Account responsibility</h2>
            <p>Keep your account credentials private and use the system only for your own hostel requests. Tell the hostel administration if you believe your account has been used without permission.</p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Accurate information</h2>
            <p>Provide truthful, current details when registering and when submitting an outing or leave request. The hostel team may ask you to correct incomplete or inaccurate information.</p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Pass approval and return times</h2>
            <p>Submitting a request does not mean it is approved. Wait for the warden or authorized staff to approve your pass before leaving. Return by the approved time and follow any additional hostel instructions. Late returns may be flagged for staff follow-up.</p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Privacy and data</h2>
            <p>Account and pass details are used to operate hostel requests, support safety, and maintain necessary records. Access should be limited to students and authorized hostel staff. Contact your administration for questions about retention or correction of your information.</p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Misuse</h2>
            <p>False requests, sharing another person’s account, or interfering with the service may result in access restrictions and referral to the relevant university or hostel conduct process.</p>
          </div>
        </section>
      </article>
    </main>
  );
}
