export function YurisNote({ notes }: { notes: string }) {
  return (
    <div className="rounded-card bg-flour-deep p-5">
      <p className="mb-2 font-display text-h3">Yuri&apos;s note</p>
      <p className="text-body text-slate">{notes}</p>
    </div>
  );
}
