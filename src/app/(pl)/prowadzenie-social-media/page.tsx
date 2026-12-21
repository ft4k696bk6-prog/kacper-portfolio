import { SpecialistServicePage, specialistMetadata } from "@/components/SpecialistServicePage";

export const metadata = specialistMetadata("social", false);
export default function SocialMediaPage() {
  return <SpecialistServicePage id="social" en={false}/>;
}
