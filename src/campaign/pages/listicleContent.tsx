import { Clock, Footprints, Hand, Leaf, Palmtree, Smile, Utensils } from "lucide-react";
import type { FaqItem } from "../components/Sections";
import type { ListicleContent } from "./ListiclePage";

const CDN = "https://cdn.shopify.com/s/files/1/1012/7609/0710/files";

const SHIPPING_FAQ: FaqItem = {
  q: "Wie schnell kommt meine Bestellung?",
  a: "Versand mit DHL, in der Regel in 2 bis 5 Werktagen bei dir. Ab 29 € versandkostenfrei, die Boxen mit 8 und 12 Dosen immer.",
};
const SAFETY_FAQS: FaqItem[] = [
  {
    q: "Kann ich es bei Asthma oder Allergien nutzen?",
    a: "Nein. Bei Allergien gegen enthaltene Bestandteile, bei Asthma oder Überempfindlichkeit FOQUZ nicht verwenden. Nicht für Kinder unter 6 Jahren.",
  },
  {
    q: "Ist FOQUZ ein Arzneimittel?",
    a: "Nein. FOQUZ ist kein Arzneimittel und kein Medizinprodukt und dient nicht zur Behandlung von Erkältung oder Allergie. Es ist ein Lifestyle-Produkt zum Riechen, ohne Nikotin und ohne Koffein.",
  },
];
const WHAT_INSIDE: FaqItem = {
  q: "Was ist drin?",
  a: "Zitronengras, Gewürznelke, Weißdorn, Süßholz, Knöterichwurzel, Osmanthusblüte, Jasminblüte und Menthol, dazu Blaubeer- bzw. Wassermelonenaroma. Kein Nikotin, kein Koffein.",
};

/* ================= Seite C: 15-Uhr-Tief ================= */

export const LISTICLE_15UHR: ListicleContent = {
  page: "listicle_15uhr",
  metaTitle: "Das 15-Uhr-Tief: 5 Wege durch den Nachmittag",
  kicker: "Nachmittagstief",
  title: "Das 15-Uhr-Tief: 5 Wege durch den Nachmittag – und warum der vierte Kaffee nicht dazugehört",
  lead: "Fast jeder kennt das Loch nach dem Mittag. Die meisten greifen zur Tasse. Wir haben uns angeschaut, was sich im Büro, im Auto und unterwegs besser in den Alltag einbauen lässt.",
  readingTime: "ca. 4 Min.",
  hero: { type: "image", src: `${CDN}/watermelon-lifestyle.png?v=1790243453`, alt: "Mann riecht an der geöffneten Dose Watermelon Flex", caption: "Klein genug für jede Hosentasche: die Riechdose für zwischendurch." },
  blocks: [
    { type: "p", text: "15:07 Uhr. Das Meeting zieht sich, die Mails verschwimmen, und der Gedanke an die nächste Tasse Kaffee ist das Einzige, was noch klar ist. Das Nachmittagstief ist völlig normal. Das Problem ist nicht das Tief selbst, sondern wie wir es überbrücken." },
    { type: "p", text: "Denn die üblichen Lösungen haben einen Haken: Sie verschieben das Problem nur auf später. Fünf Wege im Alltags-Check, von kostenlos bis überraschend einfach." },
    {
      type: "explain",
      title: "Kurz erklärt",
      points: [
        { term: "Schlafdruck", text: "Je länger der Tag schon läuft, desto stärker meldet sich der Körper. Nach dem Mittagessen merken das viele besonders deutlich." },
        { term: "Koffein am Nachmittag", text: "Koffein wird nur langsam abgebaut. Eine Tasse um 16 Uhr ist abends oft noch spürbar." },
        { term: "Der Geruchssinn", text: "Gerüche nehmen wir ohne Umweg wahr. Ein frischer Duft ist deshalb ein schneller, spürbarer Moment für sich." },
      ],
    },
    { type: "item", n: 1, title: "Der vierte Kaffee verschiebt das Problem nach hinten", body: ["Kaffee ist nicht das Problem. Der vierte am Nachmittag schon eher: Er überdeckt die Müdigkeit, statt sie zu lösen, und wer abends schlechter einschläft, startet am nächsten Tag noch müder. Ein Kreislauf, den viele aus dem Büroalltag kennen."] },
    { type: "item", n: 2, title: "Zwei Minuten Licht und Bewegung", body: ["Fenster auf, einmal um den Block oder die Treppe statt des Aufzugs. Kostet nichts und tut gut. Der Haken: Im Meeting, im Auto oder im Zug geht das nicht immer."] },
    { type: "item", n: 3, title: "Der süße Snack zwischendurch", body: ["Schokoriegel, Gummibärchen, das Stück Kuchen aus der Teeküche. Kurz gut, danach fühlt man sich oft schwerer als vorher. Und auf Dauer summiert es sich."] },
    { type: "item", n: 4, title: "Ein großes Glas Wasser", body: ["Unterschätzt und simpel: Wer genug trinkt, fühlt sich am Nachmittag meist besser. Ein guter Standard, aber kein Moment, der sich besonders anfühlt."] },
    {
      type: "item",
      n: 5,
      title: "Die Duftpause: der schnellste Weg zu einem frischen Moment",
      body: [
        "Immer mehr Leute setzen auf etwas, das fast nichts kostet und überall geht: eine kurze Duftpause. Dose auf, einmal riechen, zu. Zwei Sekunden, unauffällig am Schreibtisch, im Auto oder im Zug.",
        "Kein Getränk, kein Snack, nichts zum Schlucken. Du riechst nur dran. Genau deshalb passt die Duftpause auch dann noch in den Tag, wenn der Kaffee schon zu spät wäre.",
      ],
    },
    { type: "quote", text: "Zwei Sekunden, einmal tief durch die Nase. Mehr braucht es nicht für einen frischen Moment." },
    {
      type: "checklist",
      title: "Was eine gute Duftpause erfüllen sollte",
      points: [
        { title: "In Sekunden gemacht", text: "Kein Aufwand, keine Pause nötig." },
        { title: "Passt in jede Hosentasche", text: "Immer dabei, ohne dass es aufträgt." },
        { title: "Nichts zum Schlucken", text: "Kein Zucker, keine Kalorien, kein Koffein." },
        { title: "Unauffällig und überall", text: "Büro, Auto, Zug, Hörsaal, Baustelle." },
      ],
    },
    {
      type: "methods",
      title: "Die Methoden im direkten Vergleich",
      criteria: ["In Sekunden", "Am Platz möglich", "Ohne Zucker & Koffein", "Auch spät am Tag"],
      rows: [
        { label: "Kaffee", values: ["n", "y", "n", "n"] },
        { label: "Süßer Snack", values: ["y", "y", "n", "~"] },
        { label: "Licht & Bewegung", values: ["n", "n", "y", "y"] },
        { label: "Wasser", values: ["y", "y", "y", "y"] },
        { label: "Riechdose", values: ["y", "y", "y", "y"], highlight: true },
      ],
      note: "Wasser gehört immer dazu. Die Riechdose ist die einzige Variante, die sich nach einem eigenen kleinen Moment anfühlt und trotzdem überall geht.",
    },
    { type: "h2", text: "Welche Riechdose erfüllt alle vier Punkte?" },
    { type: "p", text: "Genau dafür haben wir FOQUZ gemacht: eine kleine Riechdose mit fruchtigen Düften für die Momente zwischendurch. Watermelon Flex ist süß, leicht und sommerlich, Blueberry Flow beerig, rund und fruchtig. Klein, wiederverschließbar, nichts zum Schlucken." },
    { type: "offer" },
  ],
  faqs: [
    { q: "Kann ich die Riechdose im Büro mehrmals am Tag nutzen?", a: "Ja, dafür ist sie gemacht. Wenn die Nase gereizt ist, einfach eine Pause einlegen." },
    { q: "Welche Sorte passt zu mir?", a: "Watermelon Flex ist süß und sommerlich, Blueberry Flow beerig und rund. Im Leser-Angebot bekommst du beide Sorten je zur Hälfte und kannst sie vergleichen." },
    { q: "Wie lange hält eine Dose?", a: "Nach dem Öffnen bis zu 3 Monate. Wenn du sie regelmäßig nutzt, tauschst du sie am besten nach etwa 4 Wochen. Nach jeder Nutzung fest verschließen." },
    WHAT_INSIDE,
    SHIPPING_FAQ,
    ...SAFETY_FAQS,
  ],
  conclusion: (box) => ({
    title: "Fazit",
    text: "Das 15-Uhr-Tief lässt sich nicht wegdiskutieren. Aber statt der vierten Tasse gibt es eine Lösung, die in die Hosentasche passt, in zwei Sekunden gemacht ist und auch am späten Nachmittag noch passt.",
    tip: `Unser Tipp: die ${box} mit beiden Sorten und kostenlosem Versand.`,
  }),
};

/* ================= Seite D: Thailand ================= */

export const LISTICLE_THAILAND: ListicleContent = {
  page: "listicle_thailand",
  metaTitle: "7 Dinge, die Thailänder im Alltag anders machen",
  kicker: "Alltag in Thailand",
  title: "7 Dinge, die Thailänder im Alltag anders machen (Nr. 4 hat fast jeder in der Hosentasche)",
  lead: "Wer zum ersten Mal in Thailand ist, merkt schnell: Vieles läuft dort ein bisschen anders. Sieben Gewohnheiten, die auffallen, und eine, die du mit nach Hause nehmen kannst.",
  readingTime: "ca. 4 Min.",
  hero: {
    type: "image",
    alt: "Illustration: Alltag in Thailand mit Symbolen für Begrüßung, Schuhe, Essen, Kräuter, Uhrzeit und Gelassenheit",
    placeholder: { name: "thailand-hero", width: 1080, height: 720, motif: "Belebte Straßenszene in Thailand (z. B. Markt oder Garküchen in Bangkok), Tageslicht, lizenziertes Foto" },
    graphic: { icons: [Palmtree, Hand, Footprints, Utensils, Leaf, Clock, Smile], tone: "thai", heading: "Alltag in Thailand" },
  },
  blocks: [
    { type: "item", n: 1, title: "Wai statt Händedruck", body: ["Zur Begrüßung legt man die Handflächen vor der Brust zusammen und neigt leicht den Kopf. Das heißt Wai. Je höher die Hände und je tiefer die Verbeugung, desto mehr Respekt zeigt man. Ein Händedruck ist unter Thailändern eher die Ausnahme."] },
    { type: "item", n: 2, title: "Die Schuhe bleiben draußen", body: ["Vor der Wohnung, vor dem Tempel und auch vor manchen Geschäften zieht man die Schuhe aus. Wer drinnen Schuhe trägt, fällt auf."] },
    { type: "item", n: 3, title: "Löffel statt Messer", body: ["Gegessen wird meist mit Löffel und Gabel. Der Löffel in der rechten Hand führt das Essen zum Mund, die Gabel schiebt nach. Ein Messer braucht man selten, weil das Essen schon mundgerecht auf den Tisch kommt. Stäbchen gibt es vor allem zu Nudelsuppen."] },
    {
      type: "item",
      n: 4,
      title: "Die kleine Riechdose: Ya Dom",
      body: [
        "Ya Dom heißen kleine Döschen oder Stifte mit Kräutern, Menthol und ätherischen Ölen. Man öffnet sie kurz, riecht daran und steckt sie wieder ein.",
        "In Thailand bekommst du sie im Supermarkt, an der Kasse im Minimarkt und auf dem Markt. Und man sieht sie in vielen Hosentaschen und Handtaschen.",
      ],
    },
    {
      type: "image",
      src: "https://cdn.shopify.com/s/files/1/1012/7609/0710/files/blueberry-lifestyle.png?v=1",
      alt: "Mann hält die geöffnete Dose Blueberry Flow unter die Nase",
      caption: "Die Idee der Riechdose, neu gedacht: FOQUZ Blueberry Flow.",
    },
    { type: "h2", text: "Von Thailand nach Deutschland: FOQUZ" },
    { type: "p", text: "FOQUZ ist eine deutsche Marke, die die Idee der Riechdose aufgreift, mit Kräutern, Menthol und Fruchtsorten wie Blueberry Flow und Watermelon Flex. Ohne Nikotin, ohne Koffein. Dose auf, kurz riechen, wieder zu." },
    { type: "offer" },
    { type: "item", n: 5, title: "Der Kopf ist tabu, die Füße auch", body: ["Der Kopf gilt als der respektierteste Teil des Körpers, die Füße als der niedrigste. Deshalb fasst man anderen nicht an den Kopf, und man zeigt nicht mit den Füßen auf Menschen oder Buddha-Figuren."] },
    { type: "item", n: 6, title: "Um 8 und um 18 Uhr bleiben viele stehen", body: ["Jeden Tag um 8 und um 18 Uhr läuft in Bahnhöfen, Parks und im Radio die Nationalhymne. Viele bleiben dann kurz stehen, bis sie vorbei ist."] },
    { type: "item", n: 7, title: "„Mai pen rai“", body: ["Den Satz hört man ständig. Er bedeutet ungefähr „macht nichts“ oder „kein Problem“ und steht für eine gelassene Haltung: Wenn etwas schiefgeht, regt man sich nicht lange auf."] },
  ],
  faqs: [
    { q: "Ist FOQUZ dasselbe wie Ya Dom?", a: "FOQUZ greift die Idee auf, geht aber einen eigenen Weg: eigene Sorten und Duftprofile, Fruchtaromen und Produktinformationen für den deutschen Markt." },
    { q: "Welche Sorte passt zu mir?", a: "Watermelon Flex ist süß und sommerlich, Blueberry Flow beerig und rund. Im Leser-Angebot bekommst du beide Sorten je zur Hälfte." },
    { q: "Ist das legal?", a: "Ja. FOQUZ ist ein frei verkäufliches Lifestyle-Produkt zum Riechen. Es enthält kein Nikotin und keine verbotenen Substanzen." },
    { q: "Wie lange hält eine Dose?", a: "Nach dem Öffnen bis zu 3 Monate. Wenn du sie regelmäßig nutzt, tauschst du sie am besten nach etwa 4 Wochen." },
    WHAT_INSIDE,
    SHIPPING_FAQ,
    ...SAFETY_FAQS,
  ],
  conclusion: (box) => ({
    title: "Fazit",
    text: "Viele Gewohnheiten aus Thailand bleiben dort. Die Riechdose passt aber auch in deinen Alltag: in die Hosentasche, an den Schreibtisch, in die Pause auf der langen Fahrt.",
    tip: `Unser Tipp: die ${box} mit beiden Sorten und kostenlosem Versand.`,
  }),
};
