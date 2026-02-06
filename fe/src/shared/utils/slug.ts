export function textToSlug(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

export function cleanTitle(input: unknown) {
  if (typeof input !== "string") return "";

  let str = input.replace(/<!-{2,}.*?-{2,}>/g, "").trim();

  if (!str.includes(" - ")) {
    return str;
  }
  str = str.replace(/\s*-\s*(BiliBili|YouTube|iQIYI|Tencent|WeTV|Viki).*$/i, "");
  return str.split(" - ").slice(0, 2).join(" - ").trim();
}
