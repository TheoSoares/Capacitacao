import Button from './Button';

export default function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="text-center py-12 px-4">
      <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
      {description && <p className="mt-2 text-sm text-slate-500">{description}</p>}
      {actionLabel && (
        <div className="mt-6">
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      )}
    </div>
  );
}
