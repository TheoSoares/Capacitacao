import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { COMPETENCIES } from '../../data/competencies';

export default function CompetencyRadar({ results }) {
  const data = results.map((r) => ({ subject: COMPETENCIES[r.code]?.shortLabel || r.name, value: r.normalized_score }));
  return <div className="hidden sm:block w-full h-80" aria-hidden="true">
    <ResponsiveContainer width="100%" height={320}>
      <RadarChart data={data} outerRadius="65%">
        <PolarGrid stroke="var(--ss-border)" />
        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: 'currentColor' }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar dataKey="value" stroke="var(--ss-chart-accent)" fill="var(--ss-chart-accent)" fillOpacity={0.3} isAnimationActive={false} />
      </RadarChart>
    </ResponsiveContainer>
  </div>;
}
