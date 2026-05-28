const MONTHS = [
  "янв",
  "фев",
  "мар",
  "апр",
  "май",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

export function formatBlogDate(createdAt: string | null) {
  if (!createdAt) {
    return { date: "", year: "", full: "", month: "", day: "" };
  }
  const d = new Date(createdAt.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) {
    return { date: "", year: "", full: "", month: "", day: "" };
  }
  const monthLong = d.toLocaleDateString("ru-RU", { month: "long" });
  return {
    date: `${d.getDate()} ${MONTHS[d.getMonth()]}`,
    year: String(d.getFullYear()),
    full: d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }),
    month: monthLong.toUpperCase(),
    day: String(d.getDate()),
  };
}
