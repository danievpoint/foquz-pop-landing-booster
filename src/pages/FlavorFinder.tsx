import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import SeoHead from "@/components/SeoHead";
import { flavorProducts } from "@/data/products";
import { supabase } from "@/integrations/supabase/client";
import {
  intensityOptions,
  parseFlavorRecommendation,
  tasteOptions,
  type FlavorFinderRequest,
} from "@/lib/flavorFinder";

const FlavorFinder = () => {
  const [taste, setTaste] = useState<FlavorFinderRequest["taste"] | null>(null);
  const [intensity, setIntensity] = useState<FlavorFinderRequest["intensity"] | null>(null);

  const recommendation = useMutation({
    mutationFn: async (input: FlavorFinderRequest) => {
      const { data, error } = await supabase.functions.invoke("flavor-finder", { body: input });
      if (error) throw error;
      return parseFlavorRecommendation(data);
    },
  });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!taste || !intensity || recommendation.isPending) return;
    recommendation.mutate({ taste, intensity });
  };

  const result = recommendation.data;
  const product = result ? flavorProducts.find((item) => item.handle === result.handle) : undefined;
  const alternative = result ? flavorProducts.find((item) => item.handle === result.alternativeHandle) : undefined;

  return (
    <>
      <SeoHead
        title="KI-Sortenberater – Finde deinen FOQUZ Flavour"
        description="Wähle deine Dufrichtung und gewünschte Intensität. Der FOQUZ KI-Sortenberater empfiehlt dir eine passende Sorte und eine Alternative."
        path="/sortenberater"
      />
      <Navbar />
      <main className="min-h-screen bg-background px-4 pb-16 pt-32 md:pb-24 md:pt-40">
        <div className="container mx-auto max-w-3xl">
          <div className="mb-8 text-center md:mb-10">
            <div className="comic-outline comic-shadow mb-5 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2">
              <Sparkles size={17} aria-hidden="true" />
              <span className="text-xs font-extrabold uppercase tracking-wider md:text-sm">Persönliche Duftempfehlung</span>
            </div>
            <h1 className="mb-4 text-4xl md:text-6xl">KI-Sortenberater</h1>
            <p className="mx-auto max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Zwei schnelle Fragen, ein passender FOQUZ Flavour. Ohne Konto und ohne persönliche Angaben.
            </p>
          </div>

          <form onSubmit={submit} className="comic-card space-y-7 p-5 md:space-y-8 md:p-8">
            <fieldset>
              <legend className="mb-4 text-xl font-extrabold uppercase md:text-2xl">1. Welche Dufrichtung magst du?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {tasteOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 border-foreground p-4 transition-colors ${taste === option.value ? "bg-secondary" : "bg-card"}`}
                  >
                    <input
                      type="radio"
                      name="taste"
                      value={option.value}
                      checked={taste === option.value}
                      onChange={() => {
                        setTaste(option.value);
                        recommendation.reset();
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-black"
                    />
                    <span>
                      <span className="block text-base font-extrabold leading-tight">{option.label}</span>
                      <span className="mt-1 block text-sm leading-snug text-muted-foreground">{option.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-4 text-xl font-extrabold uppercase md:text-2xl">2. Wie intensiv darf es sein?</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {intensityOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 border-foreground p-4 transition-colors ${intensity === option.value ? "bg-secondary" : "bg-card"}`}
                  >
                    <input
                      type="radio"
                      name="intensity"
                      value={option.value}
                      checked={intensity === option.value}
                      onChange={() => {
                        setIntensity(option.value);
                        recommendation.reset();
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-black"
                    />
                    <span>
                      <span className="block text-base font-extrabold leading-tight">{option.label}</span>
                      <span className="mt-1 block text-sm leading-snug text-muted-foreground">{option.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="text-center">
              <button
                type="submit"
                disabled={!taste || !intensity || recommendation.isPending}
                className="comic-btn inline-flex items-center gap-2 bg-primary text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {recommendation.isPending ? <Loader2 className="animate-spin" size={20} aria-hidden="true" /> : <Sparkles size={20} aria-hidden="true" />}
                {recommendation.isPending ? "Empfehlung wird erstellt" : "Empfehlung erhalten"}
              </button>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Deine Auswahl wird zur Erstellung dieser Empfehlung an den KI-Dienst übermittelt.
              </p>
            </div>
          </form>

          <div aria-live="polite">
            {recommendation.isError && (
              <div role="alert" className="comic-card mt-6 bg-card p-5 text-center">
                <p className="font-bold leading-relaxed">Der Sortenberater ist gerade nicht erreichbar. Deine Auswahl bleibt erhalten – bitte versuche es gleich noch einmal.</p>
              </div>
            )}

            {result && product && alternative && (
              <section aria-labelledby="recommendation-title" className="mt-8 md:mt-10">
                <h2 id="recommendation-title" className="mb-5 text-center text-3xl md:text-4xl">Dein Match</h2>
                <article className="comic-card overflow-hidden md:grid md:grid-cols-2">
                  <img src={product.image} alt={product.name} className="aspect-square h-full w-full object-cover" />
                  <div className="flex flex-col justify-center p-6 md:p-8">
                    <p className="mb-2 text-sm font-extrabold uppercase tracking-wider text-primary">Unsere Empfehlung</p>
                    <h3 className="mb-3 text-3xl normal-case">{product.name}</h3>
                    <p className="text-base leading-relaxed text-muted-foreground">{result.reason}</p>
                    <Link to={`/produkt/${product.handle}`} className="comic-btn mt-6 inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground">
                      Produkt ansehen <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  </div>
                </article>

                <article className="comic-card mt-6 p-5 md:p-6">
                  <p className="mb-2 text-sm font-extrabold uppercase tracking-wider">Auch passend: {alternative.name}</p>
                  <p className="text-base leading-relaxed text-muted-foreground">{result.alternativeReason}</p>
                  <Link to={`/produkt/${alternative.handle}`} className="mt-4 inline-flex items-center gap-2 font-extrabold underline underline-offset-4">
                    {alternative.name} ansehen <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </article>
              </section>
            )}
          </div>

          <div className="mt-10 text-center">
            <Link to="/#sorten" className="inline-flex items-center gap-2 font-extrabold underline underline-offset-4">
              <ArrowLeft size={17} aria-hidden="true" /> Zurück zu allen Sorten
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default FlavorFinder;
