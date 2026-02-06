const DEFAULT_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const DEFAULT_ACCEPT_LANGUAGE = "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7";
const MAX_LOG_BODY = 800;

export function buildUpstreamHeaders(referer: string, accept = "application/json") {
  return {
    Accept: accept,
    "User-Agent": DEFAULT_USER_AGENT,
    Referer: referer,
    "Accept-Language": DEFAULT_ACCEPT_LANGUAGE,
  } satisfies Record<string, string>;
}

export async function readUpstreamErrorBody(response: Response) {
  try {
    const text = await response.text();
    return text.slice(0, MAX_LOG_BODY);
  } catch {
    return "";
  }
}

export function logUpstreamError(message: string, details: Record<string, unknown>) {
  console.error(message, details);
}
