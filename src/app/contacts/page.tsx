"use client";

import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { HeroBrandHead } from "@/components/layout/HeroBrandHead";

export default function ContactsPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div>
      <HeroBrandHead scriptLetter="К" serifRest="онтакты" titleClassName="bottom-[35%] left-[15%]" />

      <div className="max-w-5xl mx-auto px-8 py-16"
      style={{ fontFamily: "'Farabee', Georgia, serif"}}>
        <div className="grid md:grid-cols-2 gap-16">
          <div>
            <h2 className="text-2xl text-[#3D1A0A] mb-8"
              style={{ fontFamily: "'Farabee', Georgia, serif" }}>
              Свяжитесь с нами
            </h2>
            <div className="space-y-6">
              {[
                { icon: <MapPin size={18}/>, label: "Адрес", value: "Москва, ул. Арбат, 10\nГалерея Сальвадор, 2-й этаж" },
                { icon: <Mail size={18}/>, label: "Email", value: "hello@salvador-gallery.ru" },
                { icon: <Phone size={18}/>, label: "Телефон", value: "+7 (495) 123-45-67" },
              ].map(({ icon, label, value }) => (
                <div key={label} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#3D1A0A]/10 flex items-center justify-center shrink-0 text-[#3D1A0A]">
                    {icon}
                  </div>
                  <div>
                    <p className="text-[#3D1A0A] font-medium mb-1">{label}</p>
                    <p className="text-[#3D1A0A]/60 text-sm whitespace-pre-line">{value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-10 border border-[#3D1A0A]/15 p-6">
              <p className="text-[#3D1A0A] font-medium mb-2">Часы работы</p>
              <p className="text-[#3D1A0A]/60 text-sm">Пн–Пт: 10:00 – 20:00</p>
              <p className="text-[#3D1A0A]/60 text-sm">Сб–Вс: 11:00 – 18:00</p>
            </div>
          </div>

          <div className="flex flex-col min-h-0">
            <h2 className="text-2xl text-[#3D1A0A]  mb-8"
              style={{ fontFamily: "'Farabee', Georgia, serif" }}>
              Мы на карте
            </h2>
            <div className="rounded-lg overflow-hidden border border-[#3D1A0A]/15 bg-[#3D1A0A]/5 h-[280px] sm:h-[340px] md:h-[400px]">
              <iframe
                title="Галерея Сальвадор на карте — Москва, ул. Арбат, 10"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.openstreetmap.org/export/embed.html?bbox=37.5868%2C55.7498%2C37.5992%2C55.7542&amp;layer=mapnik&amp;marker=55.7520%2C37.5930"
              />
            </div>
            <p className="text-[#3D1A0A]/60 text-sm mt-3">
              Москва, ул. Арбат, 10 — Галерея Сальвадор, 2-й этаж
            </p>
            <a
              href="https://www.openstreetmap.org/?mlat=55.7520&mlon=37.5930#map=17/55.7520/37.5930"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#7D4C2C] hover:text-[#3D1A0A] mt-2 inline-block border-b border-[#7D4C2C]/40 pb-0.5 w-fit"
            >
              Открыть карту в полном размере
            </a>
          </div>
        </div>

        <div className="mt-20 pt-16 border-t border-[#3D1A0A]/15 max-w-xl mx-auto">
          <h2 className="text-2xl text-[#3D1A0A] mb-8 text-center"
            style={{ fontFamily: "'Farabee', Georgia, serif" }}>
            Написать нам
          </h2>
          {sent ? (
            <div className="bg-[#7A7830]/15 p-8 text-center">
              <p className="text-2xl text-[#3D1A0A] mb-2" style={{ fontFamily: "'Farabee', Georgia, serif" }}>Спасибо!</p>
              <p className="text-[#3D1A0A]/60">Мы ответим вам в течение 24 часов.</p>
              <button onClick={() => setSent(false)}
                className="mt-6 text-sm text-[#3D1A0A]/60 border-b border-[#3D1A0A]/30 hover:text-[#3D1A0A] transition-colors">
                Отправить ещё
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                { key: "name", label: "Имя", type: "text", placeholder: "Ваше имя" },
                { key: "email", label: "Email", type: "email", placeholder: "your@email.com" },
              ].map(({ key, label, type, placeholder }) => (
                <div key={key}>
                  <label className="block text-[#3D1A0A]/70 text-sm mb-1.5">{label}</label>
                  <input type={type} placeholder={placeholder}
                    value={form[key as keyof typeof form]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    required
                    className="w-full px-4 py-3 bg-transparent border border-[#3D1A0A]/25 text-[#3D1A0A] placeholder:text-[#3D1A0A]/30 focus:outline-none focus:border-[#3D1A0A]/60" />
                </div>
              ))}
              <div>
                <label className="block text-[#3D1A0A]/70 text-sm mb-1.5">Сообщение</label>
                <textarea
                  placeholder="Ваше сообщение..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required rows={5}
                  className="w-full px-4 py-3 bg-transparent border border-[#3D1A0A]/25 text-[#3D1A0A] placeholder:text-[#3D1A0A]/30 focus:outline-none focus:border-[#3D1A0A]/60 resize-none"
                />
              </div>
              <button type="submit"
                className="w-full py-3.5 bg-[#3D1A0A] text-[#E9C892] text-sm tracking-widest hover:bg-[#7D4C2C] transition-colors">
                Отправить
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
