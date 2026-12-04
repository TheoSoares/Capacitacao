import Button from './Button';

export default function ErrorState({
  title = 'Não foi possível carregar esta página',
  description = 'Tente novamente em instantes.',
  onRetry,
}) {
  return (
    <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-center" role="alert">
      <h2 className="font-semibold text-red-800">{title}</h2>
      <p className="mt-1 text-sm text-red-700">{description}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-4 border-red-200 text-red-800 hover:bg-red-100" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}
