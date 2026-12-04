import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';

export default function NotFound() {
  return (
    <div className="ss-page">
      <Header />
      <main className="ss-container ss-main text-center">
        <p className="text-5xl font-bold text-purple-700">404</p>
        <h1 className="mt-4 text-xl font-bold text-gray-900">Página não encontrada</h1>
        <p className="mt-2 text-sm text-gray-500">
          O endereço que você abriu não existe ou foi movido.
        </p>
        <Link
          to="/"
          className="ss-action ss-action-primary mt-8"
        >
          Voltar para o início
        </Link>
      </main>
    </div>
  );
}