import { c, palette } from "./theme";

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

export function formatLongDate(iso, withWeekday = true) {
  const options = withWeekday
    ? { weekday: "long", month: "long", day: "numeric", year: "numeric" }
    : { month: "long", day: "numeric", year: "numeric" };
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", options);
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

const PLANS_ALONG_THE_WAY = [
  { title: "Original plan", range: "Oct 23 – Nov 14" },
  { title: "November 13 restart", range: "Nov 13 – Nov 28" },
  { title: "November 30 cram", range: "Nov 30 – Dec 5" },
];

// Udemy "CompTIA CySA+ (CS0-003) Practice Exams", full-length, practice mode.
// Percents and question counts are the ones on the result screens.
const PRACTICE_EXAMS = [
  {
    id: "pe1",
    title: "Practice Exam 1",
    detail: "Practice mode · attempt 2",
    correct: 55,
    total: 90,
    pct: 61,
    duration: "2h 6m",
    when: "Fri, Dec 4, 4:57 PM",
  },
  {
    id: "pe2",
    title: "Practice Exam 2",
    detail: "Practice mode · attempt 1",
    correct: 54,
    total: 90,
    pct: 60,
    duration: "1h 40m",
    when: "Fri, Dec 4, 10:37 PM",
  },
];

const PRACTICE_DOMAINS = [
  {
    name: "Security Operations",
    color: palette.c6,
    exams: [
      { label: "Exam 1", pct: 47, questions: 30 },
      { label: "Exam 2", pct: 57, questions: 30 },
    ],
  },
  {
    name: "Vulnerability Management",
    color: palette.c8,
    exams: [
      { label: "Exam 1", pct: 61, questions: 28 },
      { label: "Exam 2", pct: 44, questions: 27 },
    ],
  },
  {
    name: "Incident Response and Management",
    color: palette.c5,
    exams: [
      { label: "Exam 1", pct: 61, questions: 18 },
      { label: "Exam 2", pct: 67, questions: 18 },
    ],
  },
  {
    name: "Reporting and Communication",
    color: palette.c4,
    exams: [
      { label: "Exam 1", pct: 93, questions: 14 },
      { label: "Exam 2", pct: 87, questions: 15 },
    ],
  },
];

function PracticeExamCard({ exam }) {
  return (
    <div style={{ flex: "1 1 200px", border: `1px solid ${palette.c2}`, borderRadius: "8px", padding: "12px", background: palette.white }}>
      <div style={{ fontSize: "8px", letterSpacing: "0.08em", textTransform: "uppercase", color: palette.c6, fontWeight: "700" }}>{exam.title}</div>
      <div style={{ fontSize: "28px", fontWeight: "700", color: palette.c9, lineHeight: "1.1", marginTop: "4px" }}>{exam.pct}%</div>
      <div style={{ fontSize: "11px", color: palette.c9, marginTop: "2px" }}>{exam.correct}/{exam.total} correct</div>
      <div style={{ fontSize: "10px", color: palette.c7, marginTop: "6px", lineHeight: "1.45" }}>
        {exam.detail}<br />
        {exam.duration} · {exam.when}
      </div>
    </div>
  );
}

function DomainCompare() {
  return PRACTICE_DOMAINS.map((domain) => (
    <div key={domain.name} style={{ marginTop: "10px" }}>
      <div style={{ fontSize: "10px", fontWeight: "700", color: domain.color, marginBottom: "4px" }}>{domain.name}</div>
      {domain.exams.map((exam) => (
        <div key={exam.label} style={{ marginBottom: "4px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", marginBottom: "2px" }}>
            <span style={{ fontSize: "9px", color: palette.c7 }}>{exam.label}</span>
            <span style={{ fontSize: "9px", fontWeight: "700", color: palette.c9 }}>{exam.pct}% · {exam.questions} q</span>
          </div>
          <div style={{ height: "5px", background: palette.c1, borderRadius: "3px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${exam.pct}%`, background: domain.color, borderRadius: "3px", opacity: exam.label === "Exam 2" ? 0.55 : 1 }} />
          </div>
        </div>
      ))}
    </div>
  ));
}

export function StudyRecap({ onOpenTab }) {
  return (
    <>
      <div style={c.sec}>🍬 How I studied</div>
      <div style={c.card}>
        <div style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: palette.c6, fontWeight: "700" }}>Speedrun 🍡</div>
        <div style={{ fontSize: "16px", fontWeight: "700", color: palette.c9, margin: "6px 0 8px", letterSpacing: "-0.01em", lineHeight: "1.35" }}>
          About 60% Friday night. 794 on Saturday.
        </div>
        <div style={{ fontSize: "12px", color: palette.c9, lineHeight: "1.6" }}>
          Two full-length practice exams on Friday, December 4, plus the objective videos that day and Saturday morning. Then the real exam.
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}>
          {PRACTICE_EXAMS.map((exam) => <PracticeExamCard key={exam.id} exam={exam} />)}
          <div style={{ flex: "1 1 160px", border: `1px solid ${palette.success}`, borderRadius: "8px", padding: "12px", background: "rgba(63,143,95,0.05)" }}>
            <div style={{ fontSize: "8px", letterSpacing: "0.08em", textTransform: "uppercase", color: palette.successText, fontWeight: "700" }}>Real exam</div>
            <div style={{ fontSize: "28px", fontWeight: "700", color: palette.c9, lineHeight: "1.1", marginTop: "4px" }}>{EXAM_RESULT.score}</div>
            <div style={{ fontSize: "11px", color: palette.c9, marginTop: "2px" }}>Pass {EXAM_RESULT.passingScore}</div>
            <div style={{ fontSize: "10px", color: palette.c7, marginTop: "6px", lineHeight: "1.45" }}>
              Saturday, Dec 5<br />
              Scale {EXAM_RESULT.scaleMin}–{EXAM_RESULT.scaleMax}
            </div>
          </div>
        </div>
        <div style={{ fontSize: "9px", color: palette.c7, lineHeight: "1.45", marginTop: "10px" }}>
          CompTIA CySA+ (CS0-003) Practice Exams on Udemy. Percent correct is practice mode, not the 100–900 exam scale.
        </div>

        <div style={{ fontSize: "8px", letterSpacing: "0.1em", textTransform: "uppercase", color: palette.c6, fontWeight: "700", marginTop: "16px" }}>By domain</div>
        <DomainCompare />

        <div style={{ padding: "10px 0 0", marginTop: "8px", borderTop: `1px solid ${palette.c1}` }}>
          <div style={{ fontSize: "8px", letterSpacing: "0.08em", textTransform: "uppercase", color: palette.c6, fontWeight: "700" }}>Videos</div>
          <div style={{ fontSize: "12px", color: palette.c9, marginTop: "2px", lineHeight: "1.5" }}>
            Drilled the objective videos on Friday and Saturday morning. A count of those plays was not saved.
          </div>
          <button type="button" onClick={() => onOpenTab("videos")} style={{ ...pillButton, marginTop: "10px" }}>
            Objective videos
          </button>
        </div>

        <details style={{ marginTop: "14px" }}>
          <summary style={{ cursor: "pointer", fontSize: "9px", letterSpacing: "0.08em", textTransform: "uppercase", color: palette.c6, fontWeight: "700" }}>
            Plans I made along the way
          </summary>
          <div style={{ marginTop: "8px", fontSize: "10px", color: palette.c7, lineHeight: "1.5" }}>
            Cute schedules. They stayed plans.
          </div>
          {PLANS_ALONG_THE_WAY.map((plan) => (
            <div key={plan.title} style={{ fontSize: "10.5px", color: palette.c9, padding: "4px 0", borderBottom: `1px solid ${palette.c1}` }}>
              <span style={{ fontWeight: "700" }}>{plan.title}</span>
              <span style={{ color: palette.c7 }}> · {plan.range}</span>
            </div>
          ))}
          <button type="button" onClick={() => onOpenTab("plan")} style={{ ...pillButton, marginTop: "10px" }}>
            Open the plan
          </button>
        </details>
      </div>
    </>
  );
}

