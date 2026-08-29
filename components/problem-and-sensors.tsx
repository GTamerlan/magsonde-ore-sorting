'use client';

import { useMemo, useState } from 'react';
import { Eye, ScanLine, Waves, Radio, Atom, Disc3 } from 'lucide-react';
import { RockDiagram, ScientificBadge } from '@/components/scientific-ui';

const processRocks = Array.from({ length: 25 }, (_, index) => ({
  id: index,
  ore: [1, 4, 7, 8, 12, 15, 18, 21, 24].includes(index),
  size: 0.72 + ((index * 17) % 8) / 20,
  rotate: (index * 37) % 90 - 45,
}));

export function ProblemFlow() {
  const [rejected, setRejected] = useState(25);
  const [metalRecovery, setMetalRecovery] = useState(97);
  const rejectedCount = Math.round((rejected / 100) * processRocks.length);
  const energyIndex = Math.round(100 - rejected * 0.8);
  const waterIndex = Math.round(100 - rejected * 0.72);
  const reagentIndex = Math.round(100 - rejected * 0.65);
  const tailingsIndex = 100 - rejected;
  const oreRocks = processRocks.filter((rock) => rock.ore);
  const barrenRocks = processRocks.filter((rock) => !rock.ore);
  const oreLossCount = Math.min(rejectedCount, Math.round(oreRocks.length * (1 - metalRecovery / 100)));
  const oreLossRocks = oreLossCount > 0 ? oreRocks.slice(0, oreLossCount) : [];
  const rejectedRocks = [...oreLossRocks, ...barrenRocks.slice(0, Math.max(0, rejectedCount - oreLossCount))];
  const rejectedIds = new Set(rejectedRocks.map((rock) => rock.id));
  const acceptedRocks = processRocks.filter((rock) => !rejectedIds.has(rock.id));

  return (
    <div className="problem-flow">
      <div className="flow-toggle" aria-label="Comparison state">
        <span>WITHOUT EARLY SORTING</span>
        <span className="flow-toggle-track"><i style={{ width: `${rejected}%` }} /></span>
        <strong>WITH EARLY SORTING</strong>
      </div>

      <div className="process-viz" aria-label="Animated process flow comparing grind-all with early rejection">
        <div className="process-source">
          <span>ROM</span>
          <div className="rock-stream">
            {processRocks.map((rock) => (
              <i
                key={rock.id}
                className={rock.ore ? 'ore-rock' : ''}
                style={{ '--rock-scale': rock.size, '--rock-rotate': `${rock.rotate}deg` } as React.CSSProperties}
              />
            ))}
          </div>
        </div>

        <div className="process-machine sorter-machine">
          <span className="machine-label">INTERROGATE</span>
          <span className="machine-field" />
          <strong>40–80 mm</strong>
        </div>

        <div className="process-split">
          <div className="split-accept">
            <span>PROCESS</span>
            <div className="split-rocks">
              {acceptedRocks.map((rock) => (
                <i key={rock.id} className={rock.ore ? 'ore-rock' : ''} />
              ))}
            </div>
          </div>
          <div className="split-reject">
            <span>REJECT</span>
            <div className="split-rocks">
              {rejectedRocks.map((rock) => (
                <i key={rock.id} className={rock.ore ? 'ore-rock' : ''} />
              ))}
            </div>
          </div>
        </div>

        <div className="process-machine mill-machine">
          <span className="mill-ring" />
          <span className="machine-label">MILL</span>
          <strong>{acceptedRocks.length} / 25 ROCKS</strong>
        </div>
      </div>

      <div className="scenario-control">
        <div className="scenario-sliders">
          <div>
            <div className="range-heading">
              <label htmlFor="mass-rejected">MASS REJECTED</label>
              <output htmlFor="mass-rejected">{rejected}%</output>
            </div>
            <input
              id="mass-rejected"
              type="range"
              min="0"
              max="30"
              step="1"
              value={rejected}
              onChange={(event) => setRejected(Number(event.target.value))}
              aria-valuetext={`${rejected} percent illustrative mass rejection`}
            />
          </div>
          <div>
            <div className="range-heading">
              <label htmlFor="metal-recovery">METAL RECOVERY ASSUMPTION</label>
              <output htmlFor="metal-recovery">{metalRecovery}%</output>
            </div>
            <input
              id="metal-recovery"
              type="range"
              min="85"
              max="100"
              step="1"
              value={metalRecovery}
              onChange={(event) => setMetalRecovery(Number(event.target.value))}
              aria-valuetext={`${metalRecovery} percent illustrative metal recovery assumption`}
            />
          </div>
        </div>
        <div className="scenario-readouts">
          <div><span>MILL ENERGY INDEX</span><strong>{energyIndex}</strong><i style={{ width: `${energyIndex}%` }} /></div>
          <div><span>WATER DEMAND INDEX</span><strong>{waterIndex}</strong><i style={{ width: `${waterIndex}%` }} /></div>
          <div><span>REAGENT CONTACT INDEX</span><strong>{reagentIndex}</strong><i style={{ width: `${reagentIndex}%` }} /></div>
          <div><span>TAILINGS MASS INDEX</span><strong>{tailingsIndex}</strong><i style={{ width: `${tailingsIndex}%` }} /></div>
          <div><span>EARLY REJECT</span><strong>{rejectedCount}</strong><i style={{ width: `${Math.max(3, rejected * 3.3)}%` }} /></div>
          <div><span>VALUABLE ROCKS MISROUTED</span><strong>{oreLossCount}</strong><i className="loss-bar" style={{ width: `${Math.max(3, oreLossCount * 28)}%` }} /></div>
        </div>
        <div className="scenario-note">
          <ScientificBadge kind="ILLUSTRATIVE">RELATIVE SCENARIO</ScientificBadge>
          <p>Indices show direction, not a universal savings claim. The 25-rock routing sketch is discrete and now allows valuable material to be lost; real value depends on recovery, geology, cost, and plant constraints.</p>
        </div>
      </div>
    </div>
  );
}

type SensorKey = 'optical' | 'xrf' | 'xrt' | 'em' | 'mr' | 'magsonde';

const sensorData: Record<SensorKey, {
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  measurement: string;
  strength: string;
  limit: string;
  effect: 'quiet' | 'scan' | 'current' | 'acoustic';
}> = {
  optical: {
    label: 'OPTICAL', icon: Eye, effect: 'quiet',
    measurement: 'Surface reflectance, color, and texture.',
    strength: 'Fast and mature where value is visibly exposed.',
    limit: 'Hidden mineralization is outside the measurement.',
  },
  xrf: {
    label: 'XRF / LIBS', icon: ScanLine, effect: 'scan',
    measurement: 'Elemental signal from a shallow excited or ablated spot.',
    strength: 'Chemically useful on representative surfaces.',
    limit: 'Dust, water, matrix, and surface bias can dominate.',
  },
  xrt: {
    label: 'XRT', icon: Disc3, effect: 'scan',
    measurement: 'Whole-particle attenuation projection.',
    strength: 'Mature internal sensing at industrial speed.',
    limit: 'Density / effective-Z contrast is not unique mineral chemistry.',
  },
  em: {
    label: 'EM', icon: Radio, effect: 'current',
    measurement: 'Integrated conductive and magnetic response.',
    strength: 'Fast, volumetric, and comparatively simple.',
    limit: 'Conductivity, permeability, shape, and connectedness can look alike.',
  },
  mr: {
    label: 'MAGNETIC RESONANCE', icon: Atom, effect: 'quiet',
    measurement: 'Mineral-specific bulk nuclear-spin response.',
    strength: 'A serious competitor for compatible mineralogy.',
    limit: 'Typically makes a larger parcel or stream decision, not a particle image.',
  },
  magsonde: {
    label: 'MAGSONDE CONCEPT', icon: Waves, effect: 'acoustic',
    measurement: 'Proposed acoustic response linked to conductivity gradients.',
    strength: 'May add boundary and propagation-time structure to induction.',
    limit: 'No ore-sorting performance exists; coupling and SNR may kill it.',
  },
};

export function HiddenValueChallenge() {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className={`hidden-value-challenge ${revealed ? 'revealed' : ''}`}>
      <div className="challenge-heading">
        <div>
          <ScientificBadge kind="ILLUSTRATIVE">SAME SURFACE / DIFFERENT INTERIOR</ScientificBadge>
          <h3>WHICH ROCK WOULD YOU KEEP?</h3>
        </div>
        <button type="button" aria-pressed={revealed} onClick={() => setRevealed((value) => !value)}>
          {revealed ? 'HIDE INTERNALS' : 'REVEAL INTERNALS'}
        </button>
      </div>
      <div className="challenge-pair">
        <div>
          <span>PARTICLE A / 50 mm</span>
          <RockDiagram effect="quiet" mineralization={72} inclusionTone={revealed ? 'mineral' : 'hidden'} showField={false} />
          <strong>{revealed ? 'CONDUCTIVE SULFIDE TEXTURE' : 'GRAY SURFACE'}</strong>
        </div>
        <div>
          <span>PARTICLE B / 50 mm</span>
          <RockDiagram effect="quiet" mineralization={0} inclusionTone={revealed ? 'mineral' : 'hidden'} showField={false} />
          <strong>{revealed ? 'NO MODELED SULFIDE INCLUSIONS' : 'GRAY SURFACE'}</strong>
        </div>
      </div>
    </div>
  );
}

export function SensorLens() {
  const [sensor, setSensor] = useState<SensorKey>('optical');
  const data = sensorData[sensor];

  return (
    <div className="sensor-lens">
      <div className="sensor-tabs" aria-label="Compare sensing methods">
        {(Object.entries(sensorData) as [SensorKey, typeof data][]).map(([key, item]) => {
          const Icon = item.icon;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={sensor === key}
              className={sensor === key ? 'active' : ''}
              onClick={() => setSensor(key)}
            >
              <Icon size={14} />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className={`sensor-stage sensor-${sensor}`}>
        <div className="sensor-stage-label">
          <span>SAME PARTICLE / DIFFERENT MEASUREMENT</span>
          <strong>07A-1842</strong>
        </div>
        <RockDiagram
          effect={data.effect}
          mineralization={72}
          grainSize={58}
          receiverSide={sensor === 'magsonde' ? 'both' : 'none'}
          inclusionTone={sensor === 'optical' || sensor === 'xrf' || sensor === 'mr' ? 'hidden' : sensor === 'xrt' ? 'density' : 'mineral'}
          showField={sensor === 'em' || sensor === 'magsonde'}
        />
        {sensor === 'optical' ? <div className="surface-veil"><span>SURFACE ONLY</span></div> : null}
        {sensor === 'xrf' ? <div className="xrf-beam"><i /><span>SHALLOW SPOT</span></div> : null}
        {sensor === 'xrt' ? <div className="xrt-fan"><i /><i /><i /><span>ATTENUATION PROJECTION</span></div> : null}
        {sensor === 'mr' ? <div className="mr-volume"><i /><i /><i /><span>BULK RESONANT RESPONSE</span></div> : null}
        {sensor === 'em' ? <div className="em-caption">COMPLEX SECONDARY-FIELD TRANSIENT</div> : null}
        {sensor === 'magsonde' ? <ScientificBadge kind="HYPOTHESIS">PROPOSED ORE RESPONSE</ScientificBadge> : null}
      </div>

      <div className="sensor-copy">
        <div>
          <span>MEASURES</span>
          <p>{data.measurement}</p>
        </div>
        <div>
          <span>EXCELLENT AT</span>
          <p>{data.strength}</p>
        </div>
        <div>
          <span>THE LIMIT</span>
          <p>{data.limit}</p>
        </div>
      </div>
    </div>
  );
}

export function TargetRockLab() {
  const [mineralization, setMineralization] = useState(64);
  const [grain, setGrain] = useState(52);
  const grainMillimeters = useMemo(() => 0.1 * Math.pow(100, grain / 100), [grain]);
  const outsideEnvelope = grainMillimeters < 0.5;

  return (
    <div className="target-rock-lab">
      <div className="target-rock-view">
        <div className="particle-dossier">
          <span>PRIMARY TARGET / PROPOSED</span>
          <strong>PARTICLE 07A-1842</strong>
          <dl>
            <div><dt>SIZE CLASS</dt><dd>40–80 mm</dd></div>
            <div><dt>TEXTURE</dt><dd>{grainMillimeters.toFixed(grainMillimeters < 1 ? 2 : 1)} mm aggregates</dd></div>
            <div><dt>MINERAL SYSTEM</dt><dd>Chalcopyrite-dominant Cu / selected Cu-Ni</dd></div>
          </dl>
        </div>
        <RockDiagram effect="quiet" mineralization={mineralization} grainSize={grain} />
        {outsideEnvelope ? (
          <div className="envelope-warning">
            <span>!</span>
            <p><strong>OUTSIDE INITIAL TARGET ENVELOPE</strong>Isolated 100 μm grains are not a claimed resolution.</p>
          </div>
        ) : null}
      </div>

      <div className="target-controls">
        <div className="lab-control">
          <div className="range-heading">
            <label htmlFor="mineralization">ILLUSTRATIVE CONDUCTIVE TEXTURE</label>
            <output htmlFor="mineralization">{mineralization}% VISUAL DENSITY</output>
          </div>
          <input id="mineralization" type="range" min="0" max="100" value={mineralization} onChange={(event) => setMineralization(Number(event.target.value))} />
          <p>Visual density is not Cu grade and not a predicted signal amplitude.</p>
        </div>
        <div className="lab-control">
          <div className="range-heading">
            <label htmlFor="grain-size">AGGREGATE / VEINLET SCALE</label>
            <output htmlFor="grain-size">{grainMillimeters.toFixed(grainMillimeters < 1 ? 2 : 1)} mm</output>
          </div>
          <input id="grain-size" type="range" min="0" max="100" value={grain} onChange={(event) => setGrain(Number(event.target.value))} />
          <div className="scale-legend"><span>0.1 mm</span><span>0.5 mm</span><span>10 mm</span></div>
        </div>
        <div className="target-note">
          <ScientificBadge kind="HYPOTHESIS">UNTESTED ORE ENVELOPE</ScientificBadge>
          <p>Response also depends on connectivity, orientation, permeability, skin depth, moisture, and mineral species.</p>
        </div>
      </div>
    </div>
  );
}
