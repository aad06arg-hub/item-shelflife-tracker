import { differenceInDays } from "date-fns";

type Status = 'safe' | 'expiring' | 'expired';

interface StatusBadgeProps {
  validityEndDate: Date;
}

export function getStatus(date: Date): Status {
  const now = new Date();
  const diff = differenceInDays(date, now);
  
  if (diff < 0) return 'expired';
  if (diff <= 7) return 'expiring';
  return 'safe';
}

export function StatusBadge({ validityEndDate }: StatusBadgeProps) {
  const status = getStatus(validityEndDate);
  
  const styles = {
    safe: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    expiring: "bg-amber-50 text-amber-700 ring-amber-600/20",
    expired: "bg-red-50 text-red-700 ring-red-600/20",
  };
  
  const labels = {
    safe: "Safe",
    expiring: "Expiring Soon",
    expired: "Expired",
  };

  return (
    <span className={`status-badge ${styles[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
        status === 'safe' ? 'bg-emerald-500' : 
        status === 'expiring' ? 'bg-amber-500' : 'bg-red-500'
      }`}></span>
      {labels[status]}
    </span>
  );
}
