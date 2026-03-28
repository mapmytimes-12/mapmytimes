import type { Metadata } from "next";

import LegalDocPage from "@/components/legal/LegalDocPage";

export const metadata: Metadata = {
  title: "Terms of Use | MapMyTimes",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TermsOfUsePage() {
  return (
    <LegalDocPage
      title="Terms of Use"
      lastUpdated="March 28, 2026"
      sections={[
        {
          id: "acceptance",
          title: "Acceptance of Terms",
          content: (
            <>
              <p>
                By accessing or using MapMyTimes, you agree to these Terms of Use. If you do not agree, do not use the service.
              </p>
            </>
          ),
        },
        {
          id: "use-of-service",
          title: "Use of Service",
          content: (
            <>
              <p>
                You may use the service for lawful purposes only. You agree not to misuse the service or interfere with its operation.
              </p>
            </>
          ),
        },
        {
          id: "content-guidelines",
          title: "Content Guidelines",
          content: (
            <>
              <p>
                Comments and user-submitted content must be respectful and lawful. We may remove content that violates policy or applicable law.
              </p>
            </>
          ),
        },
        {
          id: "intellectual-property",
          title: "Intellectual Property",
          content: (
            <>
              <p>
                All content on MapMyTimes, including articles, graphics, logos, and design, is protected by intellectual property laws.
              </p>
            </>
          ),
        },
        {
          id: "user-accounts",
          title: "User Accounts",
          content: (
            <>
              <p>
                You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.
              </p>
            </>
          ),
        },
        {
          id: "prohibited",
          title: "Prohibited Activities",
          content: (
            <>
              <p>
                You agree not to scrape content, attempt unauthorized access, distribute malware, or engage in any activity that violates law or harms users.
              </p>
            </>
          ),
        },
        {
          id: "disclaimer",
          title: "Disclaimer of Warranties",
          content: (
            <>
              <p>
                The service is provided “as is” without warranties of any kind. We do not guarantee uninterrupted availability or error-free operation.
              </p>
            </>
          ),
        },
        {
          id: "limitation",
          title: "Limitation of Liability",
          content: (
            <>
              <p>
                To the fullest extent permitted by law, MapMyTimes and its affiliates will not be liable for indirect, incidental, or consequential damages.
              </p>
            </>
          ),
        },
        {
          id: "governing-law",
          title: "Governing Law (Laws of India, New Delhi jurisdiction)",
          content: (
            <>
              <p>
                These Terms are governed by the laws of India. Courts in New Delhi shall have exclusive jurisdiction for disputes arising from these Terms.
              </p>
            </>
          ),
        },
        {
          id: "contact",
          title: "Contact Us",
          content: (
            <>
              <p>
                For questions regarding these Terms, contact hr@mapmytour.in.
              </p>
            </>
          ),
        },
      ]}
      footerNote={(
        <>
          <p className="font-black text-ink dark:text-white uppercase tracking-widest text-[11px] mb-3">
            MAPMYTOUR LLP
          </p>
          <p>
            These Terms apply to MapMyTimes operated by MAPMYTOUR LLP. For official correspondence, contact hr@mapmytour.in.
          </p>
        </>
      )}
    />
  );
}

