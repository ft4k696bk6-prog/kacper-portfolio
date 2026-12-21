import { serviceMetadata } from "@/lib/seo";
import { ServiceLandingPage } from "@/components/ServiceLandingPage";

export const metadata = {
  ...serviceMetadata(
  "Tworzenie stron internetowych dla firm – cena i realizacje",
  "Landing page od 1 900 zł netto, strona firmowa od 3 900 zł netto. Zobacz projekty StarCars, Isto Kebab i Motomizer oraz zapytaj o wycenę.",
  "tworzenie-stron-internetowych",
),
  alternates: {canonical:"https://bernecki.dev/tworzenie-stron-internetowych",languages:{"pl-PL":"https://bernecki.dev/tworzenie-stron-internetowych",en:"https://bernecki.dev/en/services/websites"}}
};

export default function WebsitesPage() {
  return <ServiceLandingPage kind="websites" />;
}
