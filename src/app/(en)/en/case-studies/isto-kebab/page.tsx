import { IstoCase, istoMetadata } from "@/components/IstoCase";

export const metadata = istoMetadata(true);

export default function Page() {
  return <IstoCase en={true} />;
}
