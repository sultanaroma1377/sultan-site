import { useStore } from "@/lib/store";

/** Business name with its optional second line, always half the size of the first. */
export function BrandName() {
  const name = useStore((s) => s.site.name);
  const line2 = useStore((s) => s.site.nameLine2);
  return (
    <>
      {name}
      {line2?.trim() && <span className="block text-[0.5em] leading-snug">{line2}</span>}
    </>
  );
}
