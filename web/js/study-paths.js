export const paths = [
  { id: "sprint", title: "Exam sprint", description: "Prioritize the syllabus, recall the essentials, and finish with a short timed drill." },
  { id: "practice", title: "Exam practice", description: "Start with a timed set, review missed questions, then retest." },
  { id: "guided", title: "Guided study", description: "Build understanding day by day with readings, worked examples, and spaced recall." }
];

export function recommendPath(days, goal) {
  if (goal === "practice") return "practice";
  return days === 1 ? "sprint" : "guided";
}

export function buildStudyDays(weeks, days, minutes, path) {
  if (!weeks.length || !Number.isInteger(days) || days < 1 || days > 365 ||
      !Number.isInteger(minutes) || minutes < 15 || minutes > 720 ||
      !paths.some((option) => option.id === path)) return [];

  const lessonDays = path === "sprint" ? Math.min(days, 7) : days;
  const buffer = path === "guided" && lessonDays >= 7 ? Math.max(2, Math.floor(lessonDays / 5)) : 0;
  const firstPassDays = lessonDays - buffer;
  const result = [];

  for (let i = 0; i < lessonDays; i += 1) {
    const review = i >= firstPassDays;
    const start = Math.floor(i * weeks.length / firstPassDays);
    const end = Math.max(start + 1, Math.floor((i + 1) * weeks.length / firstPassDays));
    const units = review ? [weeks[(i - firstPassDays) % weeks.length]] : weeks.slice(start, end);
    const visit = review || units.length !== 1 ? 0 : i - Math.ceil(start * firstPassDays / weeks.length);
    const objective = units.length === 1 && Array.isArray(units[0].goals) && units[0].goals.length
      ? units[0].goals[visit % units[0].goals.length]
      : "";
    const practice = path === "practice";
    const sprint = path === "sprint";
    const work = practice ? "Timed questions" : sprint ? "Recall and worked examples" :
      review ? "Retrieve earlier topics" : ["Read and explain the concept", "Work an example from memory", "Practice and correct mistakes"][visit % 3];
    const workMinutes = Math.floor(minutes * (practice ? 0.5 : 0.6));
    const checkMinutes = Math.floor(minutes * 0.25);
    result.push({
      day: i + 1,
      units,
      objective,
      task: work,
      steps: [
        [workMinutes, work],
        [checkMinutes, practice ? "Inspect errors and revisit the lesson" : "Answer checkpoint questions"],
        [minutes - workMinutes - checkMinutes, practice ? "Retry missed questions" :
          sprint ? "Run a short timed drill" : review ? "Correct errors and revisit weak topics" :
            start > 0 ? `Recall an idea from ${weeks[start - 1].title}` : "Recall the key idea from memory"]
      ]
    });
  }
  return result;
}
