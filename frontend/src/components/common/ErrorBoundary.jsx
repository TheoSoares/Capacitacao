import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Erro não tratado:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div role="alert" className="ss-page ss-container ss-main text-center">
        <h1 className="text-xl font-bold text-gray-900">Algo deu errado</h1>
        <p className="mt-2 text-sm text-gray-500">
          Ocorreu um erro inesperado. Recarregue para recuperar os dados enviados. Respostas ainda não enviadas podem precisar ser preenchidas novamente.
        </p>
        <button
          onClick={() => window.location.assign('/')}
          className="ss-action ss-action-primary mt-8"
        >
          Recarregar o app
        </button>
      </div>
    );
  }
}