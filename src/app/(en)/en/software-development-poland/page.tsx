import { SoftwareDevelopment, softwareMetadata } from "@/components/SoftwareDevelopment";

export const metadata = softwareMetadata(true);
export default function SoftwarePage() {
  return <SoftwareDevelopment en={true}/>;
}
