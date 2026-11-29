import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeoHead from "@/components/SeoHead";

const B2BAnfragen = () => (
  <div className="min-h-screen">
    <SeoHead title={"B2B Anfragen – FOQUZ Partner werden"} description={"Werde FOQUZ-Partner. Kontakt für Großhandel, Distribution und Kooperationen."} path={"/b2b-anfragen"} />
    <Navbar />
    <div className="container mx-auto px-4 pt-44 md:pt-56 pb-16 max-w-3xl">
      <h1 className="text-3xl md:text-4xl font-extrabold mb-8">B2B Anfragen</h1>
      <div className="prose prose-lg max-w-none opacity-80 space-y-6 leading-relaxed [&_p]:leading-[1.45]">
        <p className="font-extrabold">Werden Sie FOQUZ-Partner</p>
        <p>FOQUZ steht für Qualität, Innovation und ein Produkt, das sich vom Gewohnten abhebt.</p>
        <p>Wenn Sie FOQUZ als Händler vertreiben oder eine individuelle B2B-Kooperation mit uns eingehen möchten, freuen wir uns darauf, von Ihnen zu hören.</p>
        <p>Für Händleranfragen, Großbestellungen und Kooperationen erreichen Sie uns unter:</p>
        <p className="font-extrabold"><a href="mailto:office@foquz.de" className="underline underline-offset-4 hover:opacity-75">office@foquz.de</a></p>
      </div>
    </div>
    <Footer />
  </div>
);

export default B2BAnfragen;