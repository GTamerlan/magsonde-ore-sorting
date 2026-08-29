'use client';

import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  ArrowDown, ArrowRight, Atom, Check, CircleGauge, FlaskConical,
  Gauge, LockKeyhole, Scale, ShieldQuestion, Sparkles, X,
} from 'lucide-react';
import { HiddenValueChallenge, ProblemFlow, SensorLens, TargetRockLab } from '@/components/problem-and-sensors';
import { AcousticVsInduction, ParityLab, PhysicsLab } from '@/components/physics-and-parity';
import { ConveyorSimulation, EquationDeck, SignalLab } from '@/components/machine-and-signal';
import { ScientificBadge, SectionHeader } from '@/components/scientific-ui';

type Mode = 'simple' | 'physics';

const RockStage = dynamic(
  () => import('@/components/rock-stage').then((module) => module.RockStage),
  {
    ssr: false,
    loading: () => <div className="rock-loading" aria-hidden="true"><span /></div>,
  },
);

function StorySection({ id, className = '', children }: { id: string; className?: string; children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.section
      id={id}
      className={`story-section ${className}`}
      initial={reduceMotion ? false : { opacity: 0.35, y: 36 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}

export function MagsondeStory() {
  const [mode, setMode] = useState<Mode>('simple');
  const [scan, setScan] = useState(0.58);
  const [isScanning, setIsScanning] = useState(false);
  const [scrollScanning, setScrollScanning] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 28, restDelta: 0.001 });
  const heroRockScale = useTransform(heroProgress, [0, 0.72, 1], [1, 1.22, 2.15]);
  const heroRockOpacity = useTransform(heroProgress, [0, 0.72, 1], [1, 0.9, 0.12]);
  const heroCopyOpacity = useTransform(heroProgress, [0, 0.48, 0.82], [1, 0.7, 0]);
  const physicsMode = mode === 'physics';
  const revealing = isScanning || scrollScanning;

  useMotionValueEvent(heroProgress, 'change', (value) => {
    setScrollScanning(!reduceMotion && value > 0.16);
  });

  return (
    <main className={`site-shell mode-${mode}`}>
      <header className="site-nav" aria-label="Primary navigation">
        <a className="wordmark" href="#top" aria-label="MAGSONDE home">
          <span className="wordmark-mark" aria-hidden="true"><span /><span /></span>
          MAGSONDE
        </a>
        <nav className="nav-links" aria-label="Story sections">
          <a href="#problem">Problem</a><a href="#physics">Physics</a><a href="#machine">Machine</a><a href="#experiment">Experiment</a><a href="#research">Research</a>
        </nav>
        <fieldset className="mode-switch" aria-label="Reading mode">
          <button type="button" className={mode === 'simple' ? 'active' : ''} aria-pressed={mode === 'simple'} onClick={() => setMode('simple')}>SIMPLE</button>
          <button type="button" className={mode === 'physics' ? 'active' : ''} aria-pressed={mode === 'physics'} onClick={() => setMode('physics')}>PHYSICS</button>
        </fieldset>
        <motion.span className="story-progress" style={{ scaleX: progress }} />
      </header>

      <section ref={heroRef} className="hero" id="top" aria-labelledby="hero-title">
        <div className="hero-grid" aria-hidden="true" /><div className="hero-orbit hero-orbit-a" aria-hidden="true" /><div className="hero-orbit hero-orbit-b" aria-hidden="true" />
        <motion.div className="hero-copy" style={{ opacity: reduceMotion ? 1 : heroCopyOpacity }}>
          <div className="eyebrow"><span>POLARITY-CODED MAGNETOACOUSTICS</span><span className="eyebrow-rule" /><span>INVENTION STUDY / 01</span></div>
          <h1 id="hero-title">SEE INSIDE<br /><span>THE ROCK.</span></h1>
          <p className="hero-lede">What if a sorter could interrogate conductive mineral structures hidden inside a rock—before that rock ever reaches the mill?</p>
          <div className="hero-actions"><a className="primary-cta" href="#physics">Explore the physics <ArrowDown size={15} aria-hidden="true" /></a><span className="hypothesis-label">A TESTABLE HYPOTHESIS, NOT A PRODUCT CLAIM</span></div>
        </motion.div>
        <motion.div className="hero-rock" style={{ scale: reduceMotion ? 1 : heroRockScale, opacity: reduceMotion ? 1 : heroRockOpacity }}>
          <RockStage scan={scan} revealing={revealing} />
          <div className="scan-line" style={{ left: `${scan * 100}%` }} aria-hidden="true" />
          <div className="rock-instrument rock-instrument-top"><span>CONCEPTUAL CUTAWAY</span><strong>{revealing ? 'INTERIOR MODEL' : 'SURFACE VIEW'}</strong></div>
          <div className="rock-instrument rock-instrument-bottom"><span>PARTICLE</span><strong>07A-1842</strong></div>
          <div className="scan-hint" aria-hidden="true"><CircleGauge size={14} /> MOVE TO INTERROGATE</div>
          <button
            type="button"
            className="rock-interaction"
            onPointerEnter={() => setIsScanning(true)}
            onPointerLeave={() => setIsScanning(false)}
            onPointerMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); setScan((event.clientX - rect.left) / rect.width); }}
            onFocus={() => setIsScanning(true)}
            onBlur={() => setIsScanning(false)}
            onClick={() => setIsScanning(true)}
            aria-label="Reveal the conceptual conductive sulfide inclusions inside particle 07A-1842"
          />
        </motion.div>
        <div className="hero-side-note"><Atom size={18} aria-hidden="true" /><p>Proposed target<strong>40–80 mm coarse sulfide ore</strong></p></div>
        <div className="hero-foot"><span>SCROLL TO FOLLOW ONE ROCK</span><span className="scroll-track"><i /></span><span>KNOWN PHYSICS / UNPROVEN SORTER</span></div>
      </section>

      <StorySection id="problem" className="problem-section section-contained">
        <SectionHeader act="ACT 01 / 15" kicker="THE PROCESSING PROBLEM" title={<>WHY GRIND A ROCK<br />YOU DON’T NEED?</>} intro={<>Before a mine extracts metal, it grinds rock. A lot of that rock may be uneconomic. Sorting asks a blunt question earlier.</>} />
        <div className="problem-thesis"><span>KEEP THE VALUE.</span><span>REJECT THE MASS.</span><strong>GRIND FEWER TONNES.</strong></div>
        <ProblemFlow />
      </StorySection>

      <StorySection id="sensors" className="sensor-section section-contained">
        <SectionHeader act="ACT 02 / 15" kicker="WHY THIS IS HARD" title={<>THE ROCK DOESN’T TELL YOU<br />WHAT’S INSIDE.</>} intro={<>Two rocks can look alike. One may hide conductive sulfide aggregates; the other may be barren. Existing sensors are excellent—but they measure different things.</>} />
        <HiddenValueChallenge />
        <div className="missing-middle"><span>SURFACE CHEMISTRY</span><i /><strong>THE MISSING MIDDLE</strong><i /><span>BULK STREAM ANALYSIS</span><small>COARSE INDIVIDUAL PARTICLES / HIDDEN CONDUCTIVE TEXTURES</small></div>
        <SensorLens />
      </StorySection>

      <StorySection id="target" className="target-section section-contained">
        <SectionHeader act="ACT 03 / 15" kicker="MEET THE TARGET ROCK" title={<>NOT ALL SULFIDES.<br />NOT ALL TEXTURES.</>} intro={<>The initial test envelope is intentionally narrow: 40–80 mm particles with roughly 0.5–10 mm conductive aggregates or veinlets.</>} />
        <TargetRockLab />
      </StorySection>

      <StorySection id="physics" className="physics-section section-contained">
        <SectionHeader act="ACT 04 / 15" kicker="THE CORE IDEA" title={<>TURN ELECTRICAL<br />CONTRAST INTO SOUND.</>} intro={<>Pulse. Current. Bias. Force. Pressure. Receive. The mechanism is established MAT-MI physics; useful ore discrimination is the unproven part.</>} />
        <PhysicsLab physicsMode={physicsMode} />
      </StorySection>

      <StorySection id="sound" className="sound-section section-contained">
        <SectionHeader act="ACT 05 / 15" kicker="WHY LISTEN FOR SOUND?" title={<>ONE ROCK.<br />TWO PHYSICAL DOMAINS.</>} intro={<>The proposed advantage is not “stronger signal.” It is a different structure: acoustic propagation may carry coarse spatial information after excitation.</>} />
        <AcousticVsInduction />
      </StorySection>

      <StorySection id="parity" className="parity-section section-contained">
        <SectionHeader act="ACT 06 / 15" kicker="THE CONTROL CODE" title={<>SAME ROCK. FOUR STATES.<br />ONE SYMMETRY WE CARE ABOUT.</>} intro={<>The ideal Lorentz source is odd in excitation current and odd in static bias. MAGSONDE uses that causal signature before classification.</>} />
        <ParityLab physicsMode={physicsMode} />
      </StorySection>

      <StorySection id="machine" className="machine-section section-contained">
        <SectionHeader act="ACT 07 / 15" kicker="FROM EXPERIMENT TO MACHINE" title={<>FOLLOW PARTICLE<br />07A-1842.</>} intro={<>The production concept uses two physical bias zones so the same tracked rock experiences +B₀ and −B₀ without reversing a magnet at line speed.</>} />
        <ConveyorSimulation />
      </StorySection>

      <StorySection id="signal" className="signal-section section-contained">
        <SectionHeader act="ACT 08 / 15" kicker="LOOK INSIDE THE SIGNAL" title={<>ARRIVAL TIME IS A CLUE.<br />NOT A TOMOGRAPHY CLAIM.</>} intro={<>Click modeled sources and compare raw, parity, induction, time-of-flight, coherence, and frequency views.</>} />
        <SignalLab />
      </StorySection>

      <StorySection id="equations" className="equation-section section-contained">
        <SectionHeader act="ACT 09 / 15" kicker="FOR PEOPLE WHO WANT THE PHYSICS" title={<>SEVEN EQUATIONS.<br />ONE CAUSAL CHAIN.</>} intro={<>Simple mode keeps the story visual. Physics mode opens the forward model, skin depth, and wavelength tradeoffs.</>} />
        {physicsMode ? <EquationDeck /> : (
          <div className="physics-mode-gate"><div className="gate-orbit"><Atom size={34} /><i /><i /><i /></div><span>PHYSICS MODE LOCKED</span><h3>Want the equations?</h3><p>Open the full Faraday → current → force → source → wave → receiver → parity chain.</p><button type="button" onClick={() => setMode('physics')}>ENTER PHYSICS MODE <ArrowRight size={14} /></button></div>
        )}
      </StorySection>

      <StorySection id="truth" className="truth-section section-contained">
        <SectionHeader act="ACT 10 / 15" kicker="WHAT MAGSONDE IS / ISN’T" title={<>PRECISION BUILDS TRUST.</>} align="center" />
        <div className="truth-table">
          <div className="truth-column truth-is"><span>MAGSONDE IS</span>{['A hypothesis for particle-scale preconcentration','A multimodal magnetoacoustic sorter concept','A physics-controlled classification architecture','A falsifiable industrial use of known principles'].map((item) => <p key={item}><Check size={16} />{item}</p>)}</div>
          <div className="truth-divider"><i /><span>≠</span><i /></div>
          <div className="truth-column truth-isnt"><span>MAGSONDE IS NOT</span>{['A new law of physics','A proven commercial sorter','A universal mineral detector','A replacement for every XRT, XRF, or MR system','A demonstrated high-resolution internal scanner'].map((item) => <p key={item}><X size={16} />{item}</p>)}</div>
        </div>
      </StorySection>

      <StorySection id="novelty" className="novelty-section section-contained">
        <SectionHeader act="ACT 11 / 15" kicker="WHAT MAY ACTUALLY BE NEW?" title={<>THE PHYSICS IS KNOWN.<br />THE SEQUENCE MAY DIFFER.</>} intro={<>No directly matching complete architecture was found in the searched sources. That is not proof of novelty or freedom to operate.</>} />
        <div className="novelty-layers">
          <div className="known-layer"><span>KNOWN</span><strong>MAT-MI physics</strong><p>Conductivity-boundary acoustics demonstrated in phantoms.</p></div>
          <div className="known-layer"><span>KNOWN</span><strong>Electromagnetic ore sorting</strong><p>Inductive sulfide sorting and automatic diversion have decades of prior art.</p></div>
          <div className="known-layer"><span>KNOWN</span><strong>Acoustic reception / NDT</strong><p>Receiver, beamforming, and material-inspection concepts are mature.</p></div>
          <div className="novel-divider"><span>POTENTIALLY DIFFERENTIATED ARCHITECTURE</span></div>
          {[
            ['01', 'SAME-PARTICLE OPPOSED BIAS', 'Track one irregular rock through +B₀ and −B₀ zones.'],
            ['02', 'FOUR-STATE SORTING PARITY', 'Tie bipolar / opposed-bias decomposition to the decision loop.'],
            ['03', 'ACOUSTIC + INDUCTION + SHAPE', 'Require the acoustic channel to prove incremental value.'],
            ['04', 'UNCERTAINTY-AWARE DIVERSION', 'Route ambiguous objects to process or recirculate.'],
          ].map(([number, title, body]) => <div className="different-layer" key={number}><span>{number}</span><strong>{title}</strong><p>{body}</p></div>)}
        </div>
        <div className="legal-caution"><ShieldQuestion size={24} /><p><strong>PROFESSIONAL PATENTABILITY + FREEDOM-TO-OPERATE REVIEW REQUIRED.</strong>Potential claim scope is the measured industrial sequence—not “use MAT-MI on rocks.”</p></div>
      </StorySection>

      <StorySection id="risk" className="risk-section section-contained">
        <SectionHeader act="ACT 12 / 15" kicker="CAN IT ACTUALLY WORK?" title={<>THE CASE FOR.<br />THE CASE AGAINST.</>} intro={<>A good research thesis puts the strongest supporting physics beside the strongest failure mechanism.</>} />
        <div className="risk-balance">
          <div className="risk-side might-work"><span>WHY IT MIGHT WORK</span>{['Large conductivity contrast in selected sulfide textures','Boundary-sensitive acoustic source mechanism','Propagation-time and receiver-array features','Controlled current / bias symmetry','Fast synchronized ADC / FPGA electronics','Modern high-rate switching','3-D same-particle tracking'].map((item, index) => <p key={item}><i>{String(index + 1).padStart(2, '0')}</i>{item}</p>)}</div>
          <div className="balance-center"><Scale size={48} /><i /><span>UNRESOLVED</span></div>
          <div className="risk-side might-fail"><span>WHY IT MIGHT FAIL</span>{['Weak acoustic conversion or hostile coupling','Small grains cancel incoherently','Mechanical vibration leaks into odd–odd parity','Magnetostriction or Barkhausen effects mimic bias dependence','Irregular geometry, cracks, and moisture confound','Graphite or magnetic gangue trigger false response','Ordinary induction already contains the useful information'].map((item, index) => <p key={item}><i>{String(index + 1).padStart(2, '0')}</i>{item}</p>)}</div>
        </div>
      </StorySection>

      <StorySection id="experiment" className="experiment-section section-contained">
        <div className="experiment-question"><ScientificBadge kind="HYPOTHESIS">ACT 13 / 15 · THE ONE EXPERIMENT</ScientificBadge><span>BEFORE BUILDING A COMPANY,</span><h2>ANSWER ONE<br />QUESTION.</h2><p>Does the odd-in-excitation, odd-in-static-bias acoustic transient contain reproducible information about internal conductive-sulfide abundance or texture that ordinary induction does not?</p></div>
        <div className="apparatus-strip">{[
          ['01', 'ASSAYED ROCKS', '60 minimum / 80 preferred'],['02', 'PULSED COIL', 'Recorded current every pulse'],['03', '0.3–0.7 T BIAS', '+B₀ / −B₀ / zero-bias controls'],['04', 'CONTACT PZT', 'Maximum-SNR causal proof first'],['05', 'PICKUP COIL', 'Mandatory induction baseline'],['06', 'BLIND SPLIT', 'One rock stays in one partition'],
        ].map(([number, title, detail]) => <div key={number}><span>{number}</span><i /><strong>{title}</strong><p>{detail}</p></div>)}</div>
        <div className="experiment-dashboard">
          <div className="dashboard-head"><div><FlaskConical size={20} /><span>G0 / G1 CAUSAL BENCH GATE</span></div><ScientificBadge kind="ENGINEERING ESTIMATE">TARGETS / NOT RESULTS</ScientificBadge></div>
          <div className="gate-checklist">{[
            ['BLIND AUC', '≥ 0.85', 'at intended process / waste cutoff'],['CONTACT SNR', '≥ 10 dB', 'median target-class parity-isolated'],['REPEATABILITY', 'CV ≤ 15%', 'after re-fixturing / day change'],['INCREMENTAL VALUE', 'ΔAUC ≥ 0.05', 'or significant decision-curve benefit vs induction'],['CAUSAL CONTROLS', 'CORRECT', 'sign reversal + substantial zero-bias suppression'],
          ].map(([label, target, detail]) => <div key={label}><span className="empty-box" /><p><span>{label}</span><strong>{target}</strong><small>{detail}</small></p></div>)}</div>
          <div className="binary-decision"><div className="pass"><Check size={22} /><span>PASS</span><strong>ENGINEER DYNAMIC RECEIVER</strong></div><div className="decision-line"><i /><span>DATA</span><i /></div><div className="fail"><X size={22} /><span>FAIL</span><strong>STOP MAGSONDE</strong></div></div>
          <p className="gray-zone">AUC 0.80–0.85 is not a pass. It is an inconclusive retest / redesign zone.</p>
        </div>
      </StorySection>

      <StorySection id="roadmap" className="roadmap-section section-contained">
        <SectionHeader act="ACT 14 / 15" kicker="SCALE IF THE PHYSICS SURVIVES" title={<>EACH STAGE EARNS<br />THE NEXT MACHINE.</>} intro={<>Later throughput figures are engineering targets, not demonstrated performance. The bench experiment is the only highlighted step.</>} />
        <div className="roadmap">{[
          ['G0 / G1', 'BENCH', 'Stationary / contact PZT', 'active'],['G2A', 'DYNAMIC COUPLING', '≥8 dB path / ≤20% AUC loss', 'locked'],['G2B', '1–10 t/h RIG', '4 m/s equivalent / <20 ms inference', 'locked'],['SITE', '5–20 t/h SKID', 'Paid representative sidestream', 'locked'],['G3', '100–250 t/h LINE TARGET', '≥20% reject / ≥97% recovery', 'locked'],['G4', 'INDUSTRIAL SYSTEM', '>90% availability / <2-year payback', 'locked'],
        ].map(([gate, title, detail, state], index) => <div key={gate} className={`roadmap-stage ${state}`}><span className="stage-number">{String(index + 1).padStart(2, '0')}</span><i className="roadmap-node">{state === 'active' ? <Sparkles size={14} /> : <LockKeyhole size={12} />}</i><div><span>{gate}</span><strong>{title}</strong><p>{detail}</p></div></div>)}</div>
      </StorySection>

      <StorySection id="research" className="vision-section">
        <div className="industrial-vision" aria-hidden="true"><div className="vision-mine"><i /><i /><i /><i /></div><div className="vision-conveyor">{Array.from({ length: 42 }, (_, index) => <i key={index} className={[3, 9, 14, 22, 31, 38].includes(index) ? 'ore' : ''} style={{ '--x': `${index * 2.44}%`, '--y': `${12 + (index % 4) * 18}px`, '--r': `${index * 19}deg` } as React.CSSProperties} />)}</div><div className="vision-module"><span>MAGSONDE</span><i /><i /></div><div className="vision-mill"><Gauge size={30} /><span>MILL</span></div></div>
        <div className="vision-copy"><span>ACT 15 / THE INDUSTRIAL VISION</span><h2>MEASURE EARLIER.<br />REJECT EARLIER.<br />GRIND LESS.</h2><p>If the signal survives the experiment.</p><div className="vision-actions"><a className="primary-cta" href="/magsonde-invention-study.pdf" target="_blank" rel="noreferrer">READ THE RESEARCH <ArrowRight size={14} /></a><a className="text-cta" href="#experiment">EXPLORE THE EXPERIMENT</a></div></div>
        <footer className="site-footer"><div><span className="wordmark-mark" aria-hidden="true"><span /><span /></span><strong>MAGSONDE</strong></div><p>A falsifiable path toward polarity-coded magnetoacoustic ore sorting.</p><span>RESEARCH CUTOFF / 27 AUGUST 2026</span></footer>
      </StorySection>
    </main>
  );
}
