export function toDateInput(createdAt: Date | string | null | undefined): string {
  if (!createdAt) return "";
  if (createdAt instanceof Date) return createdAt.toISOString();
  return createdAt;
}
