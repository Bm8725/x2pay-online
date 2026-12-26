export function ModulePage({ title, info, children }: { title: string; info: string; children?: React.ReactNode }) {
  return (
    <>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-1 text-[var(--muted)]">{info}</p>
      <section className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--card)] p-5">
        {children ?? <p className="text-[var(--muted)]">Urmează să completăm.</p>}
      </section>
    </>
  );
}