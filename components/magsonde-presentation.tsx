'use client';

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Atom,
  CircleDashed,
  Eye,
  FileText,
  FlaskConical,
  Layers3,
  LockKeyhole,
  Play,
  Radio,
  RotateCcw,
  ScanLine,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const PARTICLE_ID = '07A-1842';
const TOTAL_SCENES = 8;

type SensorKey = 'optical' | 'xrf' | 'xrt' | 'em' | 'mr' | 'magsonde';
type ParticleVariant = 'plain' | 'revealed' | SensorKey | 'mechanism';

type SensorDefinition = {
  key: SensorKey;
  label: string;
  short: string;
  icon: LucideIcon;
  measures: string;
  strength: string;
  limit: string;
  status?: string;
};

const SENSORS: SensorDefinition[] = [
  {
    key: 'optical',
    label: 'OPTICAL',
    short: 'SURFACE APPEARANCE',
    icon: Eye,
    measures: 'Surface color, reflectance, and texture.',
    strength: 'Fast and mature when value is visibly exposed.',
    limit: 'Hidden mineralization remains hidden.',
  },
  {
    key: 'xrf',
    label: 'XRF / LIBS',
    short: 'SHALLOW CHEMISTRY',
    icon: ScanLine,
    measures: 'Elemental chemistry from a shallow excited or ablated region.',
    strength: 'Chemically useful on representative surfaces.',
    limit: 'The result can be surface-biased.',
  },
  {
    key: 'xrt',
    label: 'XRT',
    short: 'ATTENUATION PROJECTION',
    icon: Layers3,
    measures: 'Whole-particle X-ray attenuation.',
    strength: 'Mature internal particle sorting where attenuation contrast is useful.',
    limit: 'Density and effective atomic number are not unique mineral identity.',
  },
  {
    key: 'em',
    label: 'EM',
    short: 'INTEGRATED RESPONSE',
    icon: Radio,
    measures: 'An integrated conductive and magnetic response.',
    strength: 'Fast, volumetric, and comparatively simple.',
    limit: 'Conductivity, permeability, geometry, and connectedness can overlap.',
  },
  {
    key: 'mr',
    label: 'MAGNETIC RESONANCE',
    short: 'MINERAL-SPECIFIC BULK',
    icon: Atom,
    measures: 'Mineral-specific bulk response for compatible mineralogy.',
    strength: 'An established bulk-sorting competitor for compatible mineralogy.',
    limit: 'The cited implementation makes bulk-stream or parcel decisions, not individual-particle interior images.',
  },
  {
    key: 'magsonde',
    label: 'MAGSONDE',
    short: 'PROPOSED ACOUSTIC CHANNEL',
    icon: Waves,
    measures: 'Proposed parity-isolated acoustic response from induced-current Lorentz-force sources at conductivity boundaries.',
    strength: 'Hypothesized boundary and arrival-time information that must add value beyond induction.',
    limit: 'No MAGSONDE ore-sorting result exists; coupling, SNR, cancellation, and confounding remain unresolved.',
    status: 'PROPOSED / UNPROVEN',
  },
];

const MECHANISM_STEPS = [
  { label: 'PULSE', symbol: 'B₁(t)', title: 'Change the field.', text: 'A fast magnetic-field transient induces an electric field.' },
  { label: 'CURRENT', symbol: 'J', title: 'Conductivity shapes induced current.', text: 'Conductive sulfide may support stronger induced current than gangue.' },
  { label: 'BIAS', symbol: 'B₀', title: 'Apply static bias.', text: 'A controlled magnetic bias crosses the induced current.' },
  { label: 'FORCE', symbol: 'J × B₀', title: 'Magnetic force acts.', text: 'The ideal Lorentz force reverses with current or bias.' },
  { label: 'LISTEN', symbol: '∇·f', title: 'A boundary may make sound.', text: 'Force gradients can launch acoustic pressure toward a receiver.' },
] as const;

const PARITY_STATES = [
  { code: '++', current: 1, bias: 1, force: 1, label: '+I / +B₀' },
  { code: '+−', current: 1, bias: -1, force: -1, label: '+I / −B₀' },
  { code: '−+', current: -1, bias: 1, force: -1, label: '−I / +B₀' },
  { code: '−−', current: -1, bias: -1, force: 1, label: '−I / −B₀' },
] as const;

const MACHINE_STAGES = [
  { label: 'SCAN + ID', detail: 'Build the particle mesh.' },
  { label: 'ZONE A / +B₀', detail: 'Acquire +I and −I.' },
  { label: 'TRACK', detail: 'Keep one rock registered.' },
  { label: 'ZONE B / −B₀', detail: 'Acquire +I and −I again.' },
  { label: 'ALIGN + DECODE', detail: 'Form parity and compare induction.' },
  { label: 'DECIDE', detail: 'Expose uncertainty before routing.' },
  { label: 'DIVERT', detail: 'Process, recirculate, or reject.' },
] as const;

const CASES = {
  strong: {
    label: 'CALIBRATED PROCESS SCORE',
    note: 'A hypothetical in-domain classifier places the particle above the site cutoff.',
    route: 'PROCESS',
    routeClass: 'process',
  },
  discordant: {
    label: 'DISCORDANT',
    note: 'Channels disagree or the rock is out of domain.',
    route: 'RECIRCULATE',
    routeClass: 'recirculate',
  },
  weak: {
    label: 'CALIBRATED REJECT SCORE',
    note: 'A hypothetical in-domain classifier places the particle below a site-specific reject threshold.',
    route: 'WASTE',
    routeClass: 'waste',
  },
} as const;

type CaseKey = keyof typeof CASES;

function EvidenceTag({ children, tone = 'hypothesis' }: { children: ReactNode; tone?: 'known' | 'hypothesis' | 'target' | 'neutral' }) {
  return <span className={`mp-evidence mp-evidence-${tone}`}><i aria-hidden="true" />{children}</span>;
}

function Scene({
  index,
  id,
  eyebrow,
  title,
  intro,
  className = '',
  children,
}: {
  index: number;
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.section
      id={id}
      className={`mp-scene ${className}`}
      initial={reduceMotion ? false : { opacity: 0.25, y: 28 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mp-scene-inner">
        <header className="mp-scene-heading">
          <div className="mp-scene-meta"><span>{String(index).padStart(2, '0')} / {String(TOTAL_SCENES).padStart(2, '0')}</span><i /><span>{eyebrow}</span></div>
          <h1>{title}</h1>
          {intro ? <p>{intro}</p> : null}
        </header>
        {children}
      </div>
    </motion.section>
  );
}

function ParticleGraphic({ variant = 'plain', step = 0, force = 1 }: { variant?: ParticleVariant; step?: number; force?: number }) {
  return (
    <div className={`mp-particle variant-${variant} mechanism-step-${step} force-${force > 0 ? 'positive' : 'negative'}`} aria-hidden="true">
      <div className="mp-particle-field"><i /><i /><i /><i /></div>
      <div className="mp-rock-body">
        <span className="mp-rock-strata strata-a" />
        <span className="mp-rock-strata strata-b" />
        <i className="mp-ore ore-a" /><i className="mp-ore ore-b" /><i className="mp-ore ore-c" />
        <span className="mp-current current-a" /><span className="mp-current current-b" />
        <span className="mp-xrf-spot" />
        <span className="mp-xrt-slice" />
      </div>
      <div className="mp-mr-rings"><i /><i /><i /></div>
      <div className="mp-force-arrows"><i /><i /><i /></div>
      <div className="mp-acoustic-rings"><i /><i /><i /></div>
      <div className="mp-receiver"><i /><span>RX</span></div>
      <div className="mp-particle-id">PARTICLE {PARTICLE_ID}</div>
    </div>
  );
}

function makeTrace(kind: 'raw' | 'parity' | 'induction', sign = 1) {
  const width = 300;
  const center = 48;
  const points: string[] = [];
  for (let x = 0; x <= width; x += 4) {
    const t = x / width;
    const noise = Math.sin(x * 0.37) * 0.8 + Math.sin(x * 0.11 + 0.7) * 0.6;
    const ring = t < 0.14 ? 0 : Math.exp(-(t - 0.14) * 7) * Math.sin((t - 0.14) * 82);
    const pulse = Math.exp(-Math.pow((t - 0.64) / 0.06, 2)) * Math.sin((t - 0.64) * 120) * sign;
    const induction = Math.exp(-Math.pow((t - 0.42) / 0.16, 2)) * Math.sin((t - 0.42) * 28);
    let value = noise;
    if (kind === 'raw') value += ring * 13 + pulse * 18;
    if (kind === 'parity') value += ring * 1.8 + pulse * 22;
    if (kind === 'induction') value += induction * 20;
    points.push(`${x},${(center - value).toFixed(2)}`);
  }
  return `M${points.join(' L')}`;
}

function Trace({ kind = 'raw', sign = 1, animateKey = '' }: { kind?: 'raw' | 'parity' | 'induction'; sign?: number; animateKey?: string }) {
  const reduceMotion = useReducedMotion();
  const path = useMemo(() => makeTrace(kind, sign), [kind, sign]);
  return (
    <svg className={`mp-trace mp-trace-${kind}`} viewBox="0 0 300 96" aria-label={`${kind} illustrative waveform`}>
      <title>{kind} illustrative waveform</title>
      <path className="mp-trace-grid" d="M0 24H300M0 48H300M0 72H300M75 0V96M150 0V96M225 0V96" />
      <motion.path
        key={`${kind}-${sign}-${animateKey}`}
        className="mp-trace-line"
        d={path}
        fill="none"
        initial={reduceMotion ? false : { pathLength: 0, opacity: 0.35 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
      />
    </svg>
  );
}

export function MagsondePresentation() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });
  const [activeScene, setActiveScene] = useState(0);
  const [rejected, setRejected] = useState(20);
  const [guess, setGuess] = useState<'A' | 'B' | null>(null);
  const [internalsVisible, setInternalsVisible] = useState(false);
  const [sensorKey, setSensorKey] = useState<SensorKey>('optical');
  const [mechanismStep, setMechanismStep] = useState(0);
  const [mechanismRunning, setMechanismRunning] = useState(false);
  const [parityState, setParityState] = useState(0);
  const [decoded, setDecoded] = useState(false);
  const [caseKey, setCaseKey] = useState<CaseKey>('discordant');
  const [machineStage, setMachineStage] = useState(0);
  const [machineRunning, setMachineRunning] = useState(false);
  const [apparatus, setApparatus] = useState<Set<string>>(new Set());
  const [showTargets, setShowTargets] = useState(false);

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const next = Math.min(TOTAL_SCENES - 1, Math.max(0, Math.floor(value * TOTAL_SCENES)));
    setActiveScene((current) => current === next ? current : next);
  });

  useEffect(() => {
    if (!mechanismRunning) return;
    const timer = window.setTimeout(() => {
      if (mechanismStep >= MECHANISM_STEPS.length - 1) {
        setMechanismRunning(false);
      } else {
        setMechanismStep((value) => value + 1);
      }
    }, reduceMotion ? 80 : 900);
    return () => window.clearTimeout(timer);
  }, [mechanismRunning, mechanismStep, reduceMotion]);

  useEffect(() => {
    if (!machineRunning) return;
    const timer = window.setTimeout(() => {
      if (machineStage >= MACHINE_STAGES.length - 1) {
        setMachineRunning(false);
      } else {
        setMachineStage((value) => value + 1);
      }
    }, reduceMotion ? 100 : machineStage === 4 ? 1100 : 780);
    return () => window.clearTimeout(timer);
  }, [machineRunning, machineStage, reduceMotion]);

  const selectedSensor = SENSORS.find((sensor) => sensor.key === sensorKey) ?? SENSORS[0];
  const selectedParity = PARITY_STATES[parityState];
  const selectedCase = CASES[caseKey];
  const rocks = useMemo(() => Array.from({ length: 25 }, (_, index) => ({ id: index, ore: [1, 5, 9, 14, 19, 23].includes(index) })), []);
  const rejectedCount = Math.round(rejected / 100 * rocks.length);
  const rejectedIds = useMemo(
    () => new Set(rocks.filter((rock) => !rock.ore).slice(0, rejectedCount).map((rock) => rock.id)),
    [rejectedCount, rocks],
  );
  const apparatusParts = [
    ['rocks', 'ASSAYED ROCKS'],
    ['coil', 'PULSED COIL'],
    ['bias', '±B₀ / ZERO BIAS'],
    ['pzt', 'CONTACT PZT'],
    ['pickup', 'PICKUP BASELINE'],
    ['blind', 'BLIND SPLIT'],
  ];
  const protocolReady = apparatus.size === apparatusParts.length;

  const toggleApparatus = (key: string) => {
    setApparatus((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <main className="mp-shell">
      <header className="mp-topbar">
        <a href={`${basePath}/`} className="mp-brand" aria-label="Back to the full MAGSONDE experience">
          <span className="mp-brand-mark" aria-hidden="true"><i /><i /></span>
          <span>MAGSONDE</span>
        </a>
        <nav aria-label="Presentation sections">
          <a href="#sensors">SENSORS</a>
          <a href="#mechanism">MECHANISM</a>
          <a href="#experiment">EXPERIMENT</a>
        </nav>
        <div className="mp-page-links"><a className="mp-proposal-link" href={`${basePath}/experiment-proposal/`}>EXPERIMENT PROPOSAL</a><a href={`${basePath}/`} className="mp-full-link"><ArrowLeft size={13} /> FULL STORY</a></div>
        <motion.i className="mp-top-progress" style={{ scaleX: smoothProgress }} />
      </header>

      <div className="mp-slide-counter" aria-live="polite">
        <span>{String(activeScene + 1).padStart(2, '0')}</span><i />08
      </div>

      <Scene
        index={1}
        id="why"
        eyebrow="WHY SORT EARLY?"
        title={<>WHY GRIND A ROCK<br /><em>YOU MAY NOT NEED?</em></>}
        intro={<>Before a mine extracts metal, it grinds rock. Some particles may contain little value. If they can be rejected early, the plant can grind fewer tonnes.</>}
        className="mp-scene-opening"
      >
        <div className="mp-process">
          <div className="mp-process-panel">
            <span>GRIND EVERYTHING</span>
            <div className="mp-rock-row">{rocks.map((rock) => <i key={rock.id} className={rock.ore ? 'ore' : ''} />)}</div>
            <div className="mp-mill"><i /><strong>MILL</strong><small>25 / 25 PARTICLES</small></div>
          </div>
          <div className="mp-process-arrow"><ArrowDown size={17} /></div>
          <div className="mp-process-panel mp-process-panel-sort">
            <span>SORT FIRST</span>
            <div className="mp-rock-row">
              {rocks.map((rock) => <i key={rock.id} className={`${rock.ore ? 'ore' : ''} ${rejectedIds.has(rock.id) ? 'rejected' : ''}`} />)}
            </div>
            <div className="mp-sort-split"><strong>TO MILL: {25 - rejectedCount}</strong><strong>EARLY REJECT: {rejectedCount}</strong></div>
          </div>
        </div>
        <div className="mp-slider-block">
          <div><label htmlFor="mp-reject">IDEALIZED WASTE-ONLY REJECTION</label><output htmlFor="mp-reject">{rejected}%</output></div>
          <input id="mp-reject" type="range" min="0" max="30" value={rejected} onChange={(event) => setRejected(Number(event.target.value))} />
          <div className="mp-relative-readouts">
            <span>MILL FEED INDEX <strong>{100 - rejected}</strong></span>
            <span>WATER CONTACT INDEX <strong>{100 - Math.round(rejected * 0.7)}</strong></span>
            <span>TAILINGS FEED INDEX <strong>{100 - rejected}</strong></span>
          </div>
          <EvidenceTag tone="neutral">RELATIVE SCENARIO / METAL LOSS AND SITE ECONOMICS NOT MODELED</EvidenceTag>
        </div>
        <a className="mp-continue" href="#hidden">THE MEASUREMENT PROBLEM <ArrowDown size={14} /></a>
      </Scene>

      <Scene
        index={2}
        id="hidden"
        eyebrow="THE HIDDEN-ROCK CHALLENGE"
        title={<>THE ANSWER MAY<br /><em>BE INSIDE.</em></>}
        intro={<>Two rocks can look alike at the surface. One may contain conductive sulfide aggregates. The other may not.</>}
      >
        <div id="mp-rock-comparison" className={`mp-challenge ${internalsVisible ? 'is-revealed' : ''}`}>
          <div className="mp-challenge-prompt">
            <strong>{internalsVisible ? 'INTERNAL VIEW — PARTICLE A IS MINERALIZED' : 'WHICH WOULD YOU KEEP?'}</strong>
            <span aria-live="polite">{internalsVisible ? 'Gold color represents illustrative conductive, gold-bearing sulfide—not an elemental-gold assay.' : 'No score. Reveal the measurement problem.'}</span>
          </div>
          <button type="button" className={`${guess === 'A' ? 'selected ' : ''}${internalsVisible ? 'mineralized' : ''}`} aria-pressed={guess === 'A'} onClick={() => setGuess('A')}>
            <span>PARTICLE A</span><ParticleGraphic variant={internalsVisible ? 'revealed' : 'plain'} /><strong>{internalsVisible ? '◆ GOLD-BEARING SULFIDE' : 'GRAY SURFACE'}</strong>
          </button>
          <button type="button" className={`${guess === 'B' ? 'selected ' : ''}${internalsVisible ? 'clear' : ''}`} aria-pressed={guess === 'B'} onClick={() => setGuess('B')}>
            <span>PARTICLE B</span><ParticleGraphic variant="plain" /><strong>{internalsVisible ? '○ NO MODELED INCLUSIONS' : 'GRAY SURFACE'}</strong>
          </button>
          <button type="button" className="mp-reveal-button" aria-pressed={internalsVisible} aria-controls="mp-rock-comparison" onClick={() => setInternalsVisible((value) => !value)}>
            {internalsVisible ? <RotateCcw size={14} /> : <Eye size={14} />}
            {internalsVisible ? 'HIDE INTERNALS' : 'REVEAL INTERNALS'}
          </button>
        </div>
      </Scene>

      <Scene
        index={3}
        id="sensors"
        eyebrow="THE SENSOR THEATRE"
        title={<>ONE ROCK.<br /><em>SIX QUESTIONS.</em></>}
        intro={<>These sensors are not interchangeable. Each measures a different physical property.</>}
        className="mp-scene-sensors"
      >
        <div className="mp-sensor-theatre">
          <div className="mp-sensor-tabs" aria-label="Compare sensing methods">
            {SENSORS.map((sensor) => {
              const Icon = sensor.icon;
              return (
                <button key={sensor.key} type="button" aria-pressed={sensorKey === sensor.key} className={sensorKey === sensor.key ? 'active' : ''} onClick={() => setSensorKey(sensor.key)}>
                  <Icon size={14} /><span>{sensor.label}</span>
                </button>
              );
            })}
          </div>
          <div className={`mp-sensor-stage sensor-${sensorKey}`}>
            <div className="mp-sensor-status"><span>SAME PARTICLE</span><strong>{PARTICLE_ID}</strong></div>
            <AnimatePresence mode="wait">
              <motion.div key={sensorKey} className="mp-sensor-rock" initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: 0.35 }}>
                <ParticleGraphic variant={sensorKey} />
              </motion.div>
            </AnimatePresence>
            <div className="mp-sensor-mode"><span>{selectedSensor.short}</span>{selectedSensor.status ? <EvidenceTag>{selectedSensor.status}</EvidenceTag> : null}</div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={`${sensorKey}-copy`} className="mp-sensor-copy" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0 }}>
              <div><span>MEASURES</span><p>{selectedSensor.measures}</p></div>
              <div><span>STRENGTH</span><p>{selectedSensor.strength}</p></div>
              <div><span>LIMIT</span><p>{selectedSensor.limit}</p></div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Scene>

      <Scene
        index={4}
        id="fit"
        eyebrow="NO UNIVERSAL WINNER"
        title={<>THE RIGHT SENSOR<br /><em>DEPENDS ON THE ORE.</em></>}
        intro={<>Mineralogy, texture, particle size, throughput, recovery, and economics decide what “best” means.</>}
      >
        <div className="mp-measurement-map">
          <div className="mp-map-axis mp-map-axis-x"><span>SURFACE-SAMPLED</span><i /><span>BULK OR INTERNAL RESPONSE</span></div>
          <div className="mp-map-grid">
            {[
              ['OPTICAL', 12, 72], ['XRF / LIBS', 23, 35], ['XRT', 67, 58],
              ['EM', 77, 78], ['MR', 54, 22], ['MAGSONDE / PROPOSED', 84, 28],
            ].map(([label, x, y], index) => (
              <motion.span
                key={String(label)}
                className={String(label).startsWith('MAGSONDE') ? 'candidate' : ''}
                style={{ '--mp-x': `${x}%`, '--mp-y': `${y}%` } as CSSProperties}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >{label}</motion.span>
            ))}
            <small>CONCEPTUAL MEASUREMENT DOMAIN · NOT PENETRATION, ACCURACY, MATURITY, OR RANKING</small>
          </div>
          <div className="mp-opening-card">
            <EvidenceTag>PROPOSED OPENING</EvidenceTag>
            <strong>40–80 mm particles</strong>
            <span>with hidden, conductive</span>
            <strong>0.5–10 mm sulfide textures</strong>
            <p>MAGSONDE is interesting only if its acoustic channel adds useful information beyond ordinary induction.</p>
          </div>
        </div>
      </Scene>

      <Scene
        index={5}
        id="mechanism"
        eyebrow="THE PROPOSED MECHANISM"
        title={<>TURN ELECTRICAL<br /><em>CONTRAST INTO SOUND.</em></>}
        intro={<>The MAT-MI mechanism is known. Useful ore discrimination is not.</>}
        className="mp-scene-mechanism"
      >
        <div className="mp-mechanism">
          <div className="mp-mechanism-tabs">
            {MECHANISM_STEPS.map((item, index) => (
              <button key={item.label} type="button" aria-pressed={mechanismStep === index} className={mechanismStep === index ? 'active' : index < mechanismStep ? 'complete' : ''} onClick={() => { setMechanismRunning(false); setMechanismStep(index); }}>
                <span>{String(index + 1).padStart(2, '0')}</span><strong>{item.label}</strong><i>{item.symbol}</i>
              </button>
            ))}
          </div>
          <div className="mp-mechanism-stage">
            <ParticleGraphic variant="mechanism" step={mechanismStep} />
            {mechanismStep === 4 ? <div className="mp-mechanism-wave"><span>ILLUSTRATIVE RECEIVER ARRIVAL</span><Trace kind="parity" animateKey={String(mechanismStep)} /></div> : null}
          </div>
          <div className="mp-mechanism-copy">
            <span>STEP {String(mechanismStep + 1).padStart(2, '0')} / {MECHANISM_STEPS[mechanismStep].symbol}</span>
            <h2>{MECHANISM_STEPS[mechanismStep].title}</h2>
            <p>{MECHANISM_STEPS[mechanismStep].text}</p>
            <button type="button" onClick={() => { setMechanismStep(0); setMechanismRunning(true); }} disabled={mechanismRunning}>
              <Play size={14} /> {mechanismRunning ? 'PLAYING THE CHAIN' : 'PLAY THE CHAIN'}
            </button>
            <EvidenceTag tone="known">MECHANISM DEMONSTRATED IN MAT-MI PHANTOMS</EvidenceTag>
            <EvidenceTag>ORE CLASSIFICATION REMAINS A HYPOTHESIS</EvidenceTag>
          </div>
        </div>
      </Scene>

      <Scene
        index={6}
        id="parity"
        eyebrow="THE CONTROLLED SYMMETRY TEST"
        title={<>FOUR STATES.<br /><em>ONE SIGNATURE.</em></>}
        intro={<>Reverse current: the ideal Lorentz response flips. Reverse bias: it flips. Reverse both: it returns.</>}
      >
        <div className="mp-parity">
          <div className="mp-parity-matrix" aria-label="Four polarity states">
            {PARITY_STATES.map((state, index) => (
              <button key={state.code} type="button" className={parityState === index ? 'active' : ''} aria-pressed={parityState === index} onClick={() => { setParityState(index); setDecoded(false); }}>
                <span>{state.code}</span><strong>{state.force > 0 ? '+f' : '−f'}</strong><small>{state.label}</small>
              </button>
            ))}
          </div>
          <div className="mp-parity-rock">
            <div className="mp-parity-readout"><span>ACTIVE STATE</span><strong>{selectedParity.label}</strong><em>IDEAL FORCE {selectedParity.force > 0 ? '+f' : '−f'}</em></div>
            <ParticleGraphic variant="mechanism" step={3} force={selectedParity.force} />
          </div>
          <div className="mp-four-traces">
            {PARITY_STATES.map((state) => <div key={state.code}><span>s({state.code})</span><Trace kind="raw" sign={state.force} animateKey={`${state.code}-${decoded}`} /></div>)}
          </div>
          <div className={`mp-parity-result ${decoded ? 'decoded' : ''}`}>
            <div>
              <span>ODD IN CURRENT / ODD IN BIAS</span>
              <strong>y<sub>OO</sub> = [s<sub>++</sub> − s<sub>−+</sub> − s<sub>+−</sub> + s<sub>−−</sub>] / 4</strong>
              <p>Current-even, bias-even mechanical ringing may cancel. External hardware can still leak into this parity.</p>
            </div>
            <button type="button" onClick={() => setDecoded((value) => !value)}>{decoded ? <RotateCcw size={14} /> : <Waves size={14} />}{decoded ? 'RESET' : 'COMBINE THE FOUR STATES'}</button>
            <AnimatePresence mode="wait">
              <motion.div key={decoded ? 'decoded' : 'waiting'} className="mp-decoded-trace" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0 }}>
                <span>{decoded ? 'ODD–ODD CANDIDATE' : 'FOUR RAW STATES ACQUIRED'}</span>
                <Trace kind={decoded ? 'parity' : 'raw'} animateKey={decoded ? 'sum' : 'raw'} />
                <small>EVEN RING {decoded ? 'SUPPRESSED / LEAKAGE MAY REMAIN' : 'PRESENT IN EVERY STATE'}</small>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="mp-causal-caution"><EvidenceTag tone="target">CAUSAL CONTROL</EvidenceTag><strong>Odd–odd parity is not, by itself, proof of sulfide.</strong></div>
      </Scene>

      <Scene
        index={7}
        id="machine"
        eyebrow="THE PROPOSED MACHINE"
        title={<>SAME ROCK.<br /><em>TWO BIAS ZONES.</em></>}
        intro={<>Track one particle through opposed physical bias zones, compare channels, expose uncertainty, then route.</>}
        className="mp-scene-machine"
      >
        <div className="mp-machine">
          <div className="mp-case-selector">
            <div><EvidenceTag tone="neutral">ILLUSTRATIVE CASE / NOT A TRAINED CLASSIFIER</EvidenceTag><span>CHOOSE AN INPUT PATTERN</span></div>
            {(Object.entries(CASES) as [CaseKey, typeof CASES[CaseKey]][]).map(([key, item]) => <button key={key} type="button" aria-pressed={caseKey === key} className={caseKey === key ? 'active' : ''} onClick={() => { setCaseKey(key); setMachineRunning(false); setMachineStage(0); }}><strong>{item.label}</strong><small>{item.note}</small></button>)}
          </div>
          <div className="mp-machine-track">
            <div className="mp-machine-line" />
            {MACHINE_STAGES.map((item, index) => <div key={item.label} className={`mp-machine-station ${index <= machineStage ? 'active' : ''}`}><i /><span>{item.label}</span></div>)}
            <div className={`mp-tracked-particle stage-${machineStage} route-${selectedCase.routeClass}`}><span /><strong>{PARTICLE_ID}</strong></div>
            {(machineStage === 1 || machineStage === 3) ? <div className="mp-pulse-pair"><i>+I</i><i>−I</i></div> : null}
          </div>
          <div className="mp-machine-console">
            <div><span>STAGE {String(machineStage + 1).padStart(2, '0')}</span><strong>{MACHINE_STAGES[machineStage].label}</strong><p>{MACHINE_STAGES[machineStage].detail}</p></div>
            <div className="mp-machine-route"><span>ROUTE</span><strong>{machineStage >= 5 ? selectedCase.route : 'PENDING'}</strong><small>{machineStage >= 5 ? 'ILLUSTRATIVE LOGIC ONLY' : 'NO DECISION BEFORE ACQUISITION'}</small></div>
            <button type="button" onClick={() => { setMachineStage(0); setMachineRunning(true); }} disabled={machineRunning}><Play size={14} />{machineRunning ? 'TRACKING' : machineStage > 0 ? 'RUN AGAIN' : 'RUN PARTICLE'}</button>
          </div>
          <div className="mp-route-lanes">
            {['PROCESS', 'RECIRCULATE', 'WASTE'].map((route) => <span key={route} className={machineStage >= 6 && selectedCase.route === route ? 'active' : ''}><i />{route}</span>)}
          </div>
        </div>
        <EvidenceTag>PROPOSED INDUSTRIAL ARCHITECTURE / NOT DEMONSTRATED PERFORMANCE</EvidenceTag>
      </Scene>

      <Scene
        index={8}
        id="experiment"
        eyebrow="THE EXPERIMENT DECIDES"
        title={<>BEFORE A COMPANY,<br /><em>ANSWER ONE QUESTION.</em></>}
        intro={<>Does the parity-coded acoustic channel improve blind sulfide decisions beyond ordinary induction?</>}
        className="mp-scene-experiment"
      >
        <div className="mp-experiment">
          <div className="mp-apparatus">
            <div className="mp-apparatus-head"><FlaskConical size={18} /><span>ASSEMBLE THE CAUSAL BENCH TEST</span><strong>{apparatus.size} / {apparatusParts.length}</strong></div>
            <div className="mp-apparatus-parts">
              {apparatusParts.map(([key, label], index) => (
                <button key={key} type="button" aria-pressed={apparatus.has(key)} className={apparatus.has(key) ? 'active' : ''} onClick={() => toggleApparatus(key)}>
                  <span>{String(index + 1).padStart(2, '0')}</span><i><CircleDashed size={16} /></i><strong>{label}</strong>
                </button>
              ))}
            </div>
            <div className={`mp-protocol-status ${protocolReady ? 'ready' : ''}`}>
              <span>{protocolReady ? 'APPARATUS CHECKLIST COMPLETE' : 'APPARATUS CHECKLIST INCOMPLETE'}</span>
              <strong>RESULTS EMPTY</strong>
              <p>No box can be checked until blinded data exist.</p>
            </div>
          </div>
          <div className="mp-gates">
            <div className="mp-gates-head"><span>G0 / G1 GO TARGETS</span><EvidenceTag tone="target">TARGETS / NOT RESULTS</EvidenceTag></div>
            {['BLIND AUC ≥ 0.85', 'CONTACT SNR ≥ 10 dB', 'REPEATABILITY CV ≤ 15%', 'ΔAUC ≥ 0.05 OR SIGNIFICANT DECISION-CURVE BENEFIT VS INDUCTION', 'CORRECT POLARITY + ZERO-BIAS BEHAVIOR'].map((target) => <div key={target}><LockKeyhole size={14} /><span>{target}</span><strong>EMPTY</strong></div>)}
            <button type="button" className="mp-target-toggle" aria-expanded={showTargets} onClick={() => setShowTargets((value) => !value)}>{showTargets ? 'HIDE DECISION RULE' : 'SHOW DECISION RULE'} <ArrowRight size={13} /></button>
            {showTargets ? <div className="mp-decision-rule"><span>PASS</span><strong>ENGINEER THE MOVING-ROCK RECEIVER</strong><i /><span>INCONCLUSIVE</span><strong>AUC 0.80–0.85 → RETEST / REDESIGN</strong><i /><span>FAIL</span><strong>STOP MAGSONDE</strong></div> : null}
          </div>
        </div>
        <div className="mp-final">
          <EvidenceTag>NO MAGSONDE ORE-SORTING RESULT EXISTS YET</EvidenceTag>
          <h2>THE EXPERIMENT<br /><em>GETS THE LAST WORD.</em></h2>
          <div>
            <a href={`${basePath}/magsonde-invention-study.pdf`} target="_blank" rel="noreferrer"><FileText size={15} /> READ THE RESEARCH</a>
            <a href={`${basePath}/experiment-proposal/`}><ArrowRight size={14} /> EXPERIMENT PROPOSAL</a>
            <a href="#why"><RotateCcw size={14} /> RESTART THE STORY</a>
          </div>
        </div>
      </Scene>

      <footer className="mp-footer"><span>MAGSONDE / PRESENTATION</span><p>A falsifiable path toward polarity-coded magnetoacoustic ore sorting.</p><a href={`${basePath}/`}>OPEN THE FULL EXPERIENCE <ArrowRight size={13} /></a></footer>
    </main>
  );
}
