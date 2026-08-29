'use client';

import { useEffect, useMemo, useState } from 'react';
import { Cpu, Crosshair, FastForward, Gauge, Play, ScanLine } from 'lucide-react';
import { RockDiagram, ScientificBadge, Waveform } from '@/components/scientific-ui';

const machineStages = [
  { key: 'scan', label: '3-D SCAN', detail: 'Mesh + unique rock ID', short: 'SCAN' },
  { key: 'zone-a', label: 'ZONE A / +B₀', detail: 'Bipolar pulses + acoustic + induction', short: '+B₀' },
  { key: 'track', label: 'TRACK', detail: 'Encoder-space trajectory', short: 'ID' },
  { key: 'zone-b', label: 'ZONE B / −B₀', detail: 'Same rock / opposed bias', short: '−B₀' },
  { key: 'compute', label: 'ADC / FPGA', detail: 'Alignment, parity, features', short: 'FPGA' },
  { key: 'decision', label: 'DECISION', detail: 'Process / uncertain / waste', short: 'SCORE' },
  { key: 'eject', label: 'DIVERT', detail: 'Tracked air jet or gate', short: 'GATE' },
] as const;

const processingSteps = [
  'RAW WAVEFORMS', 'TIME ALIGNMENT', 'EMI BLANKING', 'DECONVOLUTION',
  'FOUR-STATE PARITY', 'MATCHED FILTER', 'TIME OF FLIGHT',
  'SHAPE NORMALIZATION', 'INDUCTION COMPARISON', 'CLASSIFIER', 'UNCERTAINTY',
];

export function ConveyorSimulation() {
  const [stage, setStage] = useState(0);
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<'process' | 'uncertain' | 'waste'>('waste');
  const progress = [4, 18, 33, 49, 66, 82, 95][stage];

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (stage >= machineStages.length - 1) {
        setRunning(false);
      } else {
        setStage((value) => value + 1);
      }
    }, stage === 4 ? 1200 : 900);
    return () => window.clearTimeout(timer);
  }, [running, stage]);

  const run = () => {
    if (stage >= machineStages.length - 1) setStage(0);
    setRunning(true);
  };

  return (
    <div className="conveyor-simulation">
      <div className="conveyor-toolbar">
        <div>
          <ScientificBadge kind="ILLUSTRATIVE">PROPOSED MACHINE SEQUENCE</ScientificBadge>
          <span>PARTICLE 07A-1842</span>
        </div>
        <fieldset className="outcome-selector" aria-label="Illustrative routing outcome">
          {(['process', 'uncertain', 'waste'] as const).map((value) => (
            <button key={value} type="button" aria-pressed={outcome === value} className={outcome === value ? 'active' : ''} onClick={() => setOutcome(value)}>{value}</button>
          ))}
        </fieldset>
        <button type="button" className="run-particle" onClick={run} disabled={running && stage < machineStages.length - 1}>
          {running ? <FastForward size={14} /> : <Play size={14} />}
          {running ? 'RUNNING' : stage > 0 ? 'RUN AGAIN' : 'RUN ONE PARTICLE'}
        </button>
      </div>

      <output className="machine-live-status" aria-live="polite" aria-atomic="true">
        Particle 07A-1842: stage {stage + 1} of {machineStages.length}, {machineStages[stage].label}.
      </output>

      <div className="machine-window">
        <div className="machine-scene">
        <div className="machine-grid" aria-hidden="true" />
        <div className="conveyor-belt"><i /><i /><i /></div>
        <div
          className={`tracked-rock stage-${stage} outcome-${outcome}`}
          style={{ left: `${progress}%` }}
          aria-label={`Particle 07A-1842 at ${machineStages[stage].label}`}
        >
          <span className="tracked-rock-body"><i /><i /><i /></span>
          <span className="trajectory-line" />
          <strong>07A-1842</strong>
        </div>

        <div className="scan-station station" style={{ left: '10%' }}>
          <ScanLine size={18} /><span>3-D</span><i className="scan-curtain" />
        </div>
        <div className="bias-station zone-a station" style={{ left: '25%' }}><span>+B₀</span><i /><i /><small>RX + PICKUP</small></div>
        <div className="track-station station" style={{ left: '39%' }}><Crosshair size={17} /><span>TRACK</span></div>
        <div className="bias-station zone-b station" style={{ left: '53%' }}><span>−B₀</span><i /><i /><small>RX + PICKUP</small></div>
        <div className="compute-station station" style={{ left: '69%' }}><Cpu size={18} /><span>ADC / FPGA</span></div>
        <div className="decision-station station" style={{ left: '82%' }}><Gauge size={18} /><span>DECIDE</span></div>
        <div className={`ejector-station station ${stage === 6 ? `outcome-${outcome}` : 'outcome-pending'}`} style={{ left: '94%' }}><i /><span>AIR / GATE</span></div>

        <div className="machine-safety">
          <span>REFERENCE CURRENT + PICKUP CHANNEL</span>
          <span>SAFETY PLC / INTERLOCKS</span>
          <span>DOWNSTREAM DIVERSION CONFIRMATION</span>
        </div>

        <div className="machine-telemetry">
          <div><span>v</span><strong>4.0 m/s</strong></div>
          <div><span>ZONE</span><strong>{machineStages[stage].short}</strong></div>
          <div><span>PULSE</span><strong>{stage === 1 || stage === 3 ? '±I' : '—'}</strong></div>
          <div><span>ORIENTATION</span><strong>{stage >= 2 ? 'TRACKED' : 'MESHED'}</strong></div>
          <div><span>VOLUME</span><strong>FROM 3-D MESH</strong></div>
          <div><span>ROUTE</span><strong>{stage >= 5 ? outcome.toUpperCase() : 'PENDING'}</strong></div>
          <div><span>CONFIDENCE</span><strong>{stage >= 5 ? 'UNCALIBRATED' : 'PENDING'}</strong></div>
          <div><span>STATUS</span><strong>{running ? 'TRACKED' : stage === 0 ? 'READY' : 'HELD'}</strong></div>
        </div>
        </div>
      </div>

      <div className="machine-bottom">
        <div className="machine-stage-list">
          {machineStages.map((item, index) => (
            <button key={item.key} type="button" aria-pressed={stage === index} className={stage === index ? 'active' : index < stage ? 'complete' : ''} onClick={() => { setRunning(false); setStage(index); }}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{item.label}</strong>
              <small>{item.detail}</small>
            </button>
          ))}
        </div>

        <div className="signal-pipeline">
          <div className="pipeline-heading"><Cpu size={16} /><span>PHYSICS-LOCKED PROCESSING</span></div>
          <div className="pipeline-steps">
            {processingSteps.map((item, index) => (
              <span key={item} className={stage > 3 && index <= Math.min(processingSteps.length - 1, (stage - 3) * 4) ? 'active' : ''}>
                {item}<i />
              </span>
            ))}
          </div>
          <div className="decision-gates">
            <span className={stage >= 5 && outcome === 'process' ? 'active' : ''}>PROCESS</span>
            <span className={stage >= 5 && outcome === 'uncertain' ? 'active' : ''}>UNCERTAIN / RECIRCULATE</span>
            <span className={stage >= 5 && outcome === 'waste' ? 'active' : ''}>WASTE</span>
          </div>
          <p>Ambiguous tracking or out-of-domain rocks default to process / recirculate—not reject.</p>
        </div>
      </div>
    </div>
  );
}

type SignalMode = 'raw' | 'parity' | 'induction' | 'tof' | 'coherence' | 'frequency';

const signalModes: { key: SignalMode; label: string }[] = [
  { key: 'raw', label: 'RAW SIGNAL' },
  { key: 'parity', label: 'PARITY-ISOLATED' },
  { key: 'induction', label: 'INDUCTION' },
  { key: 'tof', label: 'TIME OF FLIGHT' },
  { key: 'coherence', label: 'RECEIVER COHERENCE' },
  { key: 'frequency', label: 'FREQUENCY RESPONSE' },
];

const sourcePoints = [
  { id: 1, x: 38, y: 42, pathMm: 72, label: 'SOURCE A' },
  { id: 2, x: 61, y: 63, pathMm: 46, label: 'SOURCE B' },
  { id: 3, x: 56, y: 33, pathMm: 55, label: 'SOURCE C' },
];

export function SignalLab() {
  const [mode, setMode] = useState<SignalMode>('raw');
  const [source, setSource] = useState(sourcePoints[1]);
  const soundSpeedMmPerMicrosecond = 5;
  const modeledTof = source.pathMm / soundSpeedMmPerMicrosecond;
  const arrival = modeledTof / 24;
  const waveformVariant = mode === 'parity' || mode === 'tof' ? 'parity' : mode === 'induction' ? 'induction' : mode === 'coherence' ? 'coherence' : 'raw';
  const showAcousticPath = mode !== 'induction';
  const explanation = mode === 'induction'
    ? 'The pickup-coil channel is an integrated electromagnetic baseline. Acoustic path length and time of flight do not apply to this view.'
    : mode === 'frequency'
      ? 'Illustrative spectral structure only. Real bands would depend on the pulse, coupling, rock transfer function, receivers, and processing window.'
      : 'Modeled path length is converted with an illustrative 5,000 m/s rock sound speed. Real cracks, scattering, geometry, and velocity broaden the arrival.';

  return (
    <div className="signal-lab">
      <div className="signal-tabs" aria-label="Signal laboratory views">
        {signalModes.map((item) => (
          <button key={item.key} type="button" aria-pressed={mode === item.key} className={mode === item.key ? 'active' : ''} onClick={() => setMode(item.key)}>{item.label}</button>
        ))}
      </div>

      <div className="signal-workbench">
        <div className="signal-rock-panel">
          <div className="signal-badge-row">
            <ScientificBadge kind="ILLUSTRATIVE">NOT EXPERIMENTAL DATA</ScientificBadge>
            <span>CONTROLLED QUALITATIVE GEOMETRY</span>
          </div>
          <RockDiagram effect={mode === 'induction' ? 'current' : 'acoustic'} mineralization={72} grainSize={58} receiverSide="right" activeAcousticSource={source.id - 1} />
          {showAcousticPath ? sourcePoints.map((point) => (
            <button
              key={point.id}
              type="button"
              className={`source-hotspot ${source.id === point.id ? 'active' : ''}`}
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
              onClick={() => setSource(point)}
              aria-pressed={source.id === point.id}
              aria-label={`Select ${point.label}, modeled acoustic path ${point.pathMm} millimeters`}
            >
              <i /><span>{point.id}</span>
            </button>
          )) : <div className="integrated-response-label">INTEGRATED PICKUP RESPONSE</div>}
          {showAcousticPath ? (
            <svg className="path-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <line x1={source.x} y1={source.y} x2="91" y2="50" />
              <circle cx="91" cy="50" r="0.7" />
            </svg>
          ) : null}
          <div className="receiver-stack"><span>RX 04</span><i /><i /><i /></div>
        </div>

        <div className="oscilloscope-panel">
          <div className="scope-header">
            <div><span>PARTICLE</span><strong>07A-1842</strong></div>
            <div><span>SELECTED</span><strong>{showAcousticPath ? source.label : 'BULK RESPONSE'}</strong></div>
            <div><span>MODELED PATH / TOF</span><strong>{showAcousticPath ? `${source.pathMm} mm / ${modeledTof.toFixed(1)} μs` : 'NOT APPLICABLE'}</strong></div>
            <div><span>MODE</span><strong>{mode.toUpperCase()}</strong></div>
          </div>
          {mode === 'frequency' ? (
            <FrequencyBars />
          ) : (
            <div className="scope-traces">
              {[0, 1, 2].map((channel) => (
                <div key={channel}>
                  <span>RX {String(channel + 4).padStart(2, '0')}</span>
                  {showAcousticPath ? <i className="arrival-window" style={{ left: `${Math.min(0.83, arrival + channel * 0.035) * 100}%` }} /> : null}
                  <Waveform variant={waveformVariant} arrival={Math.min(0.83, arrival + channel * 0.035)} className={mode === 'coherence' ? 'coherent' : ''} />
                </div>
              ))}
            </div>
          )}
          <div className={`scope-legend legend-${mode}`}>
            {mode === 'induction' ? (
              <><span><i className="cyan" /> SECONDARY-FIELD TRANSIENT</span><span><i className="gray" /> EMI / RING</span></>
            ) : mode === 'frequency' ? (
              <><span><i className="cyan" /> RELATIVE AMPLITUDE</span><span><i className="gray" /> ILLUSTRATIVE BANDS</span></>
            ) : (
              <><span><i className="cyan" /> CANDIDATE RESPONSE</span><span><i className="gray" /> RING / NOISE</span><span><i className="gold" /> SELECTED ARRIVAL WINDOW</span></>
            )}
          </div>
          <p>{explanation}</p>
        </div>
      </div>
    </div>
  );
}

function FrequencyBars() {
  const bars = useMemo(() => Array.from({ length: 42 }, (_, index) => {
    const envelope = Math.exp(-Math.pow((index - 18) / 11, 2));
    return Number((12 + envelope * 72 + Math.sin(index * 1.8) * 9).toFixed(2));
  }), []);
  return (
    <div className="frequency-bars" aria-label="Illustrative frequency response">
      <div className="frequency-grid" />
      {bars.map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}
      <span className="frequency-label left">20 kHz</span>
      <span className="frequency-label center">150 kHz</span>
      <span className="frequency-label right">300 kHz</span>
    </div>
  );
}

type EquationKey = 'faraday' | 'current' | 'force' | 'source' | 'wave' | 'receiver' | 'parity';

const equations: { key: EquationKey; name: string; formula: string; plain: string }[] = [
  { key: 'faraday', name: 'FARADAY', formula: '∇ × E = −∂B₁/∂t', plain: 'Change the magnetic field. Induce an electric field.' },
  { key: 'current', name: 'CURRENT', formula: 'J(r,ω) = σ(r,ω)E(r,ω)', plain: 'Local conductivity helps set where current can flow.' },
  { key: 'force', name: 'LORENTZ FORCE', formula: 'f(r,t) = J(r,t) × B₀(r)', plain: 'Current crossed with the bias creates force.' },
  { key: 'source', name: 'ACOUSTIC SOURCE', formula: 'q(r,t) = ∇ · f(r,t)', plain: 'Spatial changes in force act as a pressure source.' },
  { key: 'wave', name: 'PROPAGATION', formula: '∇²p − (1/c²)∂²p/∂t² = q', plain: 'The disturbance travels through the rock.' },
  { key: 'receiver', name: 'RECEIVER', formula: 'yₘ(t) = hₘ * p + nₘ', plain: 'The sensor sees the wave, its transfer function, and noise.' },
  { key: 'parity', name: 'ODD–ODD', formula: 'yOO = [y++ − y−+ − y+− + y−−] / 4', plain: 'Keep the part that flips with either controlled reversal.' },
];

export function EquationDeck() {
  const [active, setActive] = useState<EquationKey>('faraday');
  const [frequency, setFrequency] = useState(100);
  const equation = equations.find((item) => item.key === active) ?? equations[0];
  const omega = 2 * Math.PI * frequency * 1000;
  const skinDepthMeters = Math.sqrt(2 / (omega * 4 * Math.PI * 1e-7 * 1e4));
  const skinDepthMillimeters = skinDepthMeters * 1000;
  const wavelengthMillimeters = 5000 / (frequency * 1000) * 1000;

  return (
    <div className="equation-deck">
      <div className="equation-tabs" aria-label="Physics equations">
        {equations.map((item, index) => (
          <button key={item.key} type="button" aria-pressed={active === item.key} className={active === item.key ? 'active' : ''} onClick={() => setActive(item.key)}>
            <span>{String(index + 1).padStart(2, '0')}</span>{item.name}
          </button>
        ))}
      </div>
      <div className="equation-main">
        <div className={`equation-visual equation-visual-${active}`}>
          <RockDiagram effect={active === 'faraday' ? 'scan' : active === 'current' ? 'current' : active === 'force' ? 'force' : active === 'source' || active === 'wave' || active === 'receiver' ? 'acoustic' : 'force'} mineralization={72} grainSize={58} />
          <span className="equation-visual-label">QUALITATIVE / NOT A SOLVER</span>
        </div>
        <div className="equation-copy">
          <span>{equation.name}</span>
          <strong>{equation.formula}</strong>
          <p>{equation.plain}</p>
        </div>
      </div>
      <div className="skin-depth-lab">
        <div>
          <span>SKIN DEPTH / SIMPLIFIED HOMOGENEOUS CONDUCTOR</span>
          <strong>δ = √[2 / (ωμσ)]</strong>
          <p>Assumes σ = 10⁴ S/m, μ = μ₀, and an illustrative rock sound speed of 5,000 m/s for wavelength. Real grains are irregular, heterogeneous, and may be magnetic.</p>
        </div>
        <div className="skin-depth-control">
          <div className="range-heading"><label htmlFor="frequency">FREQUENCY</label><output htmlFor="frequency">{frequency} kHz</output></div>
          <input id="frequency" type="range" min="20" max="1000" step="10" value={frequency} onChange={(event) => setFrequency(Number(event.target.value))} />
          <div className="depth-readouts">
            <div><span>SKIN DEPTH</span><strong>{skinDepthMillimeters.toFixed(1)} mm</strong></div>
            <div><span>ACOUSTIC WAVELENGTH</span><strong>{wavelengthMillimeters.toFixed(1)} mm</strong></div>
          </div>
        </div>
        <div className="depth-visual">
          <span className="conductor-core" />
          <span className="penetration-ring" style={{ inset: `${Math.max(2, 34 - Math.min(30, skinDepthMillimeters))}%` }} />
          <small>LOWER f → DEEPER PENETRATION · HIGHER f → SHORTER ACOUSTIC SCALE / DIFFERENT LOSS</small>
        </div>
      </div>
      <div className="classification-not-tomography"><ScientificBadge kind="HYPOTHESIS">MVP GOAL</ScientificBadge><strong>CLASSIFICATION. NOT HIGH-RESOLUTION TOMOGRAPHY.</strong></div>
    </div>
  );
}
