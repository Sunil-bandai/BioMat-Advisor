# Data Curation Protocol v0.1

## 1. The rule
No number enters `server/data/materials.json` without a source. Every one of the five properties
has its own `provenance` entry pointing at a source and saying where in it (table or page) and
under what condition (for example: annealed, as-cast).

## 2. Allowed sources (best first)
1. Peer-reviewed papers and review articles (prefer open access).
2. Published standards figures as quoted in a paper or the standard itself.
3. Open databases whose terms of use allow it. Say in the note if a value is computed, not measured.

## 3. Not allowed
- Numbers remembered from memory, or suggested by an AI assistant, forum or social post.
- Supplier marketing pages as the source of a property value.
- Copying whole tables or text from any source. Record individual values with a citation.
- Scraping websites. Read each site's terms of use.

## 4. Recording a value
- Convert units to MPa and GPa and note the conversion.
- If a source gives a range, use the value the source states as representative. If it only gives a
  range, use the midpoint and write the full range in the note.
- If two sources disagree, use the one closest to implant-grade material in the stated condition,
  and write the other value in the note.
- Set `strengthBasis` to the test the strength value came from: yield, flexural, compressive or
  ultimate-tensile. Never guess it.

## 5. Scores and tiers
Corrosion resistance, biocompatibility (1 to 10) and cost tier (1 to 5) follow
`docs/scoring-rubric.md`. The cited statement supports the score. The score itself is a team judgement.

## 6. Four-eyes check
Member C enters data. Member D opens every cited source and confirms every value, then the pull
request says "verified by <name>". Unverified entries are not merged.

## 7. Definition of done for a material
- [ ] `npm run validate-materials` passes
- [ ] All five properties have a provenance entry with condition and location
- [ ] A second member verified each value against the source
- [ ] The source is listed in the report references

## 8. How provenance is shown
Every value on the Browse, Compare and Detail pages shows its source number, and the detail table shows the condition and location noted for it. Team scores carry a "team score" label.
