import { MobileWebsitePage, mobileMetadata } from "@/components/MobileWebsitePage";

export const metadata = mobileMetadata(false);

export default function Page() {
  return <MobileWebsitePage en={false} />;
}
