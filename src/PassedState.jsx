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

function SpeedrunDay({ label, text }) {
  return (
    <div style={{ padding: "8px 0", borderTop: `1px solid ${palette.c1}` }}>
      <div style={{ fontSize: "8px", letterSpacing: "0.08em", textTransform: "uppercase", color: palette.c6, fontWeight: "700" }}>{label}</div>
      <div style={{ fontSize: "12px", color: palette.c9, marginTop: "2px" }}>{text}</div>
    </div>
  );
}

export function StudyRecap({ onOpenTab }) {
  return (
    <>
      <div style={c.sec}>🍬 How I studied</div>
      <div style={c.card}>
        <div style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: palette.c6, fontWeight: "700" }}>Speedrun 🍡</div>
        <div style={{ fontSize: "16px", fontWeight: "700", color: palette.c9, margin: "6px 0 8px", letterSpacing: "-0.01em", lineHeight: "1.35" }}>
          Friday, and the morning of the exam.
        </div>
        <div style={{ fontSize: "12px", color: palette.c9, lineHeight: "1.6" }}>
          The studying was a speedrun. Friday, December 4, and Saturday morning, December 5: practice exams, and drilling the objective videos. Then the exam.
        </div>
        <div style={{ marginTop: "12px" }}>
          <SpeedrunDay label="Friday, Dec 4" text="Practice exams and the objective videos." />
          <SpeedrunDay label="Saturday, Dec 5, morning" text="Same again, then the exam." />
        </div>
        <div style={{ fontSize: "10px", color: palette.c7, lineHeight: "1.5", marginTop: "12px" }}>
          Practice-exam scores and a video count were not saved. The videos and notes are still here.
        </div>
        <button type="button" onClick={() => onOpenTab("videos")} style={{ ...pillButton, marginTop: "12px" }}>
          Objective videos
        </button>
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

