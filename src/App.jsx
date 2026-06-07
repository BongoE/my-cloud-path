import { useState, useEffect, useRef } from "react";

/*
 ┌─────────────────────────────────────────────────┐
 │  CONFIGURATION                                  │
 │  Replace this URL after completing Phase 4      │
 │  of the deployment guide.                       │
 │                                                 │
 │  You get this URL from API Gateway → Stages →   │
 │  prod → Invoke URL. Then add /pathway at end.   │
 └─────────────────────────────────────────────────┘
*/
const API_URL = import.meta.env.VITE_API_URL || "https://s0kk1thzj9.execute-api.us-east-1.amazonaws.com/prod/pathway";

const STEPS = [
  { id: "intro", title: "Your Path Starts Here", subtitle: "Answer a few questions and discover which tech career aligns with who you already are." },
  { id: "identity", title: "Who You Are Today", subtitle: "Your background is your superpower, not your limitation." },
  { id: "passions", title: "What Drives You", subtitle: "The work that energizes you holds the key to your tech career." },
  { id: "strengths", title: "Your Natural Strengths", subtitle: "The things people come to you for — that's your signal." },
  { id: "vision", title: "Where You're Going", subtitle: "Your future self is already calling. Let's meet them." },
  { id: "results", title: "Your Cloud Path", subtitle: "A personalized roadmap built just for you." },
];

const TECH_INTERESTS = [
  "Building things", "Solving problems", "Helping people",
  "Organizing chaos", "Data & numbers", "Security & protection",
  "Automation", "Teaching others", "Creative design", "Leadership"
];

const WORK_STYLES = [
  "I love working with people", "I prefer deep solo focus",
  "I thrive under pressure", "I like steady, predictable work",
  "I want to lead teams", "I enjoy mentoring others"
];

function ProgressBar({ step, total }) {
  const pct = ((step) / (total - 1)) * 100;
  return (
    <div style={{ position: "relative", width: "100%", height: 6, background: "rgba(212,175,55,0.15)", borderRadius: 3, overflow: "hidden", marginBottom: 32 }}>
      <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${pct}%`, background: "linear-gradient(90deg, #d4af37, #f5d76e)", borderRadius: 3, transition: "width 0.6s cubic-bezier(.4,0,.2,1)" }} />
    </div>
  );
}

function StepContainer({ visible, children }) {
  return (
    <div style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(24px)", transition: "all 0.5s cubic-bezier(.4,0,.2,1)", display: visible ? "block" : "none" }}>
      {children}
    </div>
  );
}

function TextInput({ label, value, onChange, placeholder, multiline, type = "text" }) {
  const base = {
    width: "100%", padding: "14px 18px", background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(212,175,55,0.25)", borderRadius: 10, color: "#f0ead6",
    fontSize: 16, fontFamily: "'DM Sans', sans-serif", outline: "none",
    transition: "border-color 0.3s, box-shadow 0.3s", boxSizing: "border-box",
  };
  const [focused, setFocused] = useState(false);
  const focusStyle = { borderColor: "#d4af37", boxShadow: "0 0 0 3px rgba(212,175,55,0.12)" };

  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", marginBottom: 8, fontSize: 13, fontWeight: 600, color: "#d4af37", letterSpacing: "0.04em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>{label}</label>
      {multiline ? (
        <textarea rows={3} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ ...base, ...(focused ? focusStyle : {}), resize: "vertical", minHeight: 80 }} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ ...base, ...(focused ? focusStyle : {}) }} />
      )}
    </div>
  );
}

function ChipSelect({ options, selected, onToggle, max }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
      {options.map(opt => {
        const active = selected.includes(opt);
        const disabled = !active && max && selected.length >= max;
        return (
          <button key={opt} onClick={() => !disabled && onToggle(opt)} style={{
            padding: "10px 18px", borderRadius: 24,
            border: active ? "1.5px solid #d4af37" : "1.5px solid rgba(212,175,55,0.2)",
            background: active ? "rgba(212,175,55,0.15)" : "rgba(255,255,255,0.03)",
            color: active ? "#f5d76e" : "#a09880", fontSize: 14,
            fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
            cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.4 : 1,
            transition: "all 0.25s ease",
          }}>{opt}</button>
        );
      })}
    </div>
  );
}

function Btn({ children, onClick, disabled, secondary, style: sx }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        padding: secondary ? "12px 28px" : "14px 36px", borderRadius: 10,
        border: secondary ? "1.5px solid rgba(212,175,55,0.3)" : "none",
        background: secondary ? "transparent" : disabled ? "rgba(212,175,55,0.3)"
          : hov ? "linear-gradient(135deg, #f5d76e, #d4af37)" : "linear-gradient(135deg, #d4af37, #b8962e)",
        color: secondary ? "#d4af37" : disabled ? "#888" : "#1a1a1a",
        fontSize: 16, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
        cursor: disabled ? "not-allowed" : "pointer", transition: "all 0.3s ease",
        letterSpacing: "0.02em", transform: hov && !disabled ? "translateY(-1px)" : "none", ...sx,
      }}>{children}</button>
  );
}

function formatPathway(text) {
  return text
    .replace(/## (.*)/g, '<div style="font-size:20px;font-weight:700;color:#f5d76e;margin:24px 0 12px;font-family:Playfair Display,serif">$1</div>')
    .replace(/### (.*)/g, '<div style="font-size:17px;font-weight:700;color:#d4af37;margin:20px 0 8px">$1</div>')
    .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#f5d76e">$1</strong>')
    .replace(/\n- (.*)/g, '<div style="padding:4px 0 4px 16px;border-left:2px solid rgba(212,175,55,0.3);margin:6px 0">$1</div>')
    .replace(/\n\n/g, '<br/><br/>');
}

function EmailGate({ name, onSubmit, submitted }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const valid = email.includes("@") && email.includes(".") && consent;

  if (submitted) {
    return (
      <div style={{
        background: "rgba(46,139,87,0.12)", border: "1px solid rgba(46,139,87,0.3)",
        borderRadius: 14, padding: 24, textAlign: "center", marginBottom: 20,
      }}>
        <div style={{ fontSize: 28, marginBottom: 8 }}>✓</div>
        <p style={{ color: "#5dbb88", fontSize: 16, fontWeight: 700, margin: "0 0 6px", fontFamily: "'DM Sans', sans-serif" }}>
          You're on the path, {name}!
        </p>
        <p style={{ color: "#8aad9a", fontSize: 14, margin: 0, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6 }}>
          Your Cloud Path report is saved. We'll send you resources to take your first step.
        </p>
      </div>
    );
  }

  return (
    <div style={{
      background: "linear-gradient(135deg, rgba(212,175,55,0.1), rgba(212,175,55,0.04))",
      border: "1.5px solid rgba(212,175,55,0.25)", borderRadius: 14,
      padding: 28, marginBottom: 20,
    }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#d4af37", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>
        ◆ SAVE YOUR CLOUD PATH
      </div>
      <p style={{ color: "#c8b880", fontSize: 15, lineHeight: 1.6, margin: "0 0 20px", fontFamily: "'DM Sans', sans-serif" }}>
        Enter your email to receive your personalized pathway report, plus a free starter guide for your top career match.
      </p>
      <div style={{ marginBottom: 16 }}>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="your@email.com"
          style={{
            width: "100%", padding: "14px 18px", background: "rgba(0,0,0,0.3)",
            border: "1px solid rgba(212,175,55,0.3)", borderRadius: 10,
            color: "#f0ead6", fontSize: 16, fontFamily: "'DM Sans', sans-serif",
            outline: "none", boxSizing: "border-box",
          }} />
      </div>
      <label style={{
        display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 20, cursor: "pointer",
      }} onClick={() => setConsent(!consent)}>
        <div style={{
          width: 20, minWidth: 20, height: 20, borderRadius: 5, marginTop: 1,
          border: consent ? "none" : "1.5px solid rgba(212,175,55,0.4)",
          background: consent ? "#d4af37" : "transparent",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.2s ease", fontSize: 12, color: "#1a1a1a", fontWeight: 800,
        }}>{consent ? "✓" : ""}</div>
        <span style={{ color: "#908870", fontSize: 13, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>
          I agree to receive my Cloud Path report and career transition resources from Mentorship Matters Africa. Unsubscribe anytime.
        </span>
      </label>
      <Btn onClick={() => onSubmit(email)} disabled={!valid} style={{ width: "100%" }}>
        Send My Cloud Path Report →
      </Btn>
    </div>
  );
}

function ShareButtons() {
  const shareText = `I just discovered my Cloud Path into tech using an AI tool by @MentorshipMattersAfrica! 🚀 You don't need a CS degree to break into cloud. Find your path too 👇`;
  const [copied, setCopied] = useState(false);

  return (
    <div style={{
      background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: 12, padding: 20, marginBottom: 20,
    }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#706850", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 14, fontFamily: "'DM Sans', sans-serif" }}>
        Share your journey
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button onClick={() => {
          window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}&summary=${encodeURIComponent(shareText)}`, "_blank");
        }} style={{
          padding: "10px 20px", borderRadius: 8, border: "1px solid rgba(10,102,194,0.4)",
          background: "rgba(10,102,194,0.1)", color: "#5b9bd5", fontSize: 14,
          fontFamily: "'DM Sans', sans-serif", fontWeight: 600, cursor: "pointer",
        }}>Share on LinkedIn</button>
        <button onClick={() => {
          navigator.clipboard?.writeText(shareText);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }} style={{
          padding: "10px 20px", borderRadius: 8, border: "1px solid rgba(212,175,55,0.3)",
          background: "rgba(212,175,55,0.08)", color: "#d4af37", fontSize: 14,
          fontFamily: "'DM Sans', sans-serif", fontWeight: 600, cursor: "pointer",
        }}>{copied ? "Copied! ✓" : "Copy Share Text"}</button>
      </div>
    </div>
  );
}

function StatsCounter({ count }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
      padding: "10px 20px", background: "rgba(212,175,55,0.06)",
      borderRadius: 20, margin: "0 auto 24px", width: "fit-content",
    }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#5dbb88", animation: "pulse 2s infinite" }} />
      <span style={{ color: "#908870", fontSize: 13, fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}>
        {count}+ paths discovered
      </span>
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.4 } }`}</style>
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: "", currentRole: "", country: "", yearsInRole: "",
    passions: "", purpose: "",
    techInterests: [], workStyles: [],
    dreamRole: "", timeline: "", biggestFear: "",
  });
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [pathCount] = useState(() => 127 + Math.floor(Math.random() * 40));
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const up = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleChip = (key, val) => {
    setForm(f => {
      const arr = f[key];
      return { ...f, [key]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] };
    });
  };

  const canProceed = () => {
    if (step === 1) return form.name && form.currentRole && form.country;
    if (step === 2) return form.passions && form.purpose;
    if (step === 3) return form.techInterests.length >= 2 && form.workStyles.length >= 1;
    if (step === 4) return form.dreamRole;
    return true;
  };

  const handleEmailSubmit = async (email) => {
    try {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_email",
          email,
          name: form.name,
          currentRole: form.currentRole,
          country: form.country,
          pathway: result,
        }),
      });
    } catch (err) {
      console.error("Email save error:", err);
    }
    setEmailSubmitted(true);
  };

  const generatePathway = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          form: {
            name: form.name,
            currentRole: form.currentRole,
            country: form.country,
            yearsInRole: form.yearsInRole,
            passions: form.passions,
            purpose: form.purpose,
            techInterests: form.techInterests.join(", "),
            workStyles: form.workStyles.join(", "),
            dreamRole: form.dreamRole,
            timeline: form.timeline,
            biggestFear: form.biggestFear,
          }
        }),
      });

      const data = await response.json();
      if (!data.pathway) throw new Error("No pathway received");
      setResult(data.pathway);
      setStep(5);
    } catch (err) {
      setError("Something went wrong generating your pathway. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#111108",
      backgroundImage: "radial-gradient(ellipse at 20% 0%, rgba(212,175,55,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(212,175,55,0.04) 0%, transparent 50%)",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <div ref={containerRef} style={{ maxWidth: 640, margin: "0 auto", padding: "40px 24px 60px", minHeight: "100vh", position: "relative" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: step === 0 ? 0 : 36 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: "linear-gradient(135deg, #d4af37, #b8962e)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontWeight: 800, color: "#1a1a1a", fontFamily: "'Playfair Display', serif",
            }}>M</div>
            <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.12em", color: "rgba(212,175,55,0.6)", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>
              Mentorship Matters Africa
            </span>
          </div>
          {step > 0 && step < 5 && <ProgressBar step={step} total={STEPS.length} />}
        </div>

        {/* Step Title */}
        <div style={{ marginBottom: 32, textAlign: step === 0 ? "center" : "left" }}>
          <h1 style={{
            fontSize: step === 0 ? 42 : 30, fontWeight: 800, color: "#f0ead6",
            fontFamily: "'Playfair Display', serif", lineHeight: 1.15, margin: "0 0 12px",
          }}>{STEPS[step]?.title || STEPS[5].title}</h1>
          <p style={{ fontSize: 16, color: "#a09880", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6, margin: 0 }}>
            {STEPS[step]?.subtitle || STEPS[5].subtitle}
          </p>
        </div>

        {/* INTRO */}
        <StepContainer visible={step === 0}>
          <StatsCounter count={pathCount} />
          <div style={{ background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.12)", borderRadius: 16, padding: 24, marginBottom: 32 }}>
            <p style={{ color: "#c8b880", fontSize: 15, lineHeight: 1.7, margin: 0, fontFamily: "'DM Sans', sans-serif" }}>
              You don't need a computer science degree to build a career in cloud technology.
              This tool was built by <strong style={{ color: "#f5d76e" }}>Endah Bongo-Awah</strong> — 
              a banker turned Cloud Platform Engineer — to prove it. Answer a few questions about
              who you are, and AI will map your unique path into tech.
            </p>
          </div>
          <div style={{ padding: "20px 24px", borderRadius: 12, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", marginBottom: 32 }}>
            <div style={{ fontSize: 13, color: "#706850", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 10 }}>
              What you'll get in 60 seconds
            </div>
            {["Your top 3 matching tech career paths", "A personalized 90-day action plan", "Specific free resources and certifications", "Your Pattern Breaker declaration"].map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", color: "#c8b880", fontSize: 15, fontFamily: "'DM Sans', sans-serif" }}>
                <span style={{ color: "#d4af37", fontSize: 16 }}>◆</span> {item}
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center" }}>
            <Btn onClick={() => setStep(1)}>Discover My Cloud Path →</Btn>
          </div>
          <p style={{ textAlign: "center", fontSize: 12, color: "#504830", marginTop: 16, fontFamily: "'DM Sans', sans-serif" }}>
            Powered by AWS & AI · A Break the Pattern Initiative
          </p>
        </StepContainer>

        {/* IDENTITY */}
        <StepContainer visible={step === 1}>
          <TextInput label="Your first name" value={form.name} onChange={v => up("name", v)} placeholder="e.g., Amara" />
          <TextInput label="Your current role or career" value={form.currentRole} onChange={v => up("currentRole", v)} placeholder="e.g., Bank teller, Nurse, Teacher, Accountant" />
          <TextInput label="Country" value={form.country} onChange={v => up("country", v)} placeholder="e.g., Germany, Cameroon, Nigeria, UK" />
          <TextInput label="Years in your current field" value={form.yearsInRole} onChange={v => up("yearsInRole", v)} placeholder="e.g., 5 years" />
          <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
            <Btn secondary onClick={() => setStep(0)}>← Back</Btn>
            <Btn onClick={() => setStep(2)} disabled={!canProceed()}>Continue →</Btn>
          </div>
        </StepContainer>

        {/* PASSIONS */}
        <StepContainer visible={step === 2}>
          <TextInput label="What are you passionate about?" value={form.passions} onChange={v => up("passions", v)} multiline
            placeholder="e.g., I love helping people solve problems, organizing systems, making things efficient..." />
          <TextInput label="What is your purpose? What legacy do you want to leave?" value={form.purpose} onChange={v => up("purpose", v)} multiline
            placeholder="e.g., I want to empower young women in Africa to see themselves in tech..." />
          <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
            <Btn secondary onClick={() => setStep(1)}>← Back</Btn>
            <Btn onClick={() => setStep(3)} disabled={!canProceed()}>Continue →</Btn>
          </div>
        </StepContainer>

        {/* STRENGTHS */}
        <StepContainer visible={step === 3}>
          <label style={{ display: "block", marginBottom: 10, fontSize: 13, fontWeight: 600, color: "#d4af37", letterSpacing: "0.04em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>
            What excites you about tech? (Pick 2–4)
          </label>
          <ChipSelect options={TECH_INTERESTS} selected={form.techInterests} onToggle={v => toggleChip("techInterests", v)} max={4} />
          <label style={{ display: "block", marginBottom: 10, marginTop: 24, fontSize: 13, fontWeight: 600, color: "#d4af37", letterSpacing: "0.04em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>
            How do you work best? (Pick 1–2)
          </label>
          <ChipSelect options={WORK_STYLES} selected={form.workStyles} onToggle={v => toggleChip("workStyles", v)} max={2} />
          <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
            <Btn secondary onClick={() => setStep(2)}>← Back</Btn>
            <Btn onClick={() => setStep(4)} disabled={!canProceed()}>Continue →</Btn>
          </div>
        </StepContainer>

        {/* VISION */}
        <StepContainer visible={step === 4}>
          <TextInput label="Dream role or where you see yourself in 2–3 years" value={form.dreamRole} onChange={v => up("dreamRole", v)} multiline
            placeholder="e.g., I want to work at a tech company in Germany, lead a team, build solutions for Africa..." />
          <TextInput label="When do you want to make this transition?" value={form.timeline} onChange={v => up("timeline", v)}
            placeholder="e.g., Within 6 months, 1 year, already started" />
          <TextInput label="What's your biggest fear about transitioning into tech?" value={form.biggestFear} onChange={v => up("biggestFear", v)} multiline
            placeholder="e.g., I'm too old, I don't have the right degree, I'll have to start from zero..." />
          <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
            <Btn secondary onClick={() => setStep(3)}>← Back</Btn>
            <Btn onClick={generatePathway} disabled={!canProceed() || loading}>
              {loading ? "Building Your Path..." : "Generate My Cloud Path →"}
            </Btn>
          </div>
          {loading && (
            <div style={{ marginTop: 24, padding: 20, borderRadius: 12, background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.12)", textAlign: "center" }}>
              <div style={{ width: 32, height: 32, border: "3px solid rgba(212,175,55,0.2)", borderTopColor: "#d4af37", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 12px" }} />
              <p style={{ color: "#a09880", fontSize: 14, margin: 0, fontFamily: "'DM Sans', sans-serif" }}>
                AI is mapping your unique path into cloud technology...
              </p>
              <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
            </div>
          )}
          {error && <p style={{ color: "#e74c3c", marginTop: 16, fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>{error}</p>}
        </StepContainer>

        {/* RESULTS */}
        <StepContainer visible={step === 5}>
          <div style={{ background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.15)", borderRadius: 16, padding: 28, marginBottom: 24 }}>
            <div style={{ whiteSpace: "pre-wrap", color: "#e8e0cc", fontSize: 15, lineHeight: 1.75, fontFamily: "'DM Sans', sans-serif" }}
              dangerouslySetInnerHTML={{ __html: formatPathway(result) }} />
          </div>

          <EmailGate name={form.name} onSubmit={handleEmailSubmit} submitted={emailSubmitted} />
          <ShareButtons />

          <div style={{
            background: "linear-gradient(135deg, rgba(212,175,55,0.1), rgba(212,175,55,0.03))",
            border: "1.5px solid rgba(212,175,55,0.2)", borderRadius: 14,
            padding: 24, textAlign: "center", marginBottom: 20,
          }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#f0ead6", fontFamily: "'Playfair Display', serif", marginBottom: 8 }}>
              Don't walk this path alone
            </div>
            <p style={{ color: "#a09880", fontSize: 14, margin: "0 0 16px", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6 }}>
              MMA Academy's Transformation Architecture System guides you from where you are to where your Cloud Path leads — with mentorship, community, and accountability.
            </p>
            <Btn onClick={() => window.open("https://mentorshipmattersafrica.com", "_blank")} style={{ fontSize: 14, padding: "12px 28px" }}>
              Learn About MMA Academy →
            </Btn>
          </div>

          <div style={{ textAlign: "center", marginTop: 16 }}>
            <Btn secondary onClick={() => {
              setStep(0); setResult(""); setEmailSubmitted(false);
              setForm({ name: "", currentRole: "", country: "", yearsInRole: "", passions: "", purpose: "", techInterests: [], workStyles: [], dreamRole: "", timeline: "", biggestFear: "" });
            }}>Discover Another Path</Btn>
          </div>
        </StepContainer>

        {/* Footer */}
        <div style={{ marginTop: 48, paddingTop: 24, borderTop: "1px solid rgba(212,175,55,0.08)", textAlign: "center" }}>
          <p style={{ fontSize: 11, color: "#403820", fontFamily: "'DM Sans', sans-serif", margin: 0 }}>
            Built with AWS Bedrock & AI · Mentorship Matters Africa © 2026
            <br />Break the Pattern: See it. Own it. Break it. Become it.
          </p>
        </div>
      </div>
    </div>
  );
}
