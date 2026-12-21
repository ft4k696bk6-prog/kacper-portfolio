import { SoftwareDevelopment, softwareMetadata } from "@/components/SoftwareDevelopment";

export const metadata = softwareMetadata(false);
export default function SoftwarePage() {
  return <SoftwareDevelopment en={false}/>;
}
