export async function fetchIcp<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch("/api/backend/icp/" + path, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.detail ?? "Gagal memuat data ICP.");
  }
  return payload as T;
}

export async function postIcp<T>(path: string, body: unknown): Promise<T> {
  return fetchIcp<T>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

export const formatPercent = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);

export const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit" }).format(
    new Date(value),
  );
