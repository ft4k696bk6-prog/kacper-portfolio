import { MobileWebsitePage, mobileMetadata } from "@/components/MobileWebsitePage";

export const metadata = mobileMetadata(true);

export default function Page() {
  return <MobileWebsitePage en={true} />;
}
