"use client";

import { useId, useState } from "react";
import { makePracticePlan, PRACTICE_MINUTES, type PracticeMinutes } from "@/lib/practice-kit";

export default function PracticeKit({
  name, slug, goals, starters,
}: {
  name: string;
  slug: string;
  goals: string[];
  starters: string[];
}) {
  const id = useId();
  const [goalIndex, setGoalIndex] = useState(0);
  const [starterIndex, setStarterIndex] = useState(0);
  const [minutes, setMinutes] = useState<PracticeMinutes>(15);
  const plan = makePracticePlan({ name, goal: goals[goalIndex] ?? "", starter: starters[starterIndex] ?? "", minutes });

  return (
    <section className="mt-10 border-y border-white/15 py-8" aria-labelledby={id + "-title"}>
      <p className="text-xs font-semibold uppercase tracking-widest text-gold-300">Offline practice</p>
      <h2 id={id + "-title"} className="mt-2 text-2xl font-bold">Make a practice plan</h2>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-slate-300">Choose a goal and starting point for a short activity. Review it, then download it to use on paper, alone, or with a partner. These choices stay on this page; no account or AI tool is needed.</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="min-w-0 text-sm font-semibold">
          Learning goal
          <select id={id + "-goal"} className="mt-1 block min-h-11 w-full min-w-0 rounded-md border border-white/25 bg-space-800 px-3 text-slate-100" value={goalIndex} onChange={e => setGoalIndex(Number(e.target.value))}>
            {goals.map((goal, index) => <option value={index} key={index}>{goal}</option>)}
          </select>
        </label>
        <label className="min-w-0 text-sm font-semibold">
          Practice cue
          <select id={id + "-cue"} className="mt-1 block min-h-11 w-full min-w-0 rounded-md border border-white/25 bg-space-800 px-3 text-slate-100" value={starterIndex} onChange={e => setStarterIndex(Number(e.target.value))}>
            {starters.map((starter, index) => <option value={index} key={index}>{starter}</option>)}
          </select>
        </label>
        <label className="max-w-52 text-sm font-semibold">
          Time available
          <select className="mt-1 block min-h-11 w-full rounded-md border border-white/25 bg-space-800 px-3 text-slate-100" value={minutes} onChange={e => setMinutes(Number(e.target.value) as PracticeMinutes)}>
            {PRACTICE_MINUTES.map(value => <option value={value} key={value}>{value} minutes</option>)}
          </select>
        </label>
      </div>
      <details className="mt-5">
        <summary className="w-fit cursor-pointer py-2 font-semibold text-gold-300 underline underline-offset-4">Read the practice plan</summary>
        <pre tabIndex={0} className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-space-950 p-4 text-sm leading-relaxed">{plan}</pre>
      </details>
      <a className="btn-gold mt-4 inline-flex" href={`data:text/plain;charset=utf-8,${encodeURIComponent(plan)}`} download={`${slug}-practice-plan.txt`}>Download practice plan (.txt)</a>
    </section>
  );
}
