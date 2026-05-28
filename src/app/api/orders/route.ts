import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders, orderItems, cartItems, artworks } from "@/lib/schema";
import { toDateInput } from "@/lib/dateUtils";
import { randomUUID } from "crypto";
import { desc, eq } from "drizzle-orm";

const PROMO_CODE = "salvador";

const statusLabels: Record<string, string> = {
  pending: "Ожидает",
  paid: "Оплачен",
  shipped: "Отправлен",
  completed: "Выполнен",
  cancelled: "Отменён",
};

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role;
  if (role === "admin") {
    return NextResponse.json([]);
  }

  const orderRows = await db
    .select({
      id: orders.id,
      total: orders.total,
      subtotal: orders.subtotal,
      bulk_discount: orders.bulkDiscount,
      promo_discount: orders.promoDiscount,
      delivery_type: orders.deliveryType,
      status: orders.status,
      created_at: orders.createdAt,
    })
    .from(orders)
    .where(eq(orders.userId, session.user.id))
    .orderBy(desc(orders.createdAt));

  const result = [];
  for (const order of orderRows) {
    const items = await db
      .select({
        price: orderItems.price,
        artworkId: artworks.id,
        title: artworks.title,
        image: artworks.image,
      })
      .from(orderItems)
      .leftJoin(artworks, eq(orderItems.artworkId, artworks.id))
      .where(eq(orderItems.orderId, order.id));

    result.push({
      id: order.id,
      total: order.total,
      subtotal: order.subtotal,
      bulkDiscount: order.bulk_discount,
      promoDiscount: order.promo_discount,
      deliveryType: order.delivery_type,
      status: order.status,
      statusLabel: statusLabels[order.status] ?? order.status,
      createdAt: toDateInput(order.created_at),
      items: items.map((i) => ({
        price: i.price,
        artworkId: i.artworkId,
        title: i.title,
        image: i.image,
      })),
    });
  }

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const deliveryType = body.deliveryType as "pickup" | "delivery" | undefined;
  const promoCode = typeof body.promoCode === "string" ? body.promoCode.trim().toLowerCase() : "";

  if (deliveryType !== "pickup" && deliveryType !== "delivery") {
    return NextResponse.json({ error: "Выберите способ получения" }, { status: 400 });
  }

  const addressCity = typeof body.addressCity === "string" ? body.addressCity.trim() : "";
  const addressStreet = typeof body.addressStreet === "string" ? body.addressStreet.trim() : "";
  const addressHouse = typeof body.addressHouse === "string" ? body.addressHouse.trim() : "";
  const addressApartment =
    typeof body.addressApartment === "string" ? body.addressApartment.trim() : "";

  if (deliveryType === "delivery") {
    if (!addressCity || !addressStreet || !addressHouse) {
      return NextResponse.json(
        { error: "Укажите город, улицу и дом для доставки" },
        { status: 400 }
      );
    }
  }

  const items = await db
    .select({
      artworkId: cartItems.artworkId,
      price: artworks.price,
    })
    .from(cartItems)
    .leftJoin(artworks, eq(cartItems.artworkId, artworks.id))
    .where(eq(cartItems.userId, session.user.id));

  if (!items.length) {
    return NextResponse.json({ error: "Корзина пуста" }, { status: 400 });
  }

  const subtotal = items.reduce((sum, item) => sum + (item.price ?? 0), 0);
  const bulkDiscount = items.length > 2 ? Math.round(subtotal * 0.1) : 0;
  const promoDiscount = promoCode === PROMO_CODE ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - bulkDiscount - promoDiscount;

  const orderId = randomUUID();

  await db.transaction(async (tx) => {
    await tx.insert(orders).values({
      id: orderId,
      userId: session.user!.id,
      total,
      subtotal,
      bulkDiscount: bulkDiscount || null,
      promoDiscount: promoDiscount || null,
      promoCode: promoCode || null,
      deliveryType,
      addressCity: deliveryType === "delivery" ? addressCity : null,
      addressStreet: deliveryType === "delivery" ? addressStreet : null,
      addressHouse: deliveryType === "delivery" ? addressHouse : null,
      addressApartment:
        deliveryType === "delivery" ? addressApartment || null : null,
      status: "completed",
    });

    for (const item of items) {
      await tx.insert(orderItems).values({
        id: randomUUID(),
        orderId,
        artworkId: item.artworkId,
        price: item.price ?? 0,
      });
    }

    await tx.delete(cartItems).where(eq(cartItems.userId, session.user!.id));
  });

  return NextResponse.json({ orderId, total });
}
