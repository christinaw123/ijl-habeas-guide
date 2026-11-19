import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Site content column (832px). The header logo, the back link and the homepage
// hero text all sit on its start edge, so they line up on every page.
export default function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="w-full px-8">
      <div className={cn("mx-auto max-w-208", className)}>{children}</div>
    </div>
  );
}
