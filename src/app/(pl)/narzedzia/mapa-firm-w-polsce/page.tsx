import { MarketPage, marketMetadata } from "@/components/MarketPage";

export const metadata = marketMetadata(false);

export default function Page() {
  return <MarketPage en={false} />;
}
