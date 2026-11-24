import { Clock } from "lucide-react";

// Yellow "when" badge (clock + short note) on the Search Online tab.
export default function TimingBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-(--ijl-alert-bg) py-1.5 ps-2 pe-4">
      <Clock className="h-4 w-4 shrink-0 text-(--ijl-alert-text)" aria-hidden />
      <span className="font-proxima text-[14px] font-semibold leading-5 text-(--ijl-alert-text)">
        {children}
      </span>
    </span>
  );
}
