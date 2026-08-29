import type { Metadata } from 'next';
import { MagsondePresentation } from '@/components/magsonde-presentation';
import '../presentation.css';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'MAGSONDE — The Eight-Minute Story',
  description: 'A concise visual introduction to the MAGSONDE ore-sorting hypothesis.',
};

export default function PresentationPage() {
  return <MagsondePresentation />;
}
