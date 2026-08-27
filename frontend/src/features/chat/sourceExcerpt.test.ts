import { describe, expect, it } from "vitest";
import { findSourceExcerpt } from "./sourceExcerpt";

const PAGE = [
  "YILLIK FAALİYET RAPORU",
  "Hacettepe Üniversitesi Bilgisayar Mühendisliği",
  "Yıllık büyüme oranı 3.47, sektör sıralaması 50 şirket içinde 2.",
  "ACM Hacettepe kulübünde TEKNOFEST Teams Lead olarak görev aldı.",
].join("\n");

describe("findSourceExcerpt", () => {
  it("splits the page around the sentence the claim came from", () => {
    const excerpt = findSourceExcerpt(
      PAGE,
      "Şirketin büyüme oranı 3.47'dir ve sektördeki 50 şirket arasında 2. sıradadır.",
    );

    expect(excerpt).not.toBeNull();
    expect(excerpt!.match).toContain("3.47");
    expect(excerpt!.match).toContain("50");
    // The rest of the page is preserved verbatim around it.
    expect(excerpt!.before).toContain("YILLIK FAALİYET RAPORU");
    expect(excerpt!.after).toContain("TEKNOFEST Teams Lead");
  });

  it("reassembles into exactly the original page text", () => {
    const excerpt = findSourceExcerpt(PAGE, "büyüme oranı 3.47 sektör sıralaması");

    expect(excerpt!.before + excerpt!.match + excerpt!.after).toBe(PAGE);
  });

  it("matches across casing and punctuation differences", () => {
    const excerpt = findSourceExcerpt(PAGE, "acm hacettepe kulubu teknofest teams lead");

    expect(excerpt!.match).toContain("TEKNOFEST Teams Lead");
  });

  it("picks the precise line over a longer one sharing a single word", () => {
    const page = [
      "Bu belge Hacettepe Üniversitesi tarafından pek çok farklı amaçla düzenlenmiş uzun bir paragraftır.",
      "Büyüme oranı 3.47.",
    ].join("\n");

    const excerpt = findSourceExcerpt(page, "büyüme oranı 3.47");

    expect(excerpt!.match).toBe("Büyüme oranı 3.47.");
  });

  it("returns null when nothing on the page is a plausible source", () => {
    expect(findSourceExcerpt(PAGE, "ACM ICPC yarışmasında altın madalya kazandı")).toBeNull();
  });

  it("returns null for an empty page or a claim with no significant tokens", () => {
    expect(findSourceExcerpt("", "büyüme oranı")).toBeNull();
    expect(findSourceExcerpt(PAGE, "ve bu bir")).toBeNull();
  });

  it("handles Turkish dotted/dotless i when folding", () => {
    const excerpt = findSourceExcerpt("SEKTÖR SIRALAMASI İKİNCİ", "sektör sıralaması ikinci");

    expect(excerpt).not.toBeNull();
    expect(excerpt!.match).toBe("SEKTÖR SIRALAMASI İKİNCİ");
  });
});
