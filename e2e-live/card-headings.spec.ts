import { expect, test } from "@playwright/test";
import { sectionKey } from "../src/components/director/card-frame";
import { FIELD_CARDS } from "../src/illustrations/field-cards";

for (const card of FIELD_CARDS) {
  test(`${card.label} card headings match field-cards.ts`, async ({ page }) => {
    const response = await page.goto(card.url);
    expect(response?.ok(), `could not load ${card.url}`).toBe(true);

    // The same blocks and names the bridge in card-frame.ts reports.
    const live = await page.locator("header.hero, section, footer.meta").evaluateAll((nodes) =>
      nodes.map((node) => {
        const heading = node.querySelector("h1, h2");
        return (heading ? heading.textContent : node.getAttribute("aria-label")) ?? "";
      }),
    );

    const onPage = [...new Set(live.map(sectionKey).filter(Boolean))].sort();
    const listed = card.sections.map((section) => sectionKey(section.heading)).sort();

    expect(onPage, `Update the sections of the "${card.id}" card`).toEqual(listed);
  });
}
