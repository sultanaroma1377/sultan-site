import { describe, expect, test } from "bun:test";
import { aboutSegments, editAboutStyles, formatAboutSelection } from "./about-formatting";

describe("About us selected-text formatting", () => {
  test("formats only selected text with Yuzarsif and size", () => {
    expect(formatAboutSelection("Our perfumes", [], 4, 12, { font: "yuzarsif", size: 32 })).toEqual([{ start: 4, end: 12, font: "yuzarsif", size: 32 }]);
  });
  test("changing a subrange size keeps its existing font", () => {
    expect(formatAboutSelection("Perfumes", [{ start: 0, end: 8, font: "yuzarsif", size: 24 }], 0, 4, { size: 32 })).toEqual([
      { start: 0, end: 4, font: "yuzarsif", size: 32 }, { start: 4, end: 8, font: "yuzarsif", size: 24 },
    ]);
  });
  test("shifts formatting when text is added before it", () => {
    expect(editAboutStyles("Our perfumes", "Fine Our perfumes", [{ start: 4, end: 12, font: "yuzarsif" }])).toEqual([{ start: 9, end: 17, font: "yuzarsif" }]);
  });
  test("replacement inherits the selected text style", () => {
    expect(editAboutStyles("Our perfumes", "Our scents", [{ start: 4, end: 12, size: 24 }])).toEqual([{ start: 4, end: 10, size: 24 }]);
  });
  test("deleting styled text removes obsolete ranges", () => {
    expect(editAboutStyles("Our perfumes", "Our ", [{ start: 4, end: 12, size: 24 }])).toEqual([]);
  });
  test("legacy text stays plain and unsafe formatting is ignored", () => {
    expect(aboutSegments("<script>alert(1)</script>")).toEqual([{ start: 0, end: 25, text: "<script>alert(1)</script>" }]);
    expect(aboutSegments("Safe", [{ start: 0, end: 4, font: "bad" as never, size: 999 }])).toEqual([{ start: 0, end: 4, text: "Safe" }]);
  });
});