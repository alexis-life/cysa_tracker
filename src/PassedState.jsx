import { c, palette, DOMAINS } from "./theme";

// Confirmed result of the December 5, 2026 exam. Logged practice is separate
// and must not be used to invent or replace these figures.
export const EXAM_RESULT = {
  passed: true,
  name: "CompTIA CySA+",
  code: "CS0-003",
  date: "2026-12-05",
  score: 794,
  passingScore: 750,
  scaleMin: 100,
  scaleMax: 900,
  certExpires: "2029-12-05",
  securityPlusRenewedUntil: "2029-12-05",
  stackable: "CompTIA Stackable Certification",
};

const ORIGINAL_WEEKS = [1, 2, 3, 4];
const RESTART_WEEKS = [13, 14, 15, 16];
const CRAM_WEEKS = [27, 28, 29];
const CRAM_START = "2026-11-30";
const OBJECTIVE_RE = /\b([1-4]\.[1-5])\b/g;

export function formatLongDate(iso, withWeekday = true) {
  const options = withWeekday
    ? { weekday: "long", month: "long", day: "numeric", year: "numeric" }
    : { month: "long", day: "numeric", year: "numeric" };
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", options);
}

function phaseFromWeek(week, previousChecks, planCompletedWeeks) {
  const saved = previousChecks.find((p) => p.week === week);
  return {
    week,
    label: saved?.label || `Week ${week}`,
    saved: planCompletedWeeks.includes(week),
  };
}

function collectObjectiveIds(text, into) {
  if (!text) return;
  for (const match of String(text).matchAll(OBJECTIVE_RE)) into.add(match[1]);
}

function loggedSource(entry) {
  if (entry.source) return entry.source;
  if (String(entry.id || "").startsWith("manual-")) return "Logged by hand";
  return "Logged answer";
}

export function buildStudyRecap({
  history,
  planCompletedWeeks,
  watchedVideos,
  studyPlan,
  previousChecks,
  planReadings,
  readingLine,
  formatPlanDay,
  pacificDateISO,
  videos,
  objectives,
  questionCount,
  baselineCount,
  bookNoteCount,
  examTipCount,
  resourceCount,
}) {
  const planDays = studyPlan.flatMap((week) => (week.days || []).map((day) => ({
    date: day.date,
    label: formatPlanDay(day.date),
    task: day.task,
    phase: week.focus,
  })));

  const readingDays = Object.keys(planReadings).sort().map((date) => {
    const day = planReadings[date];
    return {
      date,
      label: formatPlanDay(date),
      minutes: Number(day.minutes) || 0,
      lines: (day.readings || []).map(readingLine),
      note: day.note || "",
    };
  });

  const namedIds = new Set();
  studyPlan.forEach((week) => {
    (week.objectiveIds || []).forEach((id) => namedIds.add(id));
    collectObjectiveIds(week.focus, namedIds);
    collectObjectiveIds(week.review, namedIds);
    (week.days || []).forEach((day) => collectObjectiveIds(day.task, namedIds));
  });
  Object.values(planReadings).forEach((day) => {
    collectObjectiveIds(day.note, namedIds);
    (day.readings || []).forEach((reading) => collectObjectiveIds(reading.section, namedIds));
  });
  previousChecks.forEach((phase) => collectObjectiveIds(phase.label, namedIds));

  const answers = history
    .filter((entry) => entry && entry.timestamp)
    .slice()
    .sort((a, b) => String(a.timestamp).localeCompare(String(b.timestamp)))
    .map((entry) => ({
      dateLabel: formatPlanDay(pacificDateISO(new Date(entry.timestamp))),
      correct: !!entry.correct,
      objectiveId: entry.objectiveId || "",
      topic: entry.topic || entry.domain || "Logged answer",
      source: loggedSource(entry),
      domain: entry.domain || "",
    }));

  const sourceMap = {};
  answers.forEach((entry) => {
    if (!sourceMap[entry.source]) sourceMap[entry.source] = { source: entry.source, correct: 0, total: 0 };
    sourceMap[entry.source].total += 1;
    if (entry.correct) sourceMap[entry.source].correct += 1;
  });

  const domainRows = Object.keys(DOMAINS)
    .filter((domain) => answers.some((entry) => entry.domain === domain))
    .map((domain) => {
      const rows = answers.filter((entry) => entry.domain === domain);
      return {
        domain,
        color: DOMAINS[domain].color,
        correct: rows.filter((entry) => entry.correct).length,
        total: rows.length,
      };
    });

  const loggedDayLabels = [...new Set(answers.map((entry) => entry.dateLabel))];
  const knownVideoIds = new Set(videos.map((video) => video.id));
  const watchedRows = videos
    .filter((video) => watchedVideos.includes(video.id))
    .map((video) => ({ title: video.title, duration: video.duration }));

  const featuredWeeks = new Set([...ORIGINAL_WEEKS, ...RESTART_WEEKS, ...CRAM_WEEKS, ...studyPlan.map((week) => week.week)]);
  const otherSaved = planCompletedWeeks
    .filter((week) => !featuredWeeks.has(week))
    .map((week) => previousChecks.find((phase) => phase.week === week)?.label || `Week ${week}`);
  const savedCurrent = studyPlan
    .filter((week) => planCompletedWeeks.includes(week.week))
    .map((week) => week.focus);

  return {
    schedules: [
      {
        id: "original",
        title: "Original plan",
        range: "Oct 23 – Nov 14, 2026",
        summary: "Weeks 1–4. Exam week on this plan is November 9–14.",
        phases: ORIGINAL_WEEKS.map((week) => phaseFromWeek(week, previousChecks, planCompletedWeeks)),
      },
      {
        id: "nov13",
        title: "November 13 restart",
        range: "Nov 13 – Nov 28, 2026",
        summary: "Weeks 13–16. Baseline and Domain 1, Domain 2, Domains 3–4 and practice, then the final stretch.",
        phases: RESTART_WEEKS.map((week) => phaseFromWeek(week, previousChecks, planCompletedWeeks)),
      },
      {
        id: "cram",
        title: "November 30 cram",
        range: "Nov 30 – Dec 5, 2026",
        summary: "Weeks 27–29 keep this cram's names. The December 1 revision moved Practice Exam 1 to December 1. The days below are the ones the plan stores now.",
        phases: CRAM_WEEKS.map((week) => phaseFromWeek(week, previousChecks, planCompletedWeeks)),
        leadIn: planDays.filter((day) => day.date < CRAM_START),
        days: planDays.filter((day) => day.date >= CRAM_START),
        savedCurrent,
      },
    ],
    readings: {
      days: readingDays,
      minutes: readingDays.reduce((sum, day) => sum + day.minutes, 0),
      withPages: readingDays.filter((day) => day.lines.length).length,
    },
    namedObjectives: objectives.filter((objective) => namedIds.has(objective.id)),
    objectiveCount: objectives.length,
    logged: {
      answers,
      correct: answers.filter((entry) => entry.correct).length,
      dayLabels: loggedDayLabels,
      domains: domainRows,
      sources: Object.values(sourceMap),
      videos: watchedRows,
      videoTotal: videos.length,
      otherWatched: watchedVideos.filter((id) => !knownVideoIds.has(id)).length,
    },
    otherSaved,
    archive: {
      objectives: objectives.length,
      questions: questionCount,
      baseline: baselineCount,
      videos: videos.length,
      bookNotes: bookNoteCount,
      examTips: examTipCount,
      resources: resourceCount,
    },
  };
}

const pillButton = {
  fontSize: "9px",
  padding: "5px 10px",
  borderRadius: "20px",
  background: palette.white,
  border: `1px solid ${palette.c2}`,
  color: palette.c7,
  cursor: "pointer",
  fontFamily: "'Poppins', sans-serif",
  fontWeight: "700",
};

function ScoreScale() {
  const { score, passingScore, scaleMin, scaleMax } = EXAM_RESULT;
  const pct = (n) => ((n - scaleMin) / (scaleMax - scaleMin)) * 100;
  return (
    <div style={{ margin: "14px 8px 2px" }}>
      <div style={{ position: "relative", height: "22px" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: "8px", height: "6px", borderRadius: "3px", background: palette.c1 }} />
        <div style={{ position: "absolute", left: 0, top: "8px", height: "6px", width: `${pct(score)}%`, borderRadius: "3px", background: `linear-gradient(90deg, ${palette.c5}, ${palette.success})` }} />
        <div style={{ position: "absolute", left: `${pct(passingScore)}%`, top: "4px", height: "14px", width: "2px", marginLeft: "-1px", background: palette.c7, borderRadius: "1px" }} />
        <div style={{ position: "absolute", left: `${pct(score)}%`, top: "3px", width: "16px", height: "16px", marginLeft: "-8px", borderRadius: "50%", background: palette.success, border: `2px solid ${palette.white}`, boxShadow: `0 0 0 1px ${palette.success}` }} />
      </div>
      <div style={{ position: "relative", height: "14px", marginTop: "2px", fontSize: "8px", color: palette.c7, fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase" }}>
        <span style={{ position: "absolute", left: 0 }}>{scaleMin}</span>
        <span style={{ position: "absolute", left: `${pct(passingScore)}%`, transform: "translateX(-50%)" }}>Pass {passingScore}</span>
        <span style={{ position: "absolute", right: 0 }}>{scaleMax}</span>
      </div>
    </div>
  );
}

function Fact({ children }) {
  return <div style={{ fontSize: "11px", color: palette.c9, lineHeight: "1.55" }}>{children}</div>;
}

export function PassedHero({ onOpenTab }) {
  const above = EXAM_RESULT.score - EXAM_RESULT.passingScore;
  const links = [
    ["plan", "Plan"],
    ["practice", "Practice"],
    ["videos", "Videos"],
    ["resources", "Resources"],
    ["history", "History"],
  ];
  return (
    <div style={{ ...c.card, textAlign: "center", borderColor: palette.c2, borderLeft: `3px solid ${palette.success}`, background: palette.white }}>
      <div style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: palette.successText, fontWeight: "700" }}>Passed 🍮</div>
      <div style={{ fontSize: "20px", fontWeight: "700", color: palette.c9, marginTop: "4px", letterSpacing: "-0.01em" }}>{EXAM_RESULT.name}</div>
      <div style={{ fontSize: "10px", color: palette.c7, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: "700", marginTop: "2px" }}>{EXAM_RESULT.code}</div>
      <div style={{ ...c.statRow, marginTop: "14px", marginBottom: "0" }}>
        <div style={c.sBox(palette.success)}><span style={c.sNum()}>{EXAM_RESULT.score}</span><span style={c.sLbl}>Score</span></div>
        <div style={c.sBox(palette.c6)}><span style={c.sNum()}>{EXAM_RESULT.passingScore}</span><span style={c.sLbl}>Passing</span></div>
        <div style={c.sBox(palette.c7)}><span style={c.sNum()}>+{above}</span><span style={c.sLbl}>Above pass</span></div>
      </div>
      <ScoreScale />
      <div style={{ fontSize: "8px", color: palette.c3, marginTop: "4px" }}>Scale {EXAM_RESULT.scaleMin}–{EXAM_RESULT.scaleMax}</div>
      <div style={{ marginTop: "12px" }}>
        <Fact>{formatLongDate(EXAM_RESULT.date)}</Fact>
        <Fact>CySA+ CE valid until {formatLongDate(EXAM_RESULT.certExpires, false)}</Fact>
        <Fact>Security+ CE renewed through {formatLongDate(EXAM_RESULT.securityPlusRenewedUntil, false)}</Fact>
        <Fact>{EXAM_RESULT.stackable} earned 🍬🍡</Fact>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "center", marginTop: "14px" }}>
        {links.map(([id, label]) => (
          <button key={id} type="button" onClick={() => onOpenTab(id)} style={pillButton}>{label}</button>
        ))}
      </div>
      <div style={{ fontSize: "8px", color: palette.c3, marginTop: "8px" }}>Practice, videos, the plan, and notes stay here as a reference.</div>
    </div>
  );
}

function PhaseList({ phases }) {
  return phases.map((phase) => (
    <div key={phase.week} style={{ display: "flex", justifyContent: "space-between", gap: "8px", padding: "5px 0", borderBottom: `1px solid ${palette.c1}`, fontSize: "10.5px", color: palette.c9, lineHeight: "1.4" }}>
      <span>{phase.label}</span>
      {phase.saved && <span style={{ fontSize: "8px", color: palette.successText, fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", flexShrink: 0 }}>Saved</span>}
    </div>
  ));
}

function DayList({ days }) {
  return days.map((day) => (
    <div key={day.date} style={{ padding: "5px 0", borderBottom: `1px solid ${palette.c1}`, fontSize: "10px", lineHeight: "1.45" }}>
      <span style={{ color: palette.c6, fontWeight: "700" }}>{day.label}</span>
      <span style={{ color: palette.c9 }}> · {day.task}</span>
    </div>
  ));
}

function ScheduleCard({ schedule }) {
  return (
    <div style={c.card}>
      <div style={{ fontSize: "8px", color: palette.c6, letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: "700" }}>{schedule.range}</div>
      <div style={{ fontSize: "13px", fontWeight: "700", color: palette.c9, margin: "2px 0 4px" }}>{schedule.title}</div>
      <div style={{ fontSize: "10px", color: palette.c7, lineHeight: "1.5", marginBottom: "8px" }}>{schedule.summary}</div>
      <PhaseList phases={schedule.phases} />
      {schedule.leadIn?.length > 0 && (
        <div style={{ marginTop: "10px" }}>
          <div style={{ fontSize: "8px", color: palette.c6, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: "700", marginBottom: "2px" }}>Still on this schedule, before November 30</div>
          <DayList days={schedule.leadIn} />
        </div>
      )}
      {schedule.days?.length > 0 && (
        <div style={{ marginTop: "10px" }}>
          <div style={{ fontSize: "8px", color: palette.c6, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: "700", marginBottom: "2px" }}>From November 30, as revised December 1</div>
          <DayList days={schedule.days} />
        </div>
      )}
      {schedule.savedCurrent?.length > 0 && (
        <div style={{ fontSize: "10px", color: palette.successText, marginTop: "8px" }}>
          Saved on this schedule: {schedule.savedCurrent.join("; ")}
        </div>
      )}
    </div>
  );
}

export function StudyRecap({ model, onOpenObjective }) {
  const { readings, logged, archive, namedObjectives, objectiveCount } = model;
  const firstReading = readings.days[0];
  const lastReading = readings.days[readings.days.length - 1];
  const allNamed = namedObjectives.length === objectiveCount && objectiveCount > 0;
  const showLogged = logged.answers.length > 0 || logged.videos.length > 0 || logged.otherWatched > 0;

  return (
    <>
      <div style={c.sec}>🍬 How I studied</div>
      <div style={{ fontSize: "10px", color: palette.c9, lineHeight: "1.5", margin: "-2px 0 12px" }}>
        Three schedules are stored in the tracker: the original plan, the November 13 restart, and the November 30 cram. Reading days come from the plan readings. Answers and video checks come from the saved tracker data.
      </div>

      {model.schedules.map((schedule) => <ScheduleCard key={schedule.id} schedule={schedule} />)}

      <div style={c.card}>
        <div style={c.sec}>Reading days</div>
        <div style={{ fontSize: "10px", color: palette.c9, lineHeight: "1.5" }}>
          {readings.days.length} dated days{firstReading ? `, ${firstReading.label} through ${lastReading.label}` : ""}. {readings.withPages} of them list chapter pages.
          {readings.minutes > 0 ? ` The minutes field on those days adds up to ${readings.minutes.toLocaleString("en-US")}.` : ""}
          {" "}This run starts with the November 13 restart and continues through exam day, including the December 1 revision of the cram.
        </div>
        <div style={{ fontSize: "10px", color: palette.c9, lineHeight: "1.5", marginTop: "8px" }}>
          {allNamed
            ? `All ${objectiveCount} exam objectives are named in the current schedule or the reading notes.`
            : `${namedObjectives.length} of ${objectiveCount} exam objectives are named in the current schedule or the reading notes.`}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
          {namedObjectives.map((objective) => (
            <button key={objective.id} type="button" onClick={() => onOpenObjective(objective.id)} style={pillButton}>{objective.id}</button>
          ))}
        </div>
        {readings.days.length > 0 && (
          <details style={{ marginTop: "10px" }}>
            <summary style={{ cursor: "pointer", fontSize: "9px", letterSpacing: "0.08em", textTransform: "uppercase", color: palette.c6, fontWeight: "700" }}>
              Every reading day
            </summary>
            <div style={{ marginTop: "8px" }}>
              {readings.days.map((day) => (
                <div key={day.date} style={{ padding: "6px 0", borderBottom: `1px solid ${palette.c1}`, fontSize: "10px", color: palette.c9, lineHeight: "1.45" }}>
                  <div style={{ color: palette.c6, fontWeight: "700" }}>{day.label}{day.minutes > 0 ? ` · ${day.minutes} min listed` : ""}</div>
                  {day.lines.map((line, index) => <div key={index}>{line}</div>)}
                  {day.note && <div style={{ color: palette.c7 }}>{day.note}</div>}
                </div>
              ))}
            </div>
          </details>
        )}
      </div>

      {showLogged && (
        <div style={c.card}>
          <div style={c.sec}>Logged in the tracker</div>
          <div style={{ ...c.statRow, marginBottom: "10px" }}>
            {logged.answers.length > 0 && (
              <div style={c.sBox(palette.c6)}><span style={c.sNum()}>{logged.answers.length}</span><span style={c.sLbl}>Answers</span></div>
            )}
            {logged.answers.length > 0 && (
              <div style={c.sBox(palette.success)}><span style={c.sNum()}>{logged.correct}</span><span style={c.sLbl}>Correct</span></div>
            )}
            {(logged.videos.length > 0 || logged.otherWatched > 0) && (
              <div style={c.sBox(palette.c7)}><span style={c.sNum()}>{logged.videos.length + logged.otherWatched}</span><span style={c.sLbl}>Videos checked</span></div>
            )}
          </div>
          {logged.dayLabels.length > 0 && (
            <div style={{ fontSize: "10px", color: palette.c7, marginBottom: "8px" }}>
              {logged.dayLabels.length === 1 ? `Logged ${logged.dayLabels[0]}.` : `Logged on ${logged.dayLabels.join(", ")}.`}
            </div>
          )}
          {logged.domains.map((row) => (
            <div key={row.domain} style={{ display: "flex", justifyContent: "space-between", gap: "8px", padding: "4px 0", borderBottom: `1px solid ${palette.c1}`, fontSize: "10px" }}>
              <span style={{ color: palette.c9 }}>{row.domain}</span>
              <span style={{ color: row.color, fontWeight: "700" }}>{row.correct}/{row.total}</span>
            </div>
          ))}
          {logged.sources.map((row) => (
            <div key={row.source} style={{ fontSize: "10px", color: palette.c7, marginTop: "8px" }}>{row.source} · {row.correct}/{row.total} correct</div>
          ))}
          {logged.answers.length > 0 && (
            <div style={{ marginTop: "8px" }}>
              {logged.answers.map((entry, index) => (
                <div key={`${entry.objectiveId}-${entry.topic}-${index}`} style={{ padding: "6px 0", borderBottom: `1px solid ${palette.c1}` }}>
                  <div style={{ fontSize: "10.5px", color: palette.c9 }}>
                    <span style={{ color: entry.correct ? palette.successText : palette.c6, fontWeight: "700" }}>{entry.correct ? "Correct" : "Not correct"}</span>
                    {entry.objectiveId ? ` · ${entry.objectiveId}` : ""} · {entry.topic}
                  </div>
                  <div style={{ fontSize: "9px", color: palette.c7 }}>{entry.dateLabel} · {entry.source}</div>
                </div>
              ))}
            </div>
          )}
          {logged.videos.length > 0 && (
            <div style={{ marginTop: "10px" }}>
              <div style={{ fontSize: "8px", color: palette.c6, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: "700", marginBottom: "4px" }}>
                Videos checked · {logged.videos.length} of {logged.videoTotal}
              </div>
              {logged.videos.map((video) => (
                <div key={video.title} style={{ fontSize: "10px", color: palette.c9, lineHeight: "1.45", padding: "3px 0" }}>
                  {video.title} <span style={{ color: palette.c7 }}>· {video.duration}</span>
                </div>
              ))}
            </div>
          )}
          {logged.otherWatched > 0 && (
            <div style={{ fontSize: "10px", color: palette.c7, marginTop: "6px" }}>{logged.otherWatched} other checked {logged.otherWatched === 1 ? "video is" : "videos are"} not in the course list.</div>
          )}
        </div>
      )}

      {model.otherSaved.length > 0 && (
        <div style={c.card}>
          <div style={c.sec}>Other saved phase checks</div>
          {model.otherSaved.map((label) => (
            <div key={label} style={{ fontSize: "10px", color: palette.c9, padding: "3px 0" }}>{label}</div>
          ))}
        </div>
      )}

      <div style={c.card}>
        <div style={c.sec}>Reference archive</div>
        <div style={{ fontSize: "10px", color: palette.c9, lineHeight: "1.55" }}>
          {archive.objectives} objectives · {archive.questions} practice questions · {archive.baseline} baseline questions · {archive.videos} videos · {archive.bookNotes} book-note pages · {archive.examTips} exam tips · {archive.resources} resource links.
        </div>
        <div style={{ fontSize: "9px", color: palette.c3, marginTop: "6px", lineHeight: "1.45" }}>
          These counts are what the tracker holds. They are not a log of finished work.
        </div>
      </div>
    </>
  );
}
