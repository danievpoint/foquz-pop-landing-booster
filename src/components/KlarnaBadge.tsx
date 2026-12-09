import { CalendarDays, CreditCard, FileText, type LucideIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const KLARNA_PINK = "#FFA8CD";

const OPTIONS: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: FileText, title: "Kauf auf Rechnung", text: "Erst erhalten, dann in bis zu 30 Tagen bezahlen – ganz ohne Zinsen." },
  { icon: CalendarDays, title: "Ratenkauf", text: "Teile deinen Einkauf in flexible monatliche Raten auf." },
  { icon: CreditCard, title: "Finanzierung", text: "Längere Laufzeiten für größere Einkäufe – planbar und transparent." },
];

/** Klarna-Hinweis über dem Kaufbutton; Klick öffnet die Übersicht der Zahlarten. */
const KlarnaBadge = ({ className = "" }: { className?: string }) => (
  <Dialog>
    <DialogTrigger asChild>
      <button
        type="button"
        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-black ${className}`}
        style={{ backgroundColor: KLARNA_PINK, color: "#17120F" }}
        aria-label="Zahlen mit Klarna: Heute 0 €. Zahlarten anzeigen"
      >
        <span className="font-extrabold tracking-tight">Klarna.</span>
        <span className="font-medium">Heute 0 €</span>
      </button>
    </DialogTrigger>
    <DialogContent className="max-w-md rounded-2xl border-0 bg-white p-6 sm:rounded-2xl">
      <span className="inline-block w-fit rounded-md px-2.5 py-1 text-sm font-extrabold" style={{ backgroundColor: KLARNA_PINK, color: "#17120F" }}>
        Klarna
      </span>
      <DialogTitle className="sr-only">Zahlen mit Klarna</DialogTitle>
      <DialogDescription className="text-base text-foreground/80">
        Bezahle bequem und flexibel mit Klarna – wähle die Option, die am besten zu dir passt.
      </DialogDescription>
      <ul className="divide-y divide-black/10 border-t border-black/10">
        {OPTIONS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4 py-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: "#FFE4EE" }}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-base font-bold">{title}</strong>
              <span className="text-sm text-foreground/65">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-foreground/50">Verfügbarkeit der Zahlarten kann je nach Bestellung variieren. Es gelten die Bedingungen von Klarna.</p>
    </DialogContent>
  </Dialog>
);

export default KlarnaBadge;
