import { OwnershipPage, ownershipMetadata } from "@/components/OwnershipPage";

export const metadata = ownershipMetadata(true);

export default function Page() {
  return <OwnershipPage en={true} />;
}
