export type BrowserShareResult = "shared" | "copied";

export interface BrowserSharePayload {
  title: string;
  text: string;
  url: string;
}

function legacyCopy(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } finally {
    textarea.remove();
  }
}

export async function shareOrCopyUrl(
  payload: BrowserSharePayload,
): Promise<BrowserShareResult> {
  if (typeof navigator.share === "function") {
    await navigator.share(payload);
    return "shared";
  }
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(payload.url);
    return "copied";
  }
  if (legacyCopy(payload.url)) return "copied";
  throw new Error("This browser cannot share or copy links.");
}
