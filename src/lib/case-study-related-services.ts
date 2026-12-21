import { isServiceKey, servicePath, serviceRoutes } from "../content/service-routes";
import { commercialServiceDetails } from "../content/commercial-services";

export type CaseStudyRelatedService = {
  href: string;
  title: string;
  englishHref: string;
  englishTitle: string;
};

export function getCaseStudyRelatedServices(slug: string): CaseStudyRelatedService[] {
  const proofUrl = `/case-studies/${slug}`;

  return Object.entries(commercialServiceDetails)
    .filter(([, service]) => service.proofUrl === proofUrl)
    .flatMap(([serviceSlug, service]) => {
      const englishService = isServiceKey(serviceSlug)
        ? { href: servicePath(serviceSlug, true), title: serviceRoutes[serviceSlug][1] }
        : { href: "/en/services/customer-service-automation", title: "Customer service automation" };

      return [{
        href: `/oferta/${serviceSlug}`,
        title: service.title,
        englishHref: englishService.href,
        englishTitle: englishService.title,
      }];
    })
    .slice(0, 4);
}
