import Image from "next/image";
import Link from "next/link";
import AboutStats from "@/components/about/AboutStats";
import { HeroBrandHead } from "@/components/layout/HeroBrandHead";

const team = [
  { name: "Мария Белова", role: "Основатель & Куратор", image: "/images/avatar-1.jpg" },
  { name: "Антон Кузнецов", role: "Арт-директор", image: "/images/avatar-2.jpg" },
  { name: "Елена Чёрная", role: "Менеджер художников", image: "/images/avatar-3.jpg" },
];

export default function AboutPage() {
  return (
    <div>
      <HeroBrandHead scriptLetter="О" serifRest=" нас" titleClassName="bottom-[35%] left-[30%]" />

      <div className="max-w-5xl mx-auto px-8 py-16"
      style={{ fontFamily: "'Farabee', Georgia, serif" }}>
        <div className="grid md:grid-cols-2 gap-12 items-start mb-20">
          <div className="bg-[#7D4C2C] rounded-sm aspect-square max-w-[400px] flex items-end p-6">
          </div>

          <div>
            <h2
              className="text-3xl text-[#3D1A0A] mb-6"
              style={{ fontFamily: "'Farabee', Georgia, serif" }}
            >
              Наша миссия
            </h2>
            <p className="text-[#3D1A0A]/70 leading-relaxed mb-4">
              Сальвадор — это онлайн-галерея современного искусства, созданная для того, чтобы
              объединить художников и любителей искусства со всего мира. Мы верим, что
              искусство должно быть доступным для каждого.
            </p>
            <p className="text-[#3D1A0A]/70 leading-relaxed mb-6">
              Наша платформа даёт художникам инструменты для продажи своих работ без
              посредников, а покупателям — возможность найти уникальные оригинальные
              произведения напрямую от авторов.
            </p>
            <Link
              href="/gallery"
              className="inline-block px-8 py-3 bg-[#7A7830] text-[#E9C892] text-sm tracking-widest hover:bg-[#5A5820] transition-colors"
            >
              Смотреть галерею
            </Link>
          </div>
        </div>

        <AboutStats />

        <div>
          <h2
            className="text-3xl text-[#3D1A0A] mb-10 text-center"
            style={{ fontFamily: "'Farabee', Georgia, serif" }}
          >
            Команда
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {team.map((member) => (
              <div key={member.name} className="text-center">
                <div className="w-28 h-28 mx-auto rounded-full overflow-hidden border-2 border-[#3D1A0A]/20 mb-4">
                  <Image
                    src={member.image}
                    alt={member.name}
                    width={112}
                    height={112}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[#3D1A0A] font-medium">{member.name}</p>
                <p className="text-[#3D1A0A]/60 text-sm mt-1">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
