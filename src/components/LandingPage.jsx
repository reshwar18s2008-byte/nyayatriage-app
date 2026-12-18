import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowDown, ArrowRight, Gavel, Landmark, Layers3, ScanLine, ShieldCheck, Sparkles } from 'lucide-react';
import MagneticButton from './MagneticButton.jsx';
import SpotlightCard from './SpotlightCard.jsx';

const team = [
  ['Reshwar S', '1BY23CS005'],
  ['Riya Biswas', '1BY23CS864'],
  ['Kushisree Suresh', '1BY23CS313'],
  ['Aarush Dayesh Naik', '1BY23CS0325']
];

export default function LandingPage({ navigate, signedIn }) {
  const reduceMotion = useReducedMotion();
  const [priorityMode, setPriorityMode] = useState(false);
  const [deadline, setDeadline] = useState(8);
  const [delay, setDelay] = useState(7);
  const [vulnerability, setVulnerability] = useState(6);
  const { scrollYProgress } = useScroll();
  const eased = useSpring(scrollYProgress, { stiffness: 140, damping: 32 });

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => setPriorityMode((value) => !value), 3000);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const cui = Math.min(10, ((deadline * 0.42) + (delay * 0.31) + (vulnerability * 0.27)));
  const tier = cui >= 8 ? ['CRITICAL EMBER', '#F06449'] : cui >= 5 ? ['HIGH AMBER', '#DEC06B'] : ['STANDARD STEEL', '#7F8DA5'];

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start'
  });

  return (
    <div className="landing-page">
      <motion.div aria-hidden="true" className="scroll-progress" style={{ scaleX: eased }} />

      <header className="public-nav">
        <a href="#home" className="public-brand" data-cursor="interactive">
          <span className="brand-monogram">N</span>
          <span><strong>NyayaTriage<span>.</span></strong><small>e-Courts AI</small></span>
        </a>
        <nav aria-label="Public sections">
          {[['Overview', 'home'], ['How It Works', 'how'], ['Live Preview', 'preview'], ['Team', 'team']].map(([label, id]) => (
            <button key={id} onClick={() => scrollTo(id)} data-cursor="interactive">{label}</button>
          ))}
        </nav>
        <div className="public-nav-actions">
          {signedIn ? (
            <MagneticButton onClick={() => navigate('workspace')} className="nav-solid">Open Workspace <ArrowRight size={14} /></MagneticButton>
          ) : (
            <>
              <MagneticButton onClick={() => navigate('auth')} className="nav-ghost">Sign In</MagneticButton>
              <MagneticButton onClick={() => navigate('auth')} className="nav-solid">Get Started</MagneticButton>
            </>
          )}
        </div>
      </header>

      <main>
        <section id="home" className="landing-hero scroll-section">
          <motion.div className="hero-copy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }}>
            <div className="eyebrow"><span /> AUTOMATED COURT CASE PRIORITIZER · IDT INNOVATION</div>
            <h1>Justice shouldn't wait<br /><em>at the back of the line.</em></h1>
            <p>NyayaTriage replaces blind FIFO queues with transparent Composite Urgency Indexing (CUI), bilingual document intelligence, and citation-linked judge briefs.</p>
            <div className="hero-actions">
              <MagneticButton onClick={() => navigate(signedIn ? 'workspace' : 'auth')} className="champagne-cta">Launch Platform <ArrowRight size={15} /></MagneticButton>
              <MagneticButton onClick={() => scrollTo('how')} className="hairline-cta">See How It Works <ArrowDown size={15} /></MagneticButton>
            </div>
            <div className="live-stat"><span>●</span> 100 Simulated Dockets · 4 Indian Languages · &lt;1s Triage Scoring</div>
          </motion.div>

          <SpotlightCard className="priority-preview" intensity={2}>
            <div className="preview-head">
              <div><small>LIVE QUEUE</small><strong>Priority stream</strong></div>
              <div className="preview-toggle">
                <button onClick={() => setPriorityMode(false)} className={!priorityMode ? 'active' : ''}>FIFO</button>
                <button onClick={() => setPriorityMode(true)} className={priorityMode ? 'active' : ''}>AI CUI</button>
              </div>
            </div>
            <div className="queue-visual">
              <div className="queue-lane"><span>FIFO BACKLOG</span><div className="queue-capsule" style={{ transform: priorityMode ? 'translate(0, 86px)' : 'translate(0, 18px)' }}>Routine adjournment <b>#47</b></div></div>
              <svg viewBox="0 0 260 210" aria-label="Priority reordering track">
                <path d="M20 168 C85 168 75 42 140 42 S220 86 240 42" fill="none" stroke="rgba(222,192,107,.22)" strokeDasharray="4 7" />
                <path d="M20 168 C72 168 180 168 240 168" fill="none" stroke="rgba(222,192,107,.08)" />
                <motion.circle cx={priorityMode ? 240 : 20} cy={priorityMode ? 42 : 168} r="5" fill="#F06449" animate={{ cx: priorityMode ? 240 : 20, cy: priorityMode ? 42 : 168 }} />
              </svg>
              <div className="queue-lane right"><span>AI CUI PRIORITY</span><div className={`queue-capsule urgent ${priorityMode ? 'visible' : ''}`}>Life & liberty bail <b>#01</b></div></div>
            </div>
            <div className="preview-foot"><span>Urgent wait cut</span><strong>{priorityMode ? '−68%' : '—'}</strong><small>{priorityMode ? 'urgent matters accelerated' : 'showing baseline queue'}</small></div>
          </SpotlightCard>
        </section>

        <section className="ticker-section" aria-label="Platform capabilities">
          <div className="ticker-track">
            {[...[
              'Composite Urgency Index (CUI)', 'Kannada / Hindi / Tamil / English Intake', 'Citation-Verified 1-Page Briefs',
              'Statutory Deadline Radar', 'Group Batch Hearing Clusters', 'Presiding Judge & Registry Views', 'ESP32 / Pico Docket Console Ready'
            ], ...[
              'Composite Urgency Index (CUI)', 'Kannada / Hindi / Tamil / English Intake', 'Citation-Verified 1-Page Briefs'
            ]].map((item, i) => <span key={i}><Sparkles size={12} /> {item}</span>)}
          </div>
        </section>

        <section id="preview" className="comparison-section scroll-section">
          <div className="section-heading"><small>THE BREAKTHROUGH</small><h2>From chronology to consequence.</h2></div>
          <div className="comparison-grid">
            <SpotlightCard className="comparison-card fifo-card">
              <small>TRADITIONAL</small><h3>FIFO Queue</h3>
              <div className="case-stack"><div /><div /><motion.div className="urgent-card" animate={{ opacity: [1, .55, 1] }} transition={{ repeat: Infinity, duration: 2 }}>Urgent bail petition <b>POSITION 47</b></motion.div><div /></div>
            </SpotlightCard>
            <SpotlightCard className="comparison-card cui-card">
              <small>NYAYATRIAGE AI</small><h3>CUI Engine</h3>
              <div className="case-stack"><motion.div className="urgent-card promoted" animate={{ y: [18, 0, 18] }} transition={{ repeat: Infinity, duration: 2.8 }}>Urgent bail petition <b>SLOT #01</b></motion.div><div /><div /><div /></div>
              <div className="batch-chip"><Layers3 size={13} /> Batch grouping applied</div>
            </SpotlightCard>
          </div>
        </section>

        <section id="how" className="pipeline-section scroll-section">
          <div className="section-heading"><small>HOW IT WORKS</small><h2>One filing. Four consequential steps.</h2></div>
          {[
            ['01', 'Multilingual Ingestion', 'Drag-drop scanned petitions in English, Kannada, Hindi, or Tamil. OCR normalizes scripts before NLP extraction.', ScanLine],
            ['02', 'Explainable CUI Scoring', 'Transparent weighted scoring across urgency, vulnerability, statutory deadlines, delay age, and public interest.', ShieldCheck],
            ['03', 'Citation-Linked Briefs', 'A crisp one-page judge summary links every insight directly to the source clause or source paragraph.', Landmark],
            ['04', 'Cause List & Hardware Sync', 'Judge approval, Registry publication, batch clustering, and optional courtroom console integration.', Gavel]
          ].map(([num, title, text, Icon], index) => (
            <motion.article className="pipeline-step" key={num} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }}>
              <div className="pipeline-number">{num}</div>
              <div className="pipeline-copy"><Icon size={18} /><h3>{title}</h3><p>{text}</p></div>
              <div className="pipeline-preview"><div className="preview-layer l1" /><div className="preview-layer l2" /><div className="preview-layer l3"><span>LIVE MODULE {num}</span><strong>{title}</strong><i /></div></div>
            </motion.article>
          ))}
        </section>

        <section className="playground-section scroll-section">
          <SpotlightCard className="playground-card">
            <div className="playground-copy"><small>PLAY WITH THE ENGINE</small><h2>Composite Urgency Index</h2><p>Move the inputs. Watch the explainable score respond in real time.</p></div>
            <div className="gauge-wrap">
              <svg viewBox="0 0 220 220" className="cui-gauge" aria-label={`CUI score ${cui.toFixed(1)} out of 10`}>
                <circle cx="110" cy="110" r="82" fill="none" stroke="rgba(255,255,255,.055)" strokeWidth="10" />
                <motion.circle cx="110" cy="110" r="82" fill="none" stroke={tier[1]} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${cui * 51.5} 515`} transform="rotate(-90 110 110)" animate={{ strokeDasharray: `${cui * 51.5} 515` }} />
              </svg>
              <div className="gauge-value"><strong>{cui.toFixed(1)}</strong><span>/ 10.0</span></div>
              <div className="tier-badge" style={{ color: tier[1], borderColor: `${tier[1]}55` }}>{tier[0]}</div>
            </div>
            <div className="range-stack">
              {[
                ['Statutory Deadline Pressure', deadline, setDeadline],
                ['Delay Age (Days)', delay, setDelay],
                ['Vulnerability Severity', vulnerability, setVulnerability]
              ].map(([label, value, setter]) => (
                <label key={label}><span>{label}<b>{value}</b></span><input type="range" min="0" max="10" value={value} onChange={(event) => setter(Number(event.target.value))} /></label>
              ))}
            </div>
          </SpotlightCard>
        </section>

        <section id="team" className="closing-section scroll-section">
          <SpotlightCard className="closing-card">
            <small>READY FOR THE BENCH</small><h2>Ready to step onto the bench?</h2>
            <div>
              <MagneticButton onClick={() => navigate('auth')} className="champagne-cta">Create Account <ArrowRight size={15} /></MagneticButton>
              <MagneticButton onClick={() => navigate('auth')} className="hairline-cta">Try Live Judge Demo</MagneticButton>
            </div>
          </SpotlightCard>
        </section>
      </main>

      <footer>
        <div><strong>Team "Trust the process"</strong><span>BMS Institute of Technology & Management</span><span>1BIDTL108 Innovation and Design Thinking</span></div>
        <div className="team-list">{team.map(([name, usn]) => <span key={usn}><strong>{name}</strong><small>{usn}</small></span>)}</div>
      </footer>
    </div>
  );
}
