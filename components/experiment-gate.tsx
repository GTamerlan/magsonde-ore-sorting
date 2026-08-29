'use client';

import { useMemo, useState } from 'react';
import { Check, CircleAlert, RotateCcw, X } from 'lucide-react';
import { ScientificBadge } from '@/components/scientific-ui';

type ControlState = 'correct' | 'unchecked' | 'failed';
type GateState = 'pass' | 'inconclusive' | 'fail' | 'pending';

type Scenario = {
  label: string;
  auc: number;
  snr: number;
  cv: number;
  deltaAuc: number;
  controls: ControlState;
};

const scenarios: Scenario[] = [
  { label: 'PASSING CASE', auc: 0.88, snr: 12, cv: 12, deltaAuc: 0.06, controls: 'correct' },
  { label: 'GRAY ZONE', auc: 0.82, snr: 12, cv: 12, deltaAuc: 0.06, controls: 'correct' },
  { label: 'NO INCREMENT', auc: 0.89, snr: 13, cv: 11, deltaAuc: 0.02, controls: 'correct' },
  { label: 'CONTROL FAIL', auc: 0.91, snr: 15, cv: 10, deltaAuc: 0.07, controls: 'failed' },
];

function statusLabel(state: GateState) {
  if (state === 'pass') return 'PASS';
  if (state === 'inconclusive') return 'GRAY';
  if (state === 'pending') return 'UNCHECKED';
  return 'FAIL';
}

function GateIcon({ state }: { state: GateState }) {
  if (state === 'pass') return <Check size={15} aria-hidden="true" />;
  if (state === 'inconclusive' || state === 'pending') return <CircleAlert size={15} aria-hidden="true" />;
  return <X size={15} aria-hidden="true" />;
}

function RangeGate({
  id,
  label,
  target,
  value,
  display,
  min,
  max,
  step,
  state,
  onChange,
}: {
  id: string;
  label: string;
  target: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  state: GateState;
  onChange: (value: number) => void;
}) {
  const position = ((value - min) / (max - min)) * 100;

  return (
    <div className={`gate-input gate-${state}`}>
      <div className="gate-input-heading">
        <label htmlFor={id}>{label}</label>
        <span><GateIcon state={state} />{statusLabel(state)}</span>
      </div>
      <div className="gate-value-row">
        <output htmlFor={id}>{display}</output>
        <small>TARGET {target}</small>
      </div>
      <div className="gate-range-shell">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <i style={{ width: `${position}%` }} aria-hidden="true" />
      </div>
    </div>
  );
}

export function ExperimentGateExplorer() {
  const [auc, setAuc] = useState(0.82);
  const [snr, setSnr] = useState(12);
  const [cv, setCv] = useState(12);
  const [deltaAuc, setDeltaAuc] = useState(0.06);
  const [controls, setControls] = useState<ControlState>('correct');

  const aucState: GateState = auc >= 0.85 ? 'pass' : auc >= 0.8 ? 'inconclusive' : 'fail';
  const snrState: GateState = snr >= 10 ? 'pass' : 'fail';
  const cvState: GateState = cv <= 15 ? 'pass' : 'fail';
  const incrementState: GateState = deltaAuc >= 0.05 ? 'pass' : 'fail';
  const controlState: GateState = controls === 'correct' ? 'pass' : controls === 'unchecked' ? 'pending' : 'fail';

  const decision = useMemo(() => {
    const supportingGatesPass = [snrState, cvState, incrementState, controlState].every((state) => state === 'pass');
    if (aucState === 'pass' && supportingGatesPass) {
      return {
        state: 'go',
        label: 'ADVANCE',
        title: 'ENGINEER THE DYNAMIC RECEIVER.',
        body: 'This hypothetical case clears the stated G0 / G1 gates. It would earn—not prove—the next engineering stage.',
      };
    }
    if (aucState === 'inconclusive' && supportingGatesPass) {
      return {
        state: 'gray',
        label: 'INCONCLUSIVE',
        title: 'RETEST OR REDESIGN.',
        body: 'AUC 0.80–0.85 is deliberately not a pass. Freeze the analysis, inspect failure modes, and run a new blind test.',
      };
    }
    return {
      state: 'stop',
      label: 'DO NOT ADVANCE',
      title: 'THE CLAIM HAS NOT EARNED THE MACHINE.',
      body: 'At least one required gate fails or remains unchecked. The architecture should stop, narrow, or be redesigned before scale-up.',
    };
  }, [aucState, snrState, cvState, incrementState, controlState]);

  const applyScenario = (scenario: Scenario) => {
    setAuc(scenario.auc);
    setSnr(scenario.snr);
    setCv(scenario.cv);
    setDeltaAuc(scenario.deltaAuc);
    setControls(scenario.controls);
  };

  return (
    <div className="gate-explorer">
      <div className="gate-explorer-head">
        <div>
          <ScientificBadge kind="ILLUSTRATIVE">HYPOTHETICAL INPUTS / NOT MAGSONDE DATA</ScientificBadge>
          <h3>REHEARSE THE DECISION BEFORE THE DATA EXISTS.</h3>
          <p>Move the controls or load a scenario. The thresholds come from the proposed program; every number below is user-selected.</p>
        </div>
        <div className="gate-presets" aria-label="Load a hypothetical gate scenario">
          {scenarios.map((scenario) => (
            <button key={scenario.label} type="button" onClick={() => applyScenario(scenario)}>{scenario.label}</button>
          ))}
          <button type="button" className="reset-scenario" onClick={() => applyScenario(scenarios[1])} aria-label="Reset to gray-zone scenario"><RotateCcw size={13} /></button>
        </div>
      </div>

      <div className="gate-explorer-body">
        <div className="gate-inputs">
          <RangeGate id="gate-auc" label="BLIND AUC" target="≥ 0.85" value={auc} display={auc.toFixed(2)} min={0.5} max={1} step={0.01} state={aucState} onChange={setAuc} />
          <RangeGate id="gate-snr" label="CONTACT SNR" target="≥ 10 dB" value={snr} display={`${snr.toFixed(0)} dB`} min={0} max={20} step={1} state={snrState} onChange={setSnr} />
          <RangeGate id="gate-cv" label="REPEATABILITY CV" target="≤ 15%" value={cv} display={`${cv.toFixed(0)}%`} min={5} max={30} step={1} state={cvState} onChange={setCv} />
          <RangeGate id="gate-increment" label="INCREMENTAL ΔAUC" target="≥ 0.05" value={deltaAuc} display={deltaAuc.toFixed(2)} min={0} max={0.1} step={0.01} state={incrementState} onChange={setDeltaAuc} />

          <fieldset className={`control-gate gate-${controlState}`}>
            <legend>CAUSAL POLARITY + NULL CONTROLS</legend>
            <div>
              {([
                ['correct', 'CORRECT SIGN / NULL'],
                ['unchecked', 'UNCHECKED'],
                ['failed', 'WRONG OR UNSUPPRESSED'],
              ] as [ControlState, string][]).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={controls === value} className={controls === value ? 'active' : ''} onClick={() => setControls(value)}>{label}</button>
              ))}
            </div>
            <p>Required: the expected sign reversal and substantial suppression in zero-bias / null conditions.</p>
          </fieldset>
        </div>

        <aside className={`gate-decision decision-${decision.state}`} aria-live="polite">
          <span>G0 / G1 SCENARIO DECISION</span>
          <div className="decision-orbit"><i /><i /><strong>{decision.label}</strong></div>
          <h4>{decision.title}</h4>
          <p>{decision.body}</p>
          <dl>
            <div><dt>AUC</dt><dd className={`state-${aucState}`}>{statusLabel(aucState)}</dd></div>
            <div><dt>SNR</dt><dd className={`state-${snrState}`}>{statusLabel(snrState)}</dd></div>
            <div><dt>CV</dt><dd className={`state-${cvState}`}>{statusLabel(cvState)}</dd></div>
            <div><dt>ΔAUC</dt><dd className={`state-${incrementState}`}>{statusLabel(incrementState)}</dd></div>
            <div><dt>CONTROLS</dt><dd className={`state-${controlState}`}>{statusLabel(controlState)}</dd></div>
          </dl>
          <small>Decision-curve benefit may substitute for the ΔAUC branch in the proposed protocol; that alternative is not modeled here.</small>
        </aside>
      </div>
    </div>
  );
}
