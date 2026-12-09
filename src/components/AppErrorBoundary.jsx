import React from 'react';

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[OMEGIA] Erreur React récupérée :', error, info?.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
          <section className="w-full max-w-md rounded-3xl border border-purple-500/40 bg-slate-900 p-6 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-purple-400/50 text-3xl text-purple-300">Ω</div>
            <h1 className="text-xl font-bold text-white">OMEGIA rencontre un problème</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Une erreur a interrompu l’affichage. Tes données de compte ne sont pas supprimées.
              Recharge l’application. Si le problème continue, communique ce message au support.
            </p>
            <p className="mt-3 break-words rounded-xl bg-slate-950 p-3 text-left text-xs text-rose-300">
              {String(this.state.error?.message || this.state.error || 'Erreur inconnue')}
            </p>
            <button type="button" onClick={this.handleReload} className="mt-5 w-full rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-3 font-semibold text-white">
              Recharger OMEGIA
            </button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
