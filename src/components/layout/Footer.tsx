import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative mt-16">
      <div className="w-full overflow-hidden leading-none -mb-1">
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-[60px] md:h-[90px]">
          <path d="M0,90 C240,30 480,0 720,20 C960,40 1200,60 1440,10 L1440,90 Z" fill="#7D4C2C"/>
        </svg>
      </div>

      <div className="bg-[#7D4C2C] px-8 pt-4 pb-10 text-[#E9C892]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">

          <div className="flex flex-col gap-1">
            <span className="text-[#E9C892] leading-none flex items-baseline">
              <span style={{ fontFamily: "'ScriptThinPen', cursive", fontSize: "84px" }}>С</span>
              <span style={{ fontFamily: "'Farabee', Georgia, serif", fontWeight: 400, fontSize: "42px" }}>альвадор</span>
            </span>
            <p className="text-[#E9C892]/50 text-xs leading-relaxed max-w-[220px] mt-1"
            style={{ fontFamily: "'Farabee', Georgia, serif"}}>
              Онлайн-галерея с 2024 года дающая каждому художнику доступные инструменты через средства красоты и молодых авторов.
            </p>
          </div>

          <div className="flex gap-20 text-sm tracking-widest"
          style={{ fontFamily: "'Farabee', Georgia, serif"}}>
            <Link href="/gallery" className="hover:text-white transition-colors lowercase">галерея</Link>
            <Link href="/about" className="hover:text-white transition-colors lowercase">о нас</Link>
            <Link href="/contacts" className="hover:text-white transition-colors lowercase">контакты</Link>
            <Link href="/blog" className="hover:text-white transition-colors lowercase">блог</Link>
          </div>

          <div className="flex items-center gap-4">
            <a href="#" aria-label="Facebook" className="hover:opacity-70 transition-opacity">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#E9C892">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
            <a href="#" aria-label="X" className="hover:opacity-70 transition-opacity">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#E9C892">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            <a href="#" aria-label="Telegram" className="hover:opacity-70 transition-opacity">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#E9C892">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
              </svg>
            </a>
            <a href="#" aria-label="YouTube" className="hover:opacity-70 transition-opacity">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#E9C892">
                <path d="M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
