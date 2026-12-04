export default function LoadingState({ message = 'Carregando...' }) {
  return (
    <div className="flex min-h-[20vh] items-center justify-center" role="status">
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}
