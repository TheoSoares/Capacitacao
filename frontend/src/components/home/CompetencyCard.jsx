import Card from '../common/Card';

export default function CompetencyCard({ icon, title, description, bgColor }) {
  return (
    <Card className={`${bgColor}`}>
      <span aria-hidden="true" className="block text-3xl mb-3">{icon}</span>
      <h3 className="font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </Card>
  );
}