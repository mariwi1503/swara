/** Menyalin link. false bila browser menolak; link lalu ditampilkan agar bisa disalin manual. */
export async function copyLink(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    window.prompt("Salin tautan ini:", url);
    return false;
  }
}

/** Membuka menu berbagi perangkat; bila tidak tersedia, link disalin. */
export async function shareLink(data: { title: string; text: string; url: string }): Promise<"shared" | "cancelled" | "copied"> {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return "shared";
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
    }
  }
  return (await copyLink(data.url)) ? "copied" : "cancelled";
}
