import { useRef, useState } from "react";
import { store, useStore } from "@/lib/store";
import { ABOUT_FONTS, ABOUT_SIZES, editAboutStyles, formatAboutSelection, type AboutFont } from "@/lib/about-formatting";
import { AboutText } from "@/components/AboutText";
import { Button } from "@/components/ui/button";

export function AboutEditor() {
  const site = useStore(s => s.site);
  const input = useRef<HTMLTextAreaElement>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [font, setFont] = useState<AboutFont | "">("");
  const [size, setSize] = useState("");
  const selected = (site.about ?? "").slice(selection.start, selection.end);
  const apply = () => {
    store.set(s => ({ ...s, site: { ...s.site, aboutStyles: formatAboutSelection(s.site.about ?? "", s.site.aboutStyles ?? [], selection.start, selection.end, { ...(font ? { font } : {}), ...(size ? { size: Number(size) } : {}) }) } }));
    input.current?.focus();
    input.current?.setSelectionRange(selection.start, selection.end);
  };
  return <div className="space-y-4">
    <p className="text-sm text-muted-foreground">Select text in the box, choose a font or size, then click Apply formatting. Your changes are saved automatically.</p>
    <div className="flex flex-wrap items-end gap-3">
      <label className="text-sm">Font
        <select className="mt-1 block w-full rounded-md border bg-background px-3 py-2" value={font} onChange={e => setFont(e.target.value as AboutFont | "")}>
          <option value="">Keep current font</option>
          {ABOUT_FONTS.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      </label>
      <label className="text-sm">Text size
        <select className="mt-1 block w-full rounded-md border bg-background px-3 py-2" value={size} onChange={e => setSize(e.target.value)}>
          <option value="">Keep current size</option>
          {ABOUT_SIZES.map(n => <option key={n} value={n}>{n} px</option>)}
        </select>
      </label>
      <Button type="button" disabled={!selected || (!font && !size)} onClick={apply}>Apply formatting</Button>
    </div>
    <p className="text-sm text-muted-foreground" role="status">{selected ? `${selected.length} characters selected` : "Select the text you want to format."}</p>
    <label className="block text-sm">Text shown on the About us page
      <textarea ref={input} rows={12} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-base" value={site.about ?? ""}
        onSelect={e => setSelection({ start: e.currentTarget.selectionStart, end: e.currentTarget.selectionEnd })}
        onChange={e => {
          const text = e.target.value;
          store.set(s => ({ ...s, site: { ...s.site, about: text, aboutStyles: editAboutStyles(s.site.about ?? "", text, s.site.aboutStyles ?? []) } }));
        }} />
    </label>
    <p className="text-sm text-muted-foreground">Press Enter to start a new paragraph. The preview below shows your fonts and sizes.</p>
    <section aria-label="About us preview" className="rounded-md border bg-background p-4">
      <h3 className="mb-3 text-lg font-medium">Preview</h3>
      {site.about ? <AboutText text={site.about} styles={site.aboutStyles} /> : <p className="text-sm text-muted-foreground">Your About us text will appear here.</p>}
    </section>
  </div>;
}