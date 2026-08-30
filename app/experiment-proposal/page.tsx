import type { Metadata } from 'next';
import { MagsondeExperimentProposal } from '@/components/magsonde-experiment-proposal';
import '../experiment-proposal.css';

export const dynamic = 'force-static';

const title = 'MAGSONDE — Experiment Proposal';
const description = 'A $300-capped student learning experiment, a six-week plan, and evidence-led milestones toward a real ore-sorting company.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: 'website', images: [] },
  twitter: { card: 'summary', title, description, images: [] },
};

export default function ExperimentProposalPage() {
  return <MagsondeExperimentProposal />;
}
