export function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    placed: "bg-blue-50 text-blue-700",
    packed: "bg-amber-50 text-amber-700",
    shipped: "bg-violet-50 text-violet-700",
    delivered: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-red-50 text-red-600",
  };
  return (
    <span className={`inline-block rounded-md px-2 py-1 text-[11px] font-semibold capitalize ${styles[status] ?? "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}
