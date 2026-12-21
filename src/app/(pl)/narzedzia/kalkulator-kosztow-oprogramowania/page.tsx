import { OwnershipPage, ownershipMetadata } from "@/components/OwnershipPage";

export const metadata = ownershipMetadata(false);

export default function Page() {
  return <OwnershipPage en={false} />;
}
