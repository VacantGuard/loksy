import { BUSINESS, getSiteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export function HomeJsonLd() {
  const url = getSiteUrl();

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
        image: `${url}/how/install.jpg`,
        areaServed: {
          "@type": "City",
          name: "Chicago",
          containedInPlace: {
            "@type": "State",
            name: "Illinois",
          },
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: BUSINESS.address.addressLocality,
          addressRegion: BUSINESS.address.addressRegion,
          addressCountry: BUSINESS.address.addressCountry,
        },
        priceRange: "$$",
        knowsAbout: [
          "lockbox installation",
          "key lockbox supply",
          "property access management",
          "Chicago lockbox service",
        ],
      },
      {
        "@type": "Service",
        "@id": `${url}/#lockbox-install`,
        name: "Lockbox supply and install",
        serviceType: BUSINESS.serviceType,
        provider: { "@id": `${url}/#business` },
        areaServed: "Chicago, IL",
        description:
          "Loksy brings and mounts a lockbox wherever you need it in Chicago, then gives the account owner a terminal for status, codes, and service.",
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
          name: "Schedule lockbox install",
          target: `${url}/#schedule`,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}/#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "What does Loksy do in Chicago?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Loksy supplies lockboxes and installs them anywhere the customer wants in Chicago, then provides an owner-only terminal to track status, manage access codes, and request service.",
            },
          },
          {
            "@type": "Question",
            name: "Who is Loksy for?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Individuals and businesses — homeowners, landlords, shops, and crews — under the same owner-account model. It is not limited to Realtor association lockbox networks.",
            },
          },
          {
            "@type": "Question",
            name: "How do I schedule a lockbox install?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Use the calendar on the Loksy website to pick a date and install window, enter the Chicago address, then create your owner account to confirm the job.",
            },
          },
          {
            "@type": "Question",
            name: "Is Loksy a multi-service marketplace?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Loksy is lockbox-only: supply, install, and owner management on one brand and domain.",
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
