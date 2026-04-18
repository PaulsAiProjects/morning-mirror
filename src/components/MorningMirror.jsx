import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

export default function MorningMirror() {
  const { session } = useAuth();
  const [mood, setMood] = useState("");
  const [goal, setGoal] = useState("");
  const [reflection, setReflection] = useState("");
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [error, setError] = useState("");
  const [recent, setRecent] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const canSubmit = mood.trim() && goal.trim();

  const loadRecentReflections = useCallback(async () => {
    setHistoryLoading(true);
    const { data, error: selectError } = await supabase
      .from("reflections")
      .select("id, mood, goal, reflection_text, created_at")
      .order("created_at", { ascending: false })
      .limit(5);

    if (selectError) {
      setError(selectError.message);
      setRecent([]);
    } else {
      setRecent(data ?? []);
    }
    setHistoryLoading(false);
  }, []);

  useEffect(() => {
    loadRecentReflections();
  }, [loadRecentReflections]);

  async function handleGenerate() {
    setError("");
    setSaveStatus("");
    setLoading(true);
    setReflection("");

    try {
      const prompt = `My current mood is: ${mood}. My main goal for today is: ${goal}. Please write a short, supportive morning reflection with one clear action step.`;

      const { data, error: invokeError } = await supabase.functions.invoke(
        "morning-mirror-ai",
        {
          body: { prompt },
        }
      );

      if (invokeError) {
        throw new Error(invokeError.message || "AI request failed");
      }

      if (!data?.text) {
        throw new Error("No reflection text returned from AI.");
      }

      setReflection(data.text ?? "");
    } catch (err) {
      setError(err.message || "Could not generate reflection.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!reflection) return;
    setError("");
    setSaveStatus("");

    if (!session?.user?.id) {
      setError("Nicht angemeldet. Bitte erneut einloggen.");
      return;
    }

    const row = {
      mood,
      goal,
      reflection_text: reflection,
      user_id: session.user.id,
      created_at: new Date().toISOString(),
    };

    const { error: insertError } = await supabase.from("reflections").insert(row);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setSaveStatus("Saved to Supabase.");
    await loadRecentReflections();
  }

  return (
    <div className="text-slate-900">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-bold">Morning Mirror</h1>
        <p className="mt-2 text-slate-600">
          Start your day with a short AI reflection.
        </p>

        <section className="mt-8 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Letzte Reflexionen</h2>
          {historyLoading ? (
            <p className="mt-3 text-sm text-slate-500">Lade…</p>
          ) : recent.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Noch keine gespeicherten Einträge.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {recent.map((row) => (
                <li
                  key={row.id}
                  className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                >
                  <p className="text-xs text-slate-500">
                    {row.created_at
                      ? new Date(row.created_at).toLocaleString("de-DE", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })
                      : ""}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {row.mood} · {row.goal}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                    {row.reflection_text}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="mt-8 space-y-4 rounded-xl bg-white p-5 shadow-sm">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Current mood
            </span>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-500"
              placeholder="e.g. calm, tired, motivated"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Main goal today
            </span>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-500"
              placeholder="e.g. finish chapter 2"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
            />
          </label>

          <button
            type="button"
            className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
            onClick={handleGenerate}
            disabled={!canSubmit || loading}
          >
            {loading ? "Generating..." : "Generate Reflection"}
          </button>
        </div>

        {error ? (
          <p className="mt-4 rounded-md bg-red-100 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        {reflection ? (
          <section className="mt-6 rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Your reflection</h2>
            <p className="mt-3 whitespace-pre-wrap text-slate-700">{reflection}</p>

            <button
              type="button"
              className="mt-4 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium"
              onClick={handleSave}
            >
              Save to Supabase
            </button>

            {saveStatus ? (
              <p className="mt-2 text-sm text-emerald-700">{saveStatus}</p>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  );
}
