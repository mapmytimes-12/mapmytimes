import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Disclaimer | MapMyTimes",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DisclaimerPage() {
  return (
    <main className="max-w-[1000px] mx-auto px-6 py-12 min-h-screen transition-colors duration-300">
      <div className="space-y-4 mb-10">
        <h1 className="font-playfair text-4xl md:text-5xl font-black text-ink dark:text-white italic">
          Disclaimer
        </h1>
        <p className="text-gray dark:text-gray-lt">
          The information on MapMyTimes is provided for general informational purposes only.
        </p>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-[32px] p-8 md:p-12 shadow-sm">
        <div className="prose dark:prose-invert max-w-none">
          <h2 className="font-playfair">Editorial Independence</h2>
          <p>
            MapMyTimes maintains editorial independence. Opinions expressed in “Opinion” and similar sections belong to the authors and do not
            necessarily reflect the views of MapMyTimes or MAPMYTOUR LLP.
          </p>

          <h2 className="font-playfair">Advertising Disclaimer</h2>
          <p>
            Sponsored content and advertisements are clearly marked where applicable. Advertising does not influence editorial coverage.
          </p>

          <h2 className="font-playfair">External Links</h2>
          <p>
            Our website may contain links to external sites. We are not responsible for the content or practices of third-party websites.
          </p>

          <h2 className="font-playfair">Accuracy and Corrections</h2>
          <p>
            We strive for accuracy. If you believe content is inaccurate, please notify us and we will review and correct where appropriate.
          </p>

          <h2 className="font-playfair">Report an Error</h2>
          <p>
            To report an error, email{" "}
            <a href="mailto:hr@mapmytour.in" className="text-red font-bold">
              hr@mapmytour.in
            </a>
            .
          </p>

          <h2 className="font-playfair">RNI Registration</h2>
          <p>
            RNI registration details are available on request and will be published where required.
          </p>
        </div>
      </div>

      <div className="mt-10 text-center">
        <Link href="/" className="text-[11px] font-black uppercase tracking-widest text-red hover:underline">
          Back to Home
        </Link>
      </div>
    </main>
  );
}

