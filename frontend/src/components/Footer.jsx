import { Link } from "react-router-dom";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© {CURRENT_YEAR} Hostel Outing &amp; Leave Pass</p>
        <Link to="/terms" className="font-semibold hover:text-brand">
          Terms &amp; Privacy
        </Link>
      </div>
    </footer>
  );
}
