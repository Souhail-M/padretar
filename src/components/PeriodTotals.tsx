import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { formatMinutes, monthLabel, weekLabel } from "@/lib/format";

type Period = { key: string; minutes: number; incomplete: boolean };

/** How many periods are worth showing; further back is history, not payroll. */
const PERIODS_SHOWN = 8;

/**
 * Weekly / monthly totals, as computed by the server (badges.summarize).
 * Shared by the employee's own profile and the admin's fiche, so both read
 * their hours the same way. `children` sits under the header (export buttons).
 */
export function PeriodTotals({
  weeks,
  months,
  children,
}: {
  weeks: Period[] | undefined;
  months: Period[] | undefined;
  children?: ReactNode;
}) {
  const [scale, setScale] = useState<"week" | "month">("week");
  const loaded = weeks !== undefined && months !== undefined;
  const shown = ((scale === "week" ? weeks : months) ?? []).slice(0, PERIODS_SHOWN);

  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Totaux
        </h2>
        <div className="flex gap-1">
          <Button
            size="sm"
            variant={scale === "week" ? "default" : "ghost"}
            onClick={() => setScale("week")}
          >
            Semaine
          </Button>
          <Button
            size="sm"
            variant={scale === "month" ? "default" : "ghost"}
            onClick={() => setScale("month")}
          >
            Mois
          </Button>
        </div>
      </div>
      {children}

      {!loaded ? null : shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun pointage.</p>
      ) : (
        <>
          <div className="rounded-xl border bg-card">
            <ul className="divide-y divide-border/50">
              {shown.map((period) => (
                <li
                  key={period.key}
                  className="flex items-baseline justify-between gap-4 px-4 py-2.5"
                >
                  <span className="text-sm capitalize text-muted-foreground">
                    {scale === "week" ? weekLabel(period.key) : monthLabel(period.key)}
                  </span>
                  <span className="tnum shrink-0 text-sm">
                    {formatMinutes(period.minutes)}
                    {period.incomplete && <span className="text-exit"> *</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {shown.some((period) => period.incomplete) && (
            <p className="text-xs text-muted-foreground">
              * contient une journée sans sortie : le total est sous-évalué.
            </p>
          )}
        </>
      )}
    </section>
  );
}
