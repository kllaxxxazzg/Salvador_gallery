import Link from "next/link";
import Image from "next/image";
import { HeroBrandHead } from "@/components/layout/HeroBrandHead";

const faqItems = [
  { q: "Как быстро я получу свою работу после заказа?", a: "Доставка занимает от 3 до 14 рабочих дней в зависимости от вашего местоположения. Цифровые работы доступны сразу после оплаты." },
  { q: "Могу ли я вернуть картину, если она не понравится?", a: "Да, мы принимаем возврат в течение 14 дней с момента получения. Работа должна быть в оригинальной упаковке." },
  { q: "Как связаться с художником?", a: "На странице каждой работы есть кнопка «Написать художнику». Также вы можете посетить профиль автора." },
  { q: "Как происходит продажа картины?", a: "Зарегистрируйтесь как художник, загрузите работу с описанием и ценой. После одобрения она появится в галерее." },
  { q: "Как застрахован процент доставки и упаковки картины?", a: "Все работы страхуются при отправке. Стоимость страховки включена в цену доставки." },
];

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      <HeroBrandHead scriptLetter="С" serifRest="альвадор" titleClassName="bottom-[35%] left-[20%]" serifStyle={{ letterSpacing: "-0.01em" }} />

      <section className="max-w-8xl mx-auto px-0 py-0 grid md:grid-cols-2 gap-14 items-center">
        <div className="text-center">
          <h2 className="mb-6 leading-none flex items-center justify-center">
            <span style={{ fontFamily: "'ScriptThinPen', cursive", color: "#3D1A0A", fontSize: "clamp(60px, 8vw, 110px)", lineHeight: 0.85 }}>С</span>
            <span style={{ fontFamily: "'Farabee', Georgia, serif", color: "#3D1A0A", fontWeight: 400, fontSize: "clamp(36px, 4.5vw, 65px)", paddingBottom: "0.05em" }}>альвадор</span>
          </h2>

          <div className="max-w-[500px] mx-auto"
          style={{ fontFamily: "'Farabee', Georgia, serif"}}>
          <p className="text-[#3D1A0A]/70 leading-relaxed mb-4 text-base">
            Онлайн-галерея, создающая возможности для художников со всего мира. Думайте вперёд. Уникальное создание. Вдохновляйтесь искусством. Коллекционируйте.
          </p>
          <p className="text-[#3D1A0A]/70 leading-relaxed mb-4 text-base">
            Мы основаны в 2024 году, чтобы дать каждому художнику доступные инструменты для продвижения своих работ через средства красоты и молодых авторов.
          </p>
          <p className="text-[#3D1A0A]/70 leading-relaxed text-base">
            Наша платформа — место встречи талантливых авторов и ценителей прекрасного со всего мира.
          </p>
        </div>
        </div>


        <div className="flex justify-center">
  <div className="relative overflow-hidden w-[300px] md:w-[800px] aspect-[4/4]">
    <Image
      src="/block2.svg"
      alt="Artwork"
      fill
      className="object-cover"
    />
  </div>
</div>
      </section>

      
      <section className="bg-[#927C30] ">
        <div className="max-w-8xl mx-auto grid md:grid-cols-2 gap-12 items-start">
          <div className="flex justify-center">
            <div className="relative overflow-hidden w-[300px] md:w-[800px] aspect-[4/4]">
              <Image
                src="/block3.svg"
                alt="Свежие работы"
                fill
                className="object-contain"
              />
            </div>
          </div>

          <div className="flex flex-col items-center justify-center text-center h-full max-w-[700px]">
            <h2 className="text-[#E9C892] leading-[1.1]" style={{ fontFamily: "'Farabee', Georgia, serif"}}>
              <span className="block uppercase font-semibold text-5xl md:text-6xl tracking-wide">Самые</span>
              <span className="block  font-light text-8xl md:text-9xl"
              style={{ fontFamily: "'ScriptThinPen'", zIndex: 9, marginTop: '-50px', marginRight:'50px'}}>Свежие</span>
              <span className="block font-bold text-5xl md:text-6xl tracking-wide uppercase"
              style={{ fontFamily: "'Farabee', Georgia, serif"}}
              >работы!</span>
            </h2>
            <p className="text-[#E9C892]/80 text-1xl mt-6 leading-tight max-w-[500px]"
            style={{ fontFamily: "'Farabee', Georgia, serif"}}>
            Коллекция растет постоянно. У нас нет сезонности и привязки к физическому пространству - новые работы появляются по мере того, как мы находим интересных авторов и вдохновляющие произведения. 
            Листайте, смотрите, возвращайтесь: возможно, именно сегодня здесь появилась ваша будущая любимая работа.
            </p>
            <div className="mt-6">
            <Link href="/gallery"
              className="mt-8 self-start px-7 py-3 border border-[#E9C892]/50 text-[#E9C892] text-sm tracking-widest hover:bg-[#E9C892] hover:text-[#3A3008] transition-all"
              style={{ fontFamily: "'Farabee', Georgia, serif"}}>
              Смотреть все
            </Link>
            </div>
          </div>
        </div>
      </section>

      
      <section className="max-w-4xl mx-auto px-8 py-20">
        <h2 className="text-3xl text-[#3D1A0A] mb-10" style={{ fontFamily: "'Farabee', Georgia, serif"}}>
          Частые вопросы
        </h2>
        <div className="space-y-2"
        style={{ fontFamily: "'Farabee', Georgia, serif"}}>
          {faqItems.map((item, i) => (
            <details key={i} className="group border border-[#3D1A0A]/20 overflow-hidden">
              <summary className="flex items-center justify-between px-6 py-4 cursor-pointer text-[#3D1A0A] hover:bg-[#3D1A0A]/5 transition-colors list-none text-sm">
                <span>{item.q}</span>
                <svg
                  className="shrink-0 ml-4 text-[#7D4C2C] group-open:rotate-180 transition-transform"
                  width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
                >
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </summary>
              <div className="px-6 py-4 text-[#3D1A0A]/60 text-sm leading-relaxed bg-[#3D1A0A]/5">
                {item.a}
              </div>
            </details>
          ))}
        </div>
      </section>

    </div>
  );
}
