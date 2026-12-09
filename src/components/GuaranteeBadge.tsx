import { Mail, RotateCcw, ShieldCheck, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

/** Inhalt wie „Unser Versprechen“ (ProductPromise), nur gegliedert. Keine eigenen Zusagen ergänzen. */
const POINTS: Array<{ icon: LucideIcon; title: string; text: ReactNode }> = [
  {
    icon: ShieldCheck,
    title: "4 Wochen Duftgarantie",
    text: (
      <>
        Riecht die Dose innerhalb von 4 Wochen ab Erhalt nicht mehr, bekommst du 100 % dein Geld für die Dose zurück — auch geöffnet (
        <a href="/garantie" className="underline">Garantiebedingungen</a>).
      </>
    ),
  },
  { icon: RotateCcw, title: "14 Tage Widerrufsrecht", text: "Dazu gilt dein gesetzliches 14-tägiges Widerrufsrecht." },
  {
    icon: Mail,
    title: "Fragen?",
    text: <a href="mailto:info@foquz.de" className="underline">info@foquz.de</a>,
  },
];

/** Hinweis „4 Wochen in Ruhe testen“ neben Klarna; Klick öffnet unser Versprechen. */
const GuaranteeBadge = ({ className = "" }: { className?: string }) => (
  <Dialog>
    <DialogTrigger asChild>
      <button
        type="button"
        className={`flex w-full items-center justify-center rounded-xl bg-white px-3 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-black ${className}`}
        aria-label="4 Wochen in Ruhe testen. Unser Versprechen anzeigen"
      >
        4 Wochen in Ruhe testen
      </button>
    </DialogTrigger>
    <DialogContent className="max-w-md rounded-2xl border-0 bg-white p-6 sm:rounded-2xl">
      <DialogTitle className="pr-8 text-xl font-extrabold">Unser Versprechen</DialogTitle>
      <DialogDescription className="sr-only">4 Wochen Duftgarantie und gesetzliches Widerrufsrecht</DialogDescription>
      <ul className="divide-y divide-black/10 border-t border-black/10">
        {POINTS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4 py-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4C2]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-base font-bold">{title}</strong>
              <span className="text-sm text-foreground/65">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </DialogContent>
  </Dialog>
);

export default GuaranteeBadge;
