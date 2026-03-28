import type { Metadata } from "next";

import LegalDocPage from "@/components/legal/LegalDocPage";

export const metadata: Metadata = {
  title: "Privacy Policy | MapMyTimes",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalDocPage
      title="Privacy Policy"
      lastUpdated="March 28, 2026"
      sections={[
        {
          id: "information-we-collect",
          title: "Information We Collect",
          content: (
            <>
              <p>
                We collect information you provide to us directly (such as when you create an account, subscribe to newsletters,
                or contact us), as well as information collected automatically when you use the site (such as device and usage data).
              </p>
              <p>
                This may include your name, email address, profile details, preferences, and interactions with articles (such as saved
                items and reading history) where applicable.
              </p>
            </>
          ),
        },
        {
          id: "how-we-use",
          title: "How We Use Your Information",
          content: (
            <>
              <p>
                We use your information to operate MapMyTimes, personalize your experience, maintain security, respond to requests,
                and send communications you opt into.
              </p>
              <p>
                We may also use aggregated analytics to understand audience interests, improve performance, and maintain editorial quality.
              </p>
            </>
          ),
        },
        {
          id: "cookies",
          title: "Cookies Policy",
          content: (
            <>
              <p>
                We use cookies and similar technologies for essential functionality (such as keeping you signed in), performance
                monitoring, and to remember preferences like language or theme.
              </p>
              <p>
                You can control cookies through your browser settings. Some features may not function correctly if cookies are disabled.
              </p>
            </>
          ),
        },
        {
          id: "data-sharing",
          title: "Data Sharing",
          content: (
            <>
              <p>
                We do not sell your personal information. We may share data with trusted service providers who help us run the site
                (such as hosting, analytics, and email delivery), subject to confidentiality obligations.
              </p>
              <p>
                We may disclose information if required by law, to protect our rights, or to prevent fraud and abuse.
              </p>
            </>
          ),
        },
        {
          id: "your-rights",
          title: "Your Rights",
          content: (
            <>
              <p>
                Depending on applicable law, you may have rights to access, correct, delete, or restrict processing of your personal information.
              </p>
              <p>
                You may update certain details in your profile or contact us for assistance with requests.
              </p>
            </>
          ),
        },
        {
          id: "contact",
          title: "Contact (Grievance Officer details)",
          content: (
            <>
              <p>
                For privacy inquiries or grievances, you may contact our Grievance Officer:
              </p>
              <ul>
                <li>Grievance Officer: Compliance Team</li>
                <li>Email: hr@mapmytour.in</li>
                <li>Address: New Delhi, India</li>
              </ul>
              <p>
                We aim to acknowledge and respond to legitimate requests within a reasonable timeframe.
              </p>
            </>
          ),
        },
        {
          id: "changes",
          title: "Changes to This Policy",
          content: (
            <>
              <p>
                We may update this Privacy Policy from time to time. We will update the “Last updated” date above and, where appropriate,
                provide additional notice.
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
            This policy is published by MAPMYTOUR LLP, operator of MapMyTimes. For official correspondence, contact hr@mapmytour.in.
          </p>
        </>
      )}
    />
  );
}

