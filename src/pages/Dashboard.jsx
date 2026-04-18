import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MorningMirror from "../components/MorningMirror";

export default function Dashboard() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-sm text-slate-500">Eingeloggt als</p>
            <p className="truncate text-sm font-medium text-slate-800">
              {session?.user?.email ?? ""}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="shrink-0 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Abmelden
          </button>
        </div>
      </header>
      <MorningMirror />
    </div>
  );
}
