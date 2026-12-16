import { useState } from "react";
import { useAction, useQuery } from "convex/react";
import { toast } from "sonner";

import { api } from "../../convex/_generated/api";
import { DayList } from "@/components/DayList";
import { PeriodTotals } from "@/components/PeriodTotals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/lib/utils";

/** Change one's own password: the follow-up to a reset read out loud by the
 *  responsable. Other sessions are closed, this one stays. */
function ChangePassword() {
  const changeMine = useAction(api.password.changeMine);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await changeMine({ current, next });
      setCurrent("");
      setNext("");
      toast.success("Mot de passe changé. Vos autres appareils sont déconnectés.");
    } catch (error) {
      toast.error(errorMessage(error, "Changement impossible"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Changer mon mot de passe
      </h2>
      <form onSubmit={(e) => void submit(e)} className="grid gap-3 sm:grid-cols-2 sm:items-end">
        <div className="space-y-2">
          <Label htmlFor="current-password">Mot de passe actuel</Label>
          <Input
            id="current-password"
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="next-password">Nouveau mot de passe</Label>
          <Input
            id="next-password"
            type="password"
            autoComplete="new-password"
            placeholder="8 caractères minimum"
            value={next}
            onChange={(e) => setNext(e.target.value)}
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          className="min-h-[44px] w-full sm:col-span-2 sm:min-h-0 sm:w-auto sm:justify-self-start"
          disabled={busy || !current || next.trim().length < 8}
        >
          Changer
        </Button>
      </form>
    </section>
  );
}

export function Profil() {
  const me = useQuery(api.auth.me);
  const timesheet = useQuery(api.badges.myTimesheet);

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="space-y-3">
        <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Mon profil
        </h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Nom</dt>
          <dd>{me?.nom || "—"}</dd>
          <dt className="text-muted-foreground">Poste</dt>
          <dd>{me?.poste || "—"}</dd>
          <dt className="text-muted-foreground">Email</dt>
          <dd className="break-all">{me?.email || "—"}</dd>
        </dl>
        <p className="text-xs text-muted-foreground">
          Pour corriger ces informations, demandez à un responsable.
        </p>
      </section>

      <PeriodTotals weeks={timesheet?.weeks} months={timesheet?.months} />

      <section className="space-y-2">
        <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Historique
        </h2>
        <DayList days={timesheet?.days} />
      </section>

      <ChangePassword />
    </div>
  );
}
