"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Check, ChevronRight, Gauge, Circle } from "lucide-react";
import { MODULES } from "@/lib/modules";
import { TrackerState, PRIORITY_LABEL } from "@/lib/types";

const STORAGE_KEY = "dev-tracker-state-v1";

function Ruler({ pct }: { pct: number }) {
  const ticks = 20;
  const filled = Math.round((pct / 100) * ticks);
  return (
    <div className="flex items-center gap-[2px] h-3 w-full">
      {Array.from({ length: ticks }).map((_, i) => (
        <div
          key={i}
          className={`flex-1 h-full transition-colors duration-300 ${
            i < filled ? "bg-amber" : "bg-line"
          }`}
          style={{
            clipPath:
              i % 5 === 4
                ? "polygon(0 0, 100% 0, 100% 100%, 0 100%)"
                : "polygon(0 30%, 100% 30%, 100% 100%, 0 100%)",
          }}
        />
      ))}
    </div>
  );
}

function loadState(): TrackerState {
  if (typeof window === "undefined") return { checked: {}, cfRating: 0 };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as TrackerState;
  } catch (e) {
    // fall through to default
  }
  return { checked: {}, cfRating: 0 };
}

export default function Tracker() {
  const [state, setState] = useState<TrackerState | null>(null);
  const [activeModule, setActiveModule] = useState<string>("dsa");
  const [saveFlash, setSaveFlash] = useState(false);

  useEffect(() => {
    setState(loadState());
  }, []);

  const persist = useCallback((next: TrackerState) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaveFlash(true);
      setTimeout(() => setSaveFlash(false), 600);
    } catch (e) {
      // ignore — in-memory state still holds this session
    }
  }, []);

  const toggle = (id: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = { ...prev, checked: { ...prev.checked, [id]: !prev.checked[id] } };
      persist(next);
      return next;
    });
  };

  const updateRating = (val: string) => {
    const v = Math.max(0, Math.min(3000, Number(val) || 0));
    setState((prev) => {
      if (!prev) return prev;
      const next = { ...prev, cfRating: v };
      persist(next);
      return next;
    });
  };

  const moduleProgress = useCallback(
    (modId: string) => {
      const mod = MODULES.find((m) => m.id === modId)!;
      const total = mod.items.length;
      const done = state
        ? mod.items.filter((it) => state.checked[it.id]).length
        : 0;
      return { done, total, pct: total ? (done / total) * 100 : 0 };
    },
    [state]
  );

  const overall = useMemo(() => {
    const all = MODULES.flatMap((m) => m.items);
    const done = state ? all.filter((it) => state.checked[it.id]).length : 0;
    return { done, total: all.length, pct: all.length ? (done / all.length) * 100 : 0 };
  }, [state]);

  if (!state) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <p className="text-paper text-sm tracking-widest">LOADING SHEET…</p>
      </div>
    );
  }

  const active = MODULES.find((m) => m.id === activeModule)!;

  return (
    <div className="min-h-screen bg-base text-paper">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10">
        {/* Header */}
        <header className="border-b border-line/50 pb-6 mb-8">
          <div className="flex items-baseline justify-between flex-wrap gap-2">
            <div>
              <p className="text-[10px] tracking-[0.3em] text-mutedBright mb-1">
                DEV SONI — ENGINEERING LOG
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-paperBright">
                Build Sheet
              </h1>
            </div>
            <div className="text-right">
              <p className="text-[10px] tracking-[0.2em] text-mutedBright">
                OVERALL
              </p>
              <p className="text-xl font-bold text-amber tabular-nums">
                {overall.done}/{overall.total}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <Ruler pct={overall.pct} />
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6">
          {/* Module nav */}
          <nav className="space-y-1">
            {MODULES.map((mod) => {
              const prog = moduleProgress(mod.id);
              const isActive = mod.id === activeModule;
              const complete = prog.done === prog.total;
              return (
                <button
                  key={mod.id}
                  onClick={() => setActiveModule(mod.id)}
                  className={`w-full text-left px-3 py-3 border transition-colors ${
                    isActive
                      ? "border-amber bg-panelAlt"
                      : "border-line hover:border-lineBright bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] tracking-[0.2em] text-mutedBright">
                      MOD.{mod.code}
                    </span>
                    {complete ? (
                      <Check size={13} className="text-amber" />
                    ) : (
                      <span className="text-[10px] text-muted tabular-nums">
                        {prog.done}/{prog.total}
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-sm mt-1 font-semibold ${
                      isActive ? "text-paperBright" : "text-paper/80"
                    }`}
                  >
                    {mod.label}
                  </p>
                  <p className="text-[10px] text-muted mt-0.5">{mod.sub}</p>
                  <p className="text-[9px] text-lineBright mt-1 tracking-wide">
                    {PRIORITY_LABEL[mod.priority]}
                  </p>
                  <div className="mt-2">
                    <Ruler pct={prog.pct} />
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Active module detail */}
          <main>
            <div className="border border-line bg-panel p-5 sm:p-7">
              <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-amber text-xs tracking-[0.2em]">
                    MOD.{active.code}
                  </span>
                  <ChevronRight size={12} className="text-muted" />
                  <h2 className="text-lg font-bold text-paperBright">
                    {active.label}
                  </h2>
                </div>
                <span
                  className={`text-[10px] font-mono transition-opacity ${
                    saveFlash ? "opacity-100 text-amber" : "opacity-0"
                  }`}
                >
                  SAVED
                </span>
              </div>
              <div className="flex items-center gap-3 mb-5">
                <p className="text-xs text-mutedBright">{active.sub}</p>
                <span className="text-[9px] px-2 py-0.5 border border-lineBright text-lineBright tracking-wide">
                  {PRIORITY_LABEL[active.priority]}
                </span>
              </div>

              {active.hasRating && (
                <div className="mb-5 p-3 border border-lineBright/60 bg-base flex items-center gap-3 flex-wrap">
                  <Gauge size={16} className="text-amber shrink-0" />
                  <label className="text-xs text-paper/80 shrink-0">
                    {active.ratingLabel}:
                  </label>
                  <input
                    type="number"
                    value={state.cfRating}
                    onChange={(e) => updateRating(e.target.value)}
                    className="bg-transparent border-b border-lineBright text-amber font-bold text-sm w-20 focus:outline-none focus:border-amber tabular-nums"
                  />
                  <span className="text-[10px] text-muted ml-auto">
                    {active.ratingTarget}
                  </span>
                </div>
              )}

              <ul className="space-y-2">
                {active.items.map((item) => {
                  const done = !!state.checked[item.id];
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => toggle(item.id)}
                        className="w-full flex items-start gap-3 text-left px-3 py-2.5 border border-transparent hover:border-lineBright/60 hover:bg-panelAlt/50 transition-colors focus:outline-none focus:border-amber"
                      >
                        <span
                          className={`mt-[3px] shrink-0 w-4 h-4 flex items-center justify-center border ${
                            done ? "bg-amber border-amber" : "border-muted"
                          }`}
                        >
                          {done && (
                            <Check size={11} className="text-base" strokeWidth={3} />
                          )}
                        </span>
                        <span
                          className={`text-sm leading-snug ${
                            done ? "text-muted line-through" : "text-paper"
                          }`}
                        >
                          {item.text}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="text-[10px] text-lineBright mt-4 flex items-center gap-1.5">
              <Circle size={6} className="fill-current" />
              Progress saves automatically to this browser. DSA stays daily
              priority while Rubrik&apos;s process is live.
            </p>
          </main>
        </div>
      </div>
    </div>
  );
}
