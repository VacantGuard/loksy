import {
  BUSINESS,
  getSiteUrl,
  SERVICE_COUNTIES,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/lib/site";

export function HomeJsonLd() {
  const url = getSiteUrl();
  const counties = SERVICE_COUNTIES.map((name) => ({
    "@type": "AdministrativeArea",
    name: `${name} County`,
    containedInPlace: {
      "@type": "State",
      name: "Illinois",
    },
  }));

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": `${url}/#business`,
        name: BUSINESS.name,
        legalName: BUSINESS.legalName,
        description: BUSINESS.description,
        url,
        image: `${url}/brand/hero-skyline.jpg`,
        areaServed: counties,
        address: {
          "@type": "PostalAddress",
          addressLocality: BUSINESS.address.addressLocality,
          addressRegion: BUSINESS.address.addressRegion,
          addressCountry: BUSINESS.address.addressCountry,
        },
        priceRange: "$$",
        knowsAbout: [
          "virtual locks",
          "digital lock access",
          "lockbox install",
          "lockbox relocation",
          "property access management",
          "Chicagoland lockbox service",
        ],
      },
      {
        "@type": "Service",
        "@id": `${url}/#virtual-lock`,
        name: "Virtual lock activation",
        serviceType: BUSINESS.serviceType,
        provider: { "@id": `${url}/#business` },
        areaServed: counties,
        description:
          "Loksy installs, relocates, and manages lockboxes across Chicagoland and gives the account owner a terminal for live codes, virtual keys, and service.",
        url: `${url}/#schedule`,
      },
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        name: SITE_NAME,
        url,
        description: SITE_DESCRIPTION,
        publisher: { "@id": `${url}/#business` },
        potentialAction: {
          "@type": "ReserveAction",
          name: "Activate virtual lock",
          target: `${url}/#schedule`,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}/#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "What is a Loksy virtual lock?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "A digital lock tied to your property address. Owners mint a master code, issue virtual keys, and manage access from an owner-only terminal.",
            },
          },
          {
            "@type": "Question",
            name: "Who is Loksy for?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Individuals and businesses — homeowners, landlords, shops, and crews — under the same owner-account model.",
            },
          },
          {
            "@type": "Question",
            name: "Where do you install?",
            acceptedAnswer: {
              "@type": "Answer",
              text: `Chicago and the surrounding suburbs across ${SERVICE_COUNTIES.join(", ")} Counties.`,
            },
          },
          {
            "@type": "Question",
            name: "How do I get a virtual lock?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Use the calendar on the Loksy website to pick a preferred date and address, then create your owner account to activate the lock in your terminal. Loksy confirms exact install timing afterward.",
            },
          },
          {
            "@type": "Question",
            name: "Is Loksy a multi-service marketplace?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Loksy is lock-access only: virtual locks, codes, and owner management on one brand and domain.",
            },
          },
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
