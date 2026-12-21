import { IstoCase, istoMetadata } from "@/components/IstoCase";

export const metadata = istoMetadata(false);

export default function Page() {
  return <IstoCase en={false} />;
}
