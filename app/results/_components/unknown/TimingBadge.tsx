import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

// Yellow "when" badge (clock + short note). "sm" on the Search Online tab;
// "md" (larger, bold) on the Call Facilities tab.
export default function TimingBadge({
  children,
  size = "sm",
}: {
  children: React.ReactNode;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-(--ijl-alert-bg)",
        size === "md" ? "px-4 py-2" : "py-1.5 ps-2 pe-4",
      )}
    >
      <Clock className="h-4 w-4 shrink-0 text-(--ijl-alert-text)" aria-hidden />
      <span
        className={cn(
          "font-proxima text-(--ijl-alert-text)",
          size === "md" ? "text-[16px] font-bold leading-[23px]" : "text-[14px] font-semibold leading-5",
        )}
      >
        {children}
      </span>
    </span>
  );
}
