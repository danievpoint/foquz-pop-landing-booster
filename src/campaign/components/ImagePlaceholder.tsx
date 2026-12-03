import { ImageIcon } from "lucide-react";

interface Props {
  /** Eindeutiger Name, unter dem Keanu das Bild liefert, z. B. "xmas-hero-video". */
  name: string;
  width: number;
  height: number;
  motif: string;
  className?: string;
}

/**
 * Klar benannter Bildplatzhalter mit Maßen und Motivbeschreibung.
 * Wird durch ein echtes Bild ersetzt, sobald es geliefert ist.
 */
const ImagePlaceholder = ({ name, width, height, motif, className = "" }: Props) => (
  <div
    role="img"
    aria-label={`Bildplatzhalter: ${motif}`}
    data-placeholder={name}
    className={`flex w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-foreground/40 bg-muted/60 p-3 text-center ${className}`}
    style={{ aspectRatio: `${width} / ${height}` }}
  >
    <ImageIcon className="h-6 w-6 text-foreground/40" aria-hidden="true" />
    <p className="text-[11px] font-black uppercase tracking-wide text-foreground/60">Platzhalter · {name}</p>
    <p className="text-[11px] font-bold text-foreground/50">{width} × {height} px</p>
    <p className="max-w-[28ch] text-xs leading-snug text-foreground/70">{motif}</p>
  </div>
);

export default ImagePlaceholder;
