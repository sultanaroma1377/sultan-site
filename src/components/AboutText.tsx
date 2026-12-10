import { ABOUT_FONTS, aboutSegments, type AboutStyle } from "@/lib/about-formatting";

export function AboutText({ text, styles = [] }: { text: string; styles?: AboutStyle[] }) {
  return <p className="whitespace-pre-wrap break-words text-base leading-relaxed">
    {aboutSegments(text, styles).map(s => <span key={s.start} style={{ fontFamily: ABOUT_FONTS.find(f => f.id === s.font)?.family, fontSize: s.size ? `${s.size}px` : undefined }}>{s.text}</span>)}
  </p>;
}