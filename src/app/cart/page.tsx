"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, ShoppingBag, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import { mockArtworks } from "@/lib/mockArtworks";

type CartRow = {
  cartItemId: string;
  artworkId: string;
  title: string | null;
  price: number | null;
  image: string | null;
  available: number | null;
  artistName: string | null;
  medium: string | null;
  category: string | null;
};

type CartItem = {
  cartItemId: string;
  artworkId: string;
  title: string;
  price: number;
  image: string;
  artistName: string;
  technique: string;
};

type DeliveryType = "pickup" | "delivery" | null;
type CheckoutStep = "confirm" | "payment";
type PaymentMethod = "card" | "qr" | null;

const PAYMENT_QR_SRC = "/payment-qr.png";

export default function CartPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { removeFromCart, cartIds, loading } = useCart();
  const [items, setItems] = useState<CartItem[]>([]);
  const [fetching, setFetching] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [orderDone, setOrderDone] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>("confirm");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(null);
  const [addressCity, setAddressCity] = useState("");
  const [addressStreet, setAddressStreet] = useState("");
  const [addressHouse, setAddressHouse] = useState("");
  const [addressApartment, setAddressApartment] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardName, setCardName] = useState("");

  const PROMO_CODE = "salvador";

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/auth/login");
  }, [status, router]);

  useEffect(() => {
    if (!session?.user?.id) return;
    setFetching(true);
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data: CartRow[]) => {
        if (!Array.isArray(data)) return;
        const merged: CartItem[] = data.map((row) => {
          const mock = mockArtworks.find((m) => m.id === row.artworkId);
          return {
            cartItemId: row.cartItemId,
            artworkId: row.artworkId,
            title: row.title ?? mock?.title ?? "Без названия",
            price: row.price ?? mock?.price ?? 0,
            image: row.image ?? mock?.image ?? "/images/art-1.jpg",
            artistName: row.artistName ?? mock?.artistName ?? "",
            technique: row.medium ?? row.category ?? mock?.category ?? "—",
          };
        });
        setItems(merged);
      })
      .catch(() => {})
      .finally(() => setFetching(false));
  }, [session, cartIds]);

  const handleRemove = async (artworkId: string) => {
    await removeFromCart(artworkId);
    setItems((prev) => prev.filter((i) => i.artworkId !== artworkId));
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const openCheckout = () => {
    setCheckoutError("");
    setCheckoutStep("confirm");
    setPaymentMethod(null);
    setCardNumber("");
    setCardExpiry("");
    setCardCvc("");
    setCardName("");
    setDeliveryType(null);
    setAddressCity("");
    setAddressStreet("");
    setAddressHouse("");
    setAddressApartment("");
    setShowCheckout(true);
  };

  const closeCheckout = () => {
    if (ordering) return;
    setShowCheckout(false);
    setCheckoutError("");
    setCheckoutStep("confirm");
    setPaymentMethod(null);
  };

  const handleProceedToPayment = () => {
    if (!deliveryType) {
      setCheckoutError("Выберите способ получения заказа");
      return;
    }
    if (deliveryType === "delivery" && (!addressCity.trim() || !addressStreet.trim() || !addressHouse.trim())) {
      setCheckoutError("Заполните адрес доставки: город, улицу и дом");
      return;
    }
    setCheckoutError("");
    setCheckoutStep("payment");
    setPaymentMethod(null);
  };

  const submitOrder = async () => {
    setOrdering(true);
    setCheckoutError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deliveryType,
          promoCode: promoApplied ? promoInput.trim().toLowerCase() : "",
          addressCity,
          addressStreet,
          addressHouse,
          addressApartment,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setCheckoutError(data.error ?? "Не удалось оформить заказ");
        return;
      }
      setShowCheckout(false);
      setItems([]);
      setOrderDone(true);
    } finally {
      setOrdering(false);
    }
  };

  const handleCardPay = async () => {
    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length < 16) {
      setCheckoutError("Введите номер карты (16 цифр)");
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
      setCheckoutError("Срок действия в формате ММ/ГГ");
      return;
    }
    if (cardCvc.replace(/\D/g, "").length < 3) {
      setCheckoutError("Введите CVC/CVV (3–4 цифры)");
      return;
    }
    if (!cardName.trim()) {
      setCheckoutError("Укажите имя держателя карты");
      return;
    }
    await submitOrder();
  };

  const handleQrPay = async () => {
    await submitOrder();
  };

  const subtotal = items.reduce((s, i) => s + i.price, 0);
  const bulkDiscount = items.length > 2 ? Math.round(subtotal * 0.1) : 0;
  const promoDiscount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - bulkDiscount - promoDiscount;

  const worksLabel = (() => {
    const n = items.length;
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} работа`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} работы`;
    return `${n} работ`;
  })();

  const applyPromo = () => {
    if (promoInput.trim().toLowerCase() === PROMO_CODE) {
      setPromoApplied(true);
      setPromoError("");
    } else {
      setPromoApplied(false);
      setPromoError("Промокод не найден");
    }
  };

  if (status === "loading" || loading || fetching) {
    return (
      <div className="max-w-5xl mx-auto px-8 py-12">
        <div className="flex items-center gap-3 mb-10">
          <ShoppingBag size={24} className="text-[#3D1A0A]/40" strokeWidth={1.5} />
          <h1 className="text-4xl text-[#3D1A0A]" style={{ fontFamily: "'Farabee', Georgia, serif" }}>
            Корзина
          </h1>
        </div>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="animate-pulse flex gap-5 p-4 bg-[#3D1A0A]/5 rounded-xl items-center">
              <div className="w-20 h-24 bg-[#3D1A0A]/10 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-[#3D1A0A]/10 rounded w-2/3" />
                <div className="h-3 bg-[#3D1A0A]/10 rounded w-1/3" />
                <div className="h-4 bg-[#3D1A0A]/10 rounded w-1/4 mt-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (orderDone) {
    return (
      <div className="max-w-4xl mx-auto px-8 py-12 text-center">
        <ShoppingBag size={56} className="mx-auto text-[#7A7830] mb-6" strokeWidth={1} />
        <h1 className="text-3xl text-[#3D1A0A] mb-3" style={{ fontFamily: "'Farabee', Georgia, serif" }}>
          Заказ оформлен!
        </h1>
        <p className="text-[#3D1A0A]/60 mb-8">Мы свяжемся с вами в ближайшее время.</p>
        <Link
          href="/gallery"
          className="px-8 py-3 bg-[#3D1A0A] text-[#E9C892] text-sm tracking-widest hover:bg-[#7D4C2C] transition-colors"
        >
          Продолжить покупки
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-8 py-12">
      <div className="flex items-center gap-3 mb-10">
        <ShoppingBag size={24} className="text-[#3D1A0A]" strokeWidth={1.5} />
        <h1 className="text-4xl text-[#3D1A0A]" style={{ fontFamily: "'Farabee', Georgia, serif" }}>
          Корзина
        </h1>
        {items.length > 0 && (
          <span className="text-[#3D1A0A]/40 text-sm ml-1">{items.length}</span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-24">
          <ShoppingBag size={48} className="mx-auto text-[#3D1A0A]/20 mb-4" strokeWidth={1} />
          <p className="text-xl text-[#3D1A0A]/60 mb-2">Корзина пуста</p>
          <p className="text-[#3D1A0A]/40 text-sm mb-8">Добавьте работы из галереи</p>
          <Link
            href="/gallery"
            className="px-8 py-3 bg-[#3D1A0A] text-[#E9C892] text-sm tracking-widest hover:bg-[#7D4C2C] transition-colors"
          >
            В галерею
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-[1fr_380px] gap-12">
          <div className="space-y-5">
            {items.map((item) => (
              <div
                key={item.cartItemId}
                className="flex gap-6 p-5 rounded-xl items-center border border-[#3D1A0A]/25"
              >
                <Link href={`/gallery/${item.artworkId}`} className="shrink-0">
                  <div
                    className="w-24 h-28 overflow-hidden border border-[#3D1A0A]/25 relative"
                    style={{ borderRadius: "50% 50% 0 0 / 30% 30% 0 0" }}
                  >
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/gallery/${item.artworkId}`}>
                    <p
                      className="text-[#3D1A0A] text-lg font-medium hover:text-[#7D4C2C] transition-colors truncate"
                      style={{ fontFamily: "'Farabee', Georgia, serif" }}
                    >
                      {item.title}
                    </p>
                  </Link>
                  <p className="text-[#3D1A0A]/60 text-base mt-0.5">{item.artistName}</p>
                  <p
                    className="text-[#7A7830] font-semibold mt-2 text-2xl"
                    style={{ fontFamily: "'Farabee', Georgia, serif" }}
                  >
                    {item.price.toLocaleString("ru")} ₽
                  </p>
                </div>
                <button
                  onClick={() => handleRemove(item.artworkId)}
                  className="text-[#3D1A0A]/30 hover:text-[#3D1A0A] transition-colors p-2 shrink-0"
                  title="Удалить"
                >
                  <Trash2 size={22} />
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-xl p-8 h-fit border border-[#3D1A0A]/25">
            <div className="space-y-4 mb-6 text-base">
              <p className="text-[#3D1A0A]/50 text-sm uppercase tracking-wider">{worksLabel}</p>
              {items.map((item) => (
                <div key={item.cartItemId} className="flex justify-between gap-3 text-[#3D1A0A]/80">
                  <span className="truncate text-base">{item.title}</span>
                  <span
                    className="shrink-0 text-lg font-semibold text-[#3D1A0A]"
                    style={{ fontFamily: "'Farabee', Georgia, serif" }}
                  >
                    {item.price.toLocaleString("ru")} ₽
                  </span>
                </div>
              ))}

              <div className="border-t border-[#3D1A0A]/25 pt-4" />

              <div
                className="flex justify-between text-[#3D1A0A] font-semibold text-2xl"
                style={{ fontFamily: "'Farabee', Georgia, serif" }}
              >
                <span>ИТОГО</span>
                <span>{total.toLocaleString("ru")} ₽</span>
              </div>

              {bulkDiscount > 0 && (
                <div className="flex justify-between gap-2 text-[#7A7830] text-base">
                  <span>− 10% от суммы всего заказа</span>
                  <span className="shrink-0 text-lg font-medium">−{bulkDiscount.toLocaleString("ru")} ₽</span>
                </div>
              )}

              <div className="pt-2">
                <label htmlFor="promo" className="sr-only">
                  Промокод
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo"
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoError("");
                      if (promoApplied) setPromoApplied(false);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && applyPromo()}
                    placeholder="Промокод"
                    className="flex-1 min-w-0 px-4 py-3 text-base bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="px-4 py-3 text-sm border border-[#3D1A0A]/25 text-[#3D1A0A]/70 rounded-lg hover:border-[#3D1A0A]/50 transition-colors shrink-0"
                  >
                    OK
                  </button>
                </div>
                {promoError && (
                  <p className="text-red-600/80 text-sm mt-2">{promoError}</p>
                )}
              </div>

              {promoDiscount > 0 && (
                <div className="flex justify-between gap-2 text-[#7A7830] text-base">
                  <span>− 10% от суммы всего заказа</span>
                  <span className="shrink-0 text-lg font-medium">−{promoDiscount.toLocaleString("ru")} ₽</span>
                </div>
              )}
            </div>
            <button
              onClick={openCheckout}
              disabled={ordering}
              className="w-full py-4 bg-[#3D1A0A] text-[#E9C892] text-base tracking-widest hover:bg-[#7D4C2C] transition-colors disabled:opacity-60"
            >
              Оформить заказ
            </button>
          </div>
        </div>
      )}

      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D1A0A]/40">
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#3D1A0A]/25 bg-[#E9C892] p-8 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
          >
            <button
              type="button"
              onClick={closeCheckout}
              className="absolute top-4 right-4 text-[#3D1A0A]/40 hover:text-[#3D1A0A] transition-colors p-1"
              aria-label="Закрыть"
            >
              <X size={22} />
            </button>

            <h2
              id="checkout-title"
              className="text-2xl text-[#3D1A0A] mb-2 pr-8"
              style={{ fontFamily: "'Farabee', Georgia, serif" }}
            >
              {checkoutStep === "confirm" ? "Подтверждение заказа" : "Оплата"}
            </h2>
            <p className="text-[#3D1A0A]/60 text-base mb-6">
              {checkoutStep === "confirm"
                ? "Проверьте состав заказа и выберите способ получения"
                : `К оплате: ${total.toLocaleString("ru")} ₽`}
            </p>

            {checkoutStep === "payment" ? (
              <>
                <div className="mb-6">
                  <p
                    className="text-[#3D1A0A] font-medium mb-3"
                    style={{ fontFamily: "'Farabee', Georgia, serif" }}
                  >
                    Способ оплаты
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod("card");
                        setCheckoutError("");
                      }}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        paymentMethod === "card"
                          ? "border-[#3D1A0A] bg-[#3D1A0A]/5"
                          : "border-[#3D1A0A]/25 hover:border-[#3D1A0A]/40"
                      }`}
                    >
                      <p className="text-[#3D1A0A] font-medium">Банковская карта</p>
                      <p className="text-[#3D1A0A]/60 text-sm mt-1">Visa, Mastercard, Мир</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod("qr");
                        setCheckoutError("");
                      }}
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        paymentMethod === "qr"
                          ? "border-[#3D1A0A] bg-[#3D1A0A]/5"
                          : "border-[#3D1A0A]/25 hover:border-[#3D1A0A]/40"
                      }`}
                    >
                      <p className="text-[#3D1A0A] font-medium">QR-код</p>
                      <p className="text-[#3D1A0A]/60 text-sm mt-1">СБП или приложение банка</p>
                    </button>
                  </div>
                </div>

                {paymentMethod === "card" && (
                  <div className="rounded-xl border border-[#3D1A0A]/25 p-5 mb-6 space-y-4">
                    <div>
                      <label htmlFor="cardNumber" className="block text-sm text-[#3D1A0A]/60 mb-1.5">
                        Номер карты *
                      </label>
                      <input
                        id="cardNumber"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="0000 0000 0000 0000"
                        className="w-full px-4 py-3 text-base bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="cardExpiry" className="block text-sm text-[#3D1A0A]/60 mb-1.5">
                          Срок (ММ/ГГ) *
                        </label>
                        <input
                          id="cardExpiry"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="12/28"
                          className="w-full px-4 py-3 text-base bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
                        />
                      </div>
                      <div>
                        <label htmlFor="cardCvc" className="block text-sm text-[#3D1A0A]/60 mb-1.5">
                          CVC / CVV *
                        </label>
                        <input
                          id="cardCvc"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          placeholder="123"
                          className="w-full px-4 py-3 text-base bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="cardName" className="block text-sm text-[#3D1A0A]/60 mb-1.5">
                        Имя держателя *
                      </label>
                      <input
                        id="cardName"
                        type="text"
                        autoComplete="cc-name"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value.toUpperCase())}
                        placeholder="IVAN IVANOV"
                        className="w-full px-4 py-3 text-base bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === "qr" && (
                  <div className="rounded-xl border border-[#3D1A0A]/25 p-6 mb-6 flex flex-col items-center">
                    <p className="text-[#3D1A0A]/70 text-sm mb-4 text-center">
                      Отсканируйте QR-код в приложении банка и переведите сумму заказа
                    </p>
                    <div className="relative w-52 h-52 border border-[#3D1A0A]/20 rounded-xl overflow-hidden bg-white p-2">
                      <Image
                        src={PAYMENT_QR_SRC}
                        alt="QR для оплаты"
                        fill
                        className="object-contain p-2"
                      />
                    </div>
                    <p
                      className="text-[#3D1A0A] font-semibold text-xl mt-4"
                      style={{ fontFamily: "'Farabee', Georgia, serif" }}
                    >
                      {total.toLocaleString("ru")} ₽
                    </p>
                  </div>
                )}

                {checkoutError && (
                  <p className="text-red-600/90 text-sm mb-4">{checkoutError}</p>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutStep("confirm");
                      setPaymentMethod(null);
                      setCheckoutError("");
                    }}
                    disabled={ordering}
                    className="flex-1 py-4 border border-[#3D1A0A]/25 text-[#3D1A0A] text-base rounded-lg hover:border-[#3D1A0A]/50 transition-colors disabled:opacity-60"
                  >
                    Назад
                  </button>
                  {paymentMethod === "card" && (
                    <button
                      type="button"
                      onClick={handleCardPay}
                      disabled={ordering}
                      className="flex-1 py-4 bg-[#3D1A0A] text-[#E9C892] text-base tracking-widest hover:bg-[#7D4C2C] transition-colors disabled:opacity-60"
                    >
                      {ordering ? "Оплата..." : "Оплатить"}
                    </button>
                  )}
                  {paymentMethod === "qr" && (
                    <button
                      type="button"
                      onClick={handleQrPay}
                      disabled={ordering}
                      className="flex-1 py-4 bg-[#3D1A0A] text-[#E9C892] text-base tracking-widest hover:bg-[#7D4C2C] transition-colors disabled:opacity-60"
                    >
                      {ordering ? "Оформляем..." : "Я оплатил"}
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="rounded-xl border border-[#3D1A0A]/25 p-4"
                >
                  <div className="flex justify-between gap-4 mb-2">
                    <p
                      className="text-[#3D1A0A] text-lg font-medium"
                      style={{ fontFamily: "'Farabee', Georgia, serif" }}
                    >
                      {item.title}
                    </p>
                    <p
                      className="text-[#3D1A0A] text-lg font-semibold shrink-0"
                      style={{ fontFamily: "'Farabee', Georgia, serif" }}
                    >
                      {item.price.toLocaleString("ru")} ₽
                    </p>
                  </div>
                  <p className="text-[#3D1A0A]/70 text-sm">
                    <span className="text-[#3D1A0A]/50">Техника:</span> {item.technique}
                  </p>
                  <p className="text-[#3D1A0A]/70 text-sm mt-1">
                    <span className="text-[#3D1A0A]/50">Автор:</span> {item.artistName || "—"}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#3D1A0A]/25 p-5 mb-6 space-y-3 text-base">
              <div className="flex justify-between text-[#3D1A0A]/80">
                <span>Сумма работ</span>
                <span>{subtotal.toLocaleString("ru")} ₽</span>
              </div>
              {bulkDiscount > 0 && (
                <div className="flex justify-between text-[#7A7830]">
                  <span>− 10% от суммы всего заказа</span>
                  <span>−{bulkDiscount.toLocaleString("ru")} ₽</span>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-[#7A7830]">
                  <span>− 10% по промокоду «{promoInput.trim()}»</span>
                  <span>−{promoDiscount.toLocaleString("ru")} ₽</span>
                </div>
              )}
              <div className="border-t border-[#3D1A0A]/25 pt-3 flex justify-between text-[#3D1A0A] font-semibold text-xl">
                <span style={{ fontFamily: "'Farabee', Georgia, serif" }}>ИТОГО</span>
                <span style={{ fontFamily: "'Farabee', Georgia, serif" }}>
                  {total.toLocaleString("ru")} ₽
                </span>
              </div>
            </div>

            <div className="mb-6">
              <p
                className="text-[#3D1A0A] font-medium mb-3"
                style={{ fontFamily: "'Farabee', Georgia, serif" }}
              >
                Способ получения
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryType("pickup")}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    deliveryType === "pickup"
                      ? "border-[#3D1A0A] bg-[#3D1A0A]/5"
                      : "border-[#3D1A0A]/25 hover:border-[#3D1A0A]/40"
                  }`}
                >
                  <p className="text-[#3D1A0A] font-medium">Самовывоз</p>
                  <p className="text-[#3D1A0A]/60 text-sm mt-1">Забрать работы в галерее</p>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType("delivery")}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    deliveryType === "delivery"
                      ? "border-[#3D1A0A] bg-[#3D1A0A]/5"
                      : "border-[#3D1A0A]/25 hover:border-[#3D1A0A]/40"
                  }`}
                >
                  <p className="text-[#3D1A0A] font-medium">Доставка</p>
                  <p className="text-[#3D1A0A]/60 text-sm mt-1">Доставим по указанному адресу</p>
                </button>
              </div>
            </div>

            {deliveryType === "delivery" && (
              <div className="rounded-xl border border-[#3D1A0A]/25 p-5 mb-6 space-y-4">
                <p
                  className="text-[#3D1A0A] font-medium"
                  style={{ fontFamily: "'Farabee', Georgia, serif" }}
                >
                  Адрес доставки
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="city" className="block text-sm text-[#3D1A0A]/60 mb-1.5">
                      Город *
                    </label>
                    <input
                      id="city"
                      type="text"
                      value={addressCity}
                      onChange={(e) => setAddressCity(e.target.value)}
                      placeholder="Москва"
                      className="w-full px-4 py-3 text-base bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="street" className="block text-sm text-[#3D1A0A]/60 mb-1.5">
                      Улица *
                    </label>
                    <input
                      id="street"
                      type="text"
                      value={addressStreet}
                      onChange={(e) => setAddressStreet(e.target.value)}
                      placeholder="ул. Примерная"
                      className="w-full px-4 py-3 text-base bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
                    />
                  </div>
                  <div>
                    <label htmlFor="house" className="block text-sm text-[#3D1A0A]/60 mb-1.5">
                      Дом *
                    </label>
                    <input
                      id="house"
                      type="text"
                      value={addressHouse}
                      onChange={(e) => setAddressHouse(e.target.value)}
                      placeholder="12"
                      className="w-full px-4 py-3 text-base bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
                    />
                  </div>
                  <div>
                    <label htmlFor="apartment" className="block text-sm text-[#3D1A0A]/60 mb-1.5">
                      Квартира / офис
                    </label>
                    <input
                      id="apartment"
                      type="text"
                      value={addressApartment}
                      onChange={(e) => setAddressApartment(e.target.value)}
                      placeholder="45"
                      className="w-full px-4 py-3 text-base bg-transparent border border-[#3D1A0A]/25 rounded-lg text-[#3D1A0A] placeholder:text-[#3D1A0A]/35 focus:outline-none focus:border-[#3D1A0A]/50"
                    />
                  </div>
                </div>
              </div>
            )}

            {checkoutError && (
              <p className="text-red-600/90 text-sm mb-4">{checkoutError}</p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={closeCheckout}
                disabled={ordering}
                className="flex-1 py-4 border border-[#3D1A0A]/25 text-[#3D1A0A] text-base rounded-lg hover:border-[#3D1A0A]/50 transition-colors disabled:opacity-60"
              >
                Назад
              </button>
              <button
                type="button"
                onClick={handleProceedToPayment}
                disabled={ordering}
                className="flex-1 py-4 bg-[#3D1A0A] text-[#E9C892] text-base tracking-widest hover:bg-[#7D4C2C] transition-colors disabled:opacity-60"
              >
                Оформить
              </button>
            </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
