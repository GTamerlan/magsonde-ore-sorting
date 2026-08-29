'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles, Volume2, Waves } from 'lucide-react';
import { RockDiagram, ScientificBadge, Waveform } from '@/components/scientific-ui';

const physicsSteps = [
  {
    label: 'PULSE', short: 'B₁(t)',
    title: 'Change the magnetic field.',
    text: 'A fast field transient induces an electric field through the rock.',
    equation: '∇ × E = −∂B₁/∂t',
  },
  {
    label: 'CURRENT', short: 'J',
    title: 'Current finds the conductors.',
    text: 'Conductive sulfide regions can support stronger induced current than dry silicate gangue.',
    equation: 'J ≈ σE',
  },
  {
    label: 'BIAS', short: 'B₀',
    title: 'Add a static magnetic bias.',
    text: 'The proposed apparatus places the same particle in a controlled static field.',
    equation: 'B₀ = controlled static bias',
  },
  {
    label: 'FORCE', short: 'f',
    title: 'Current meets magnetic field.',
    text: 'The Lorentz force reverses if current or bias reverses—and returns if both reverse.',
    equation: 'f = J × B₀',
  },
  {
    label: 'SOURCE', short: 'q',
    title: 'Force gradients launch sound.',
    text: 'Established MAT-MI physics predicts an acoustic source where the force distribution changes.',
    equation: 'q = ∇ · f',
  },
  {
    label: 'RECEIVE', short: 'yₘ',
    title: 'Listen after the pulse.',
    text: 'Multiple receivers test arrival time, spatial consistency, and whether the signal survives coupling.',
    equation: 'yₘ = hₘ * p + nₘ',
  },
];

export function PhysicsLab({ physicsMode }: { physicsMode: boolean }) {
  const [step, setStep] = useState(0);
  const [conductivity, setConductivity] = useState(66);
  const [currentSign, setCurrentSign] = useState<1 | -1>(1);
  const [biasSign, setBiasSign] = useState<1 | -1>(1);
  const active = physicsSteps[step];
  const effect = step <= 0 ? 'scan' : step === 1 || step === 2 ? 'current' : step === 3 ? 'force' : 'acoustic';
  const forceSign = currentSign * biasSign;

  return (
    <div className="physics-lab">
      <div className="physics-stepper" aria-label="Magnetoacoustic physics sequence">
        {physicsSteps.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={step === index}
            className={step === index ? 'active' : index < step ? 'complete' : ''}
            onClick={() => setStep(index)}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <strong>{item.label}</strong>
            <i>{item.short}</i>
          </button>
        ))}
      </div>

      <div className="physics-stage">
        <div className="physics-visual">
          <div className="coil coil-left"><i /><i /><i /><span>TX COIL</span></div>
          <div className="coil coil-right"><i /><i /><i /><span>STATIC BIAS</span></div>
          <RockDiagram
            effect={effect}
            mineralization={72}
            grainSize={58}
            currentSign={currentSign}
            biasSign={biasSign}
            receiverSide={step === 5 ? 'both' : 'none'}
            signalStrength={conductivity / 100}
          />
          {step === 0 ? <div className="pulse-front"><i /><i /><i /></div> : null}
          {step >= 2 ? (
            <div className={`bias-vector bias-${biasSign > 0 ? 'positive' : 'negative'}`}>
              <span>{biasSign > 0 ? '+B₀' : '−B₀'}</span>
              <i />
            </div>
          ) : null}
          {step >= 3 ? (
            <div className={`force-readout force-readout-${forceSign > 0 ? 'positive' : 'negative'}`}>
              <span>LORENTZ SIGN</span>
              <strong>{forceSign > 0 ? '+f' : '−f'}</strong>
              <em>{currentSign > 0 ? '+I' : '−I'} × {biasSign > 0 ? '+B₀' : '−B₀'}</em>
            </div>
          ) : null}
          {step === 5 ? (
            <div className="physics-waveform">
              <span>RECEIVER 06 / ILLUSTRATIVE</span>
              <Waveform variant="parity" sign={forceSign} arrival={0.52} />
            </div>
          ) : null}
          <div className="physics-disclaimer">
            <ScientificBadge kind={step === 4 ? 'DEMONSTRATED' : 'ILLUSTRATIVE'}>
              {step === 4 ? 'MECHANISM DEMONSTRATED IN MAT-MI PHANTOMS' : 'QUALITATIVE VISUALIZATION'}
            </ScientificBadge>
          </div>
        </div>

        <div className="physics-copy">
          <span className="physics-step-label">STEP {String(step + 1).padStart(2, '0')} / {active.label}</span>
          <h3>{active.title}</h3>
          <p>{active.text}</p>
          <div className={`physics-equation ${physicsMode ? 'visible' : ''}`}>
            <span>{active.equation}</span>
            {!physicsMode ? <small>SWITCH TO PHYSICS MODE FOR EQUATIONS</small> : null}
          </div>

          <div className="physics-controls">
            {step >= 1 ? (
              <div className="lab-control compact">
                <div className="range-heading">
                  <label htmlFor="conductivity">ILLUSTRATIVE CURRENT RESPONSE</label>
                  <output htmlFor="conductivity">{conductivity}</output>
                </div>
                <input id="conductivity" type="range" min="10" max="100" value={conductivity} onChange={(event) => setConductivity(Number(event.target.value))} />
                <div className="conductivity-meter"><i style={{ width: `${conductivity}%` }} /></div>
                <small>This visual scale is not a conductivity-only prediction. Real current paths also depend on geometry, permeability, connectivity, and skin depth.</small>
              </div>
            ) : null}
            {step >= 2 ? (
              <div className="polarity-controls">
                <div>
                  <span>EXCITATION</span>
                  <button type="button" aria-pressed={currentSign === 1} className={currentSign === 1 ? 'active' : ''} onClick={() => setCurrentSign(1)}>+I</button>
                  <button type="button" aria-pressed={currentSign === -1} className={currentSign === -1 ? 'active' : ''} onClick={() => setCurrentSign(-1)}>−I</button>
                </div>
                <div>
                  <span>STATIC BIAS</span>
                  <button type="button" aria-pressed={biasSign === 1} className={biasSign === 1 ? 'active' : ''} onClick={() => setBiasSign(1)}>+B₀</button>
                  <button type="button" aria-pressed={biasSign === -1} className={biasSign === -1 ? 'active' : ''} onClick={() => setBiasSign(-1)}>−B₀</button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="physics-navigation">
            <button type="button" onClick={() => setStep((step + physicsSteps.length - 1) % physicsSteps.length)} aria-label="Previous physics step"><RotateCcw size={14} /></button>
            <button type="button" onClick={() => setStep((step + 1) % physicsSteps.length)}>
              {step === physicsSteps.length - 1 ? 'REPLAY' : 'NEXT STEP'} <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AcousticVsInduction() {
  const [loss, setLoss] = useState(34);
  const acousticAmplitude = Math.max(0.03, 1 - loss / 100);

  return (
    <div className="compare-domains">
      <div className="domain-panel induction-panel">
        <div className="domain-title"><RadioIcon /><span>ORDINARY PICKUP COIL</span></div>
        <div className="domain-visual">
          <span className="pickup-coil"><i /><i /><i /><i /></span>
          <RockDiagram effect="current" mineralization={72} grainSize={58} receiverSide="none" />
        </div>
        <h3>SPATIALLY INTEGRATED<br />SECONDARY FIELD</h3>
        <Waveform variant="induction" />
        <ul>
          <li>Fast and established</li>
          <li>Has time and frequency structure</li>
          <li>Must be the baseline to beat</li>
        </ul>
      </div>

      <div className="domain-divider"><span>VS</span></div>

      <div className="domain-panel acoustic-panel">
        <div className="domain-title"><Volume2 size={15} /><span>PROPOSED ACOUSTIC CHANNEL</span></div>
        <div className="domain-visual">
          <RockDiagram effect="acoustic" mineralization={72} grainSize={58} receiverSide="both" />
        </div>
        <h3>PROPAGATION-TIME<br />BOUNDARY RESPONSE</h3>
        <div><Waveform variant="parity" arrival={0.52} signalAmplitude={acousticAmplitude} /></div>
        <ul>
          <li>May encode path-length structure</li>
          <li>Lives in another physical domain</li>
          <li>Conversion and coupling can erase the advantage</li>
        </ul>
      </div>

      <div className="snr-challenge">
        <div className="range-heading">
          <label htmlFor="coupling-loss">CONVERSION + COUPLING LOSS</label>
          <output htmlFor="coupling-loss">{loss}% ILLUSTRATIVE</output>
        </div>
        <input id="coupling-loss" type="range" min="0" max="100" value={loss} onChange={(event) => setLoss(Number(event.target.value))} />
        <div className="snr-decision">
          <ScientificBadge kind="HYPOTHESIS">THIS IS THE EXPERIMENT</ScientificBadge>
          <strong>{loss > 78 ? 'THE SIGNAL SINKS INTO NOISE.' : 'DOES ACOUSTICS ADD INFORMATION?'}</strong>
          <p>MAGSONDE matters only if this channel improves blind decisions beyond induction.</p>
        </div>
      </div>
    </div>
  );
}

function RadioIcon() {
  return <span className="radio-icon" aria-hidden="true"><i /><i /><i /></span>;
}

type ParityState = { a: 1 | -1; b: 1 | -1; label: string; code: string };

const parityStates: ParityState[] = [
  { a: 1, b: 1, label: '+I / +B₀', code: '++' },
  { a: 1, b: -1, label: '+I / −B₀', code: '+−' },
  { a: -1, b: 1, label: '−I / +B₀', code: '−+' },
  { a: -1, b: -1, label: '−I / −B₀', code: '−−' },
];

export function ParityLab({ physicsMode }: { physicsMode: boolean }) {
  const [selected, setSelected] = useState(0);
  const [decoded, setDecoded] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const state = parityStates[selected];
  const lorentzSign = state.a * state.b;
  const forceLabel = lorentzSign > 0 ? '+f' : '−f';

  const stateSummary = useMemo(() => parityStates.map((item) => ({
    ...item,
    lorentz: item.a * item.b,
  })), []);

  return (
    <div className="parity-lab">
      <div className="parity-explorer">
        <fieldset className="parity-matrix" aria-label="Four excitation and bias states">
          <div className="matrix-corner"><span>B₀ →</span><strong>I ↓</strong></div>
          <div className="matrix-axis">+B₀</div>
          <div className="matrix-axis">−B₀</div>
          <div className="matrix-axis">+I</div>
          <button type="button" aria-pressed={selected === 0} className={selected === 0 ? 'active' : ''} onClick={() => { setSelected(0); setDecoded(false); }}>
            <span>++</span><strong>+f</strong><i>reference polarity +</i>
          </button>
          <button type="button" aria-pressed={selected === 1} className={selected === 1 ? 'active' : ''} onClick={() => { setSelected(1); setDecoded(false); }}>
            <span>+−</span><strong>−f</strong><i>reference polarity −</i>
          </button>
          <div className="matrix-axis">−I</div>
          <button type="button" aria-pressed={selected === 2} className={selected === 2 ? 'active' : ''} onClick={() => { setSelected(2); setDecoded(false); }}>
            <span>−+</span><strong>−f</strong><i>reference polarity −</i>
          </button>
          <button type="button" aria-pressed={selected === 3} className={selected === 3 ? 'active' : ''} onClick={() => { setSelected(3); setDecoded(false); }}>
            <span>−−</span><strong>+f</strong><i>reference polarity +</i>
          </button>
        </fieldset>

        <div className="parity-rock-stage">
          <div className="parity-state-readout">
            <span>ACTIVE STATE</span>
            <strong>{state.label}</strong>
            <em>IDEAL LORENTZ {forceLabel}</em>
          </div>
          <RockDiagram effect="force" currentSign={state.a} biasSign={state.b} mineralization={70} grainSize={58} receiverSide="right" />
          <div className={`polarity-arrow current-arrow ${state.a > 0 ? 'positive' : 'negative'}`}><span>{state.a > 0 ? '+I' : '−I'}</span><i /></div>
          <div className={`polarity-arrow bias-arrow ${state.b > 0 ? 'positive' : 'negative'}`}><span>{state.b > 0 ? '+B₀' : '−B₀'}</span><i /></div>
          <div className="selected-wave"><Waveform variant="raw" sign={lorentzSign} /></div>
        </div>
      </div>

      <div className="four-waveforms">
        {stateSummary.map((item, index) => (
          <button key={item.code} type="button" aria-pressed={selected === index} className={selected === index ? 'active' : ''} onClick={() => setSelected(index)}>
            <span>s({item.code})</span>
            <Waveform variant="raw" sign={item.lorentz} arrival={0.49} />
          </button>
        ))}
      </div>

      <div className={`parity-decode ${decoded ? 'decoded' : ''}`}>
        <div className="decode-formula">
          <span>ODD IN CURRENT / ODD IN BIAS</span>
          <strong>y<sub>OO</sub> = [s<sub>++</sub> − s<sub>−+</sub> − s<sub>+−</sub> + s<sub>−−</sub>] / 4</strong>
          <p>Reverse either sign: the desired ideal Lorentz component flips. Reverse both: it returns.</p>
        </div>
        <button type="button" className="decode-button" onClick={() => setDecoded((value) => !value)}>
          {decoded ? <RotateCcw size={14} /> : <Sparkles size={14} />}
          {decoded ? 'RESET FOUR STATES' : 'PROJECT THE ODD–ODD CHANNEL'}
        </button>
        <div className="decoded-output">
          <div className="decoded-trace">
            <span>{decoded ? 'PARITY-ISOLATED CANDIDATE' : 'FOUR RAW STATES'}</span>
            <Waveform variant={decoded ? 'parity' : 'raw'} sign={1} />
          </div>
          <div className="artifact-meter">
            <span>EVEN MECHANICAL RING</span>
            <i aria-hidden="true" />
            <em>{decoded ? 'IDEAL CANCELLATION / REAL LEAKAGE UNMEASURED' : 'PRESENT IN EACH RAW STATE'}</em>
          </div>
        </div>
      </div>

      <div className="parity-explanation">
        <Waves size={22} />
        <p>MAGSONDE does not merely “listen for ultrasound.”</p>
        <strong>It asks which part of the sound reverses exactly as Lorentz physics predicts.</strong>
        <small>External hardware forces can share this parity. Nulls, reference sensors, and registration are still required.</small>
      </div>

      <button type="button" className="advanced-toggle" aria-expanded={advanced} onClick={() => setAdvanced((value) => !value)}>
        {advanced ? 'HIDE' : 'SHOW'} ADVANCED PARITY CHANNELS
      </button>
      {advanced ? (
        <div className="parity-channels">
          <div><span>EE</span><strong>EVEN–EVEN</strong><p>Common ring, impacts, baseline response.</p></div>
          <div><span>OE</span><strong>CURRENT-ODD</strong><p>Current-polarity effects independent of bias.</p></div>
          <div><span>EO</span><strong>BIAS-ODD</strong><p>Static-field-dependent magnetic or zone effects.</p></div>
          <div className="active"><span>OO</span><strong>LORENTZ CANDIDATE</strong><p>Desired symmetry, but not proof by itself.</p></div>
          <div className="residual"><span>QC</span><strong>MODEL RESIDUAL</strong><p>Repeat mismatch, drift, tracking errors, random noise.</p></div>
          {physicsMode ? <code>Complete Walsh basis: EE, OE, EO, OO. Residual is a separate quality-control term.</code> : null}
        </div>
      ) : null}
    </div>
  );
}
