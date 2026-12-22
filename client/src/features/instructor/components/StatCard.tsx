interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  description: string;
}

export default function StatCard({
  icon,
  label,
  value,
  description,
}: StatCardProps) {
  return (
    <div className="relative w-full rounded-2xl border border-zinc-200 bg-white p-4 transition">
      <div className="flex items-start justify-between">
        <div className="stat-card-icon">{icon}</div>
        <span className="mb-2 font-medium text-secondary/80">{label}</span>
      </div>

      <div className="mt-4">
        <div className="text-2xl font-semibold tracking-tight text-secondary">
          {value}
        </div>

        <p className="mt-0.5 text-xs text-secondary/45">{description}</p>
      </div>
    </div>
  );
}
