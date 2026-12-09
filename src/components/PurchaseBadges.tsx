import KlarnaBadge from "@/components/KlarnaBadge";
import GuaranteeBadge from "@/components/GuaranteeBadge";

/** Klarna und Duftgarantie nebeneinander über dem Kaufbutton. */
const PurchaseBadges = ({ className = "" }: { className?: string }) => (
  <div className={`grid grid-cols-2 gap-2 ${className}`}>
    <KlarnaBadge className="px-2" />
    <GuaranteeBadge />
  </div>
);

export default PurchaseBadges;
