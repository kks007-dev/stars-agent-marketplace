export const PRACTICE_MINUTES = [5, 15, 25] as const;
export type PracticeMinutes = (typeof PRACTICE_MINUTES)[number];

export function makePracticePlan({
  name, goal, starter, minutes,
}: {
  name: string;
  goal: string;
  starter: string;
  minutes: PracticeMinutes;
}) {
  return [
    name + " — Offline practice",
    "",
    "Goal: " + goal,
    "Time: " + minutes + " minutes",
    "",
    "1. Set up: Read the practice cue. Work on paper or in an editor you already use.",
    "Practice cue: " + starter,
    "",
    "2. Try it: Make a small example or explain what you would do. Use made-up details. If the cue sounds like a request to a tutor, ask a partner to read it aloud or rewrite it as a question to yourself.",
    "",
    "3. Check it: Point to one thing you did that shows the goal. Explain it in your own words, then try a similar example without help.",
    "",
    "My example: __________________________________",
    "What I can explain: ____________________________",
    "What I want to try next: _______________________",
    "",
    "This is a self-check, not an official grade or certificate.",
    "",
  ].join("\n");
}
