export function splitBlogExcerpt(excerpt: string) {
  const marker = "Спойлер:";
  const idx = excerpt.indexOf(marker);
  if (idx >= 0) {
    return {
      body: excerpt.slice(0, idx).trim(),
      spoiler: excerpt.slice(idx).trim(),
    };
  }
  return { body: excerpt, spoiler: null as string | null };
}
