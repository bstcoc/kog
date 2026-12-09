
export function StatBar({ added, removed }: { added: number; removed: number }) {
  const total = added + removed;
  const cells = 12;
  const green = Math.round((added / Math.max(total, 1)) * cells);
  return (
    <span className="flex gap-1">
      {Array.from({ length: cells }, (_, index) => (
        <span
          key={index}
          className={`h-3 w-3 rounded-[3px] ${index < green ? "bg-risk-low/70" : "bg-risk-high/55"}`}
        />
      ))}
    </span>
  );
}
