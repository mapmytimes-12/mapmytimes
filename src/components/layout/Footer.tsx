import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-ink dark:bg-black text-white/60 pt-12 pb-6 px-6 transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-5 gap-12">
        {/* Brand */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex flex-col">
            <h2 className="text-white font-playfair font-black text-3xl">
              MapMyTimes
            </h2>
            <p className="text-[10px] tracking-[0.2em] uppercase text-white/40 mt-1">
              Journalism of Integrity
            </p>
          </div>
          <p className="text-sm leading-relaxed max-w-sm">
            MapMyTimes is your window to global events through the lens of local relevance. 
            We provide deep insights into politics, economy, and culture.
          </p>
          <p className="font-deva text-lg text-white/80">
            सत्यमेव जयते: निष्पक्ष और निर्भीक पत्रकारिता।
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-4">
          <h3 className="text-white text-[13px] font-bold tracking-widest uppercase">Sections</h3>
          <ul className="text-[13px] space-y-2.5">
            <li><Link href="/category/india" className="hover:text-white transition-colors">India</Link></li>
            <li><Link href="/category/politics" className="hover:text-white transition-colors">Politics</Link></li>
            <li><Link href="/category/business" className="hover:text-white transition-colors">Business</Link></li>
            <li><Link href="/category/tech" className="hover:text-white transition-colors">Tech</Link></li>
          </ul>
        </div>

        {/* Shows */}
        <div className="space-y-4">
          <h3 className="text-white text-[13px] font-bold tracking-widest uppercase">Shows</h3>
          <ul className="text-[13px] space-y-2.5">
            <li><Link href="/category/mapmymorning" className="hover:text-white transition-colors">MapMyMorning</Link></li>
            <li><Link href="/category/fact-check" className="hover:text-white transition-colors">Fact Check</Link></li>
            <li><Link href="/category/elections-2026" className="hover:text-white transition-colors">Elections 2026</Link></li>
            <li><Link href="/live" className="hover:text-white transition-colors">Live News</Link></li>
          </ul>
        </div>

        {/* Legal & Company */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-white text-[13px] font-bold tracking-widest uppercase">Company</h3>
            <ul className="text-[13px] space-y-2.5">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/advertise" className="hover:text-white transition-colors">Advertise</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h3 className="text-white text-[13px] font-bold tracking-widest uppercase">Legal</h3>
            <ul className="text-[13px] space-y-2.5">
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms-of-use" className="hover:text-white transition-colors">Terms of Use</Link></li>
              <li><Link href="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link></li>
              <li><Link href="/advertise" className="hover:text-white transition-colors">Advertise</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-[1280px] mx-auto border-t border-white/10 mt-10 pt-5 flex flex-col md:flex-row justify-between items-center gap-4 text-[12px] text-white/30">
        <p>
          © 2026 MapMyTimes · MAPMYTOUR LLP · LLPIN ACN-3248
        </p>
        <div className="flex gap-3">
          <span className="bg-white/5 border border-white/10 rounded px-2 py-1 text-[10.5px] uppercase">RNI: MPENG/2026/012</span>
          <span className="bg-white/5 border border-white/10 rounded px-2 py-1 text-[10.5px] uppercase">PTI Certified</span>
        </div>
      </div>
    </footer>
  );
}
