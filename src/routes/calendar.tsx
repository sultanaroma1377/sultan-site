import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { UserHeader } from "@/components/UserHeader";
import { UserFooter } from "@/components/UserFooter";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

const TITLE = "One page calendar 2027";

export const Route = createFileRoute("/calendar")({
  component: CalendarPage,
  head: () => ({ meta: [
    { title: `${TITLE} — SULTAN AL MISK` },
    { name: "description", content: "View, download and share the SULTAN AL MISK one page calendar for 2027." },
    { property: "og:title", content: `${TITLE} — SULTAN AL MISK` },
    { property: "og:description", content: "View, download and share the SULTAN AL MISK one page calendar for 2027." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

function saveFile(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function CalendarPage() {
  const image = useStore((s) => s.site.calendarImage);
  const status = useStore((s) => s.catalogStatus);
  // The picture is fetched ahead of the click so Download and Share still work on phones.
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (!image) { setFile(null); return; }
    let live = true;
    fetch(image).then(r => r.ok ? r.blob() : Promise.reject(new Error("unavailable"))).then(blob => {
      if (live) setFile(new File([blob], `one-page-calendar-2027.${blob.type.split("/")[1] === "png" ? "png" : blob.type.split("/")[1] === "webp" ? "webp" : "jpg"}`, { type: blob.type || "image/jpeg" }));
    }).catch(() => { if (live) setFile(null); });
    return () => { live = false; };
  }, [image]);

  const download = () => { if (file) saveFile(file); };
  const share = async () => {
    const link = window.location.href;
    try {
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: TITLE });
      else if (navigator.share) await navigator.share({ title: TITLE, url: link });
      else { await navigator.clipboard.writeText(link); toast.success("Link copied"); }
    } catch (e) {
      if ((e as DOMException).name !== "AbortError") toast.error("Could not share. Try Download instead.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <UserHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 md:px-6">
        <h1 className="text-center font-serif text-3xl md:text-4xl">{TITLE}</h1>
        {image ? (
          <>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={download} disabled={!file}>Download</Button>
              <Button variant="outline" onClick={() => void share()}>Share</Button>
            </div>
            <img src={image} alt={TITLE} className="mx-auto mt-6 h-auto w-full rounded-md border" />
          </>
        ) : (
          <div className="mt-8 text-center text-muted-foreground">
            <p>{status === "loading" ? "Loading…" : "The calendar is not available yet."}</p>
            <Link to="/" className="mt-4 inline-block text-primary hover:underline">Back to home</Link>
          </div>
        )}
      </main>
      <UserFooter />
    </div>
  );
}
