import { MarketPage, marketMetadata } from "@/components/MarketPage";

export const metadata = marketMetadata(true);

export default function Page() {
  return <MarketPage en={true} />;
}
