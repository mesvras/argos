export default function Home() {
  return (
    <main className="min-h-screen bg-canvas p-8">
      <section className="max-w-xl rounded-lg border border-border bg-surface p-6">
        <h1 className="text-2xl font-semibold text-text">Argos</h1>
        <p className="mt-2 text-text-muted">Verificação do pipeline de tokens.</p>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <dt className="text-text-muted">Esfera OD</dt>
          <dd className="text-right">−1,25</dd>
          <dt className="text-text-muted">Esfera OE</dt>
          <dd className="text-right">+10,00</dd>
          <dt className="text-text-muted">Prontuário</dt>
          <dd className="text-right font-mono">0001-OIl</dd>
        </dl>
        <button className="mt-6 h-control rounded-md bg-primary px-4 text-sm font-medium text-primary-fg duration-fast ease-standard hover:bg-primary-hover">
          Ação principal
        </button>
      </section>
    </main>
  );
}
