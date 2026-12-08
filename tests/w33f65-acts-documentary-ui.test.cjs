const test = require("node:test");
const assert = require("node:assert/strict");
const overview = require("../gestion-documental/private-master-overview.js");
const library = require("../gestion-documental/visual-library.js");

test("Acts enabled; EXP held",()=>{assert.equal(overview.IDS.has("HECHOS"),true);assert.equal(overview.IDS.has("HECHOS_EXPANSION_CRISTIANA"),false);assert.equal(overview.ACTS_PINS.HECHOS.sections,57);assert.equal(Object.values(overview.ACTS_PINS.HECHOS.topics).reduce((a,b)=>a+b,0),63)});
test("Acts provenance is validated against exact pins, not only response shape", async () => {
  const pin = overview.ACTS_PINS.HECHOS;
  const topic = "overview";
  const config = overview.topics[topic];
  const categories = pin.categories[topic];
  const sections = [];
  let index = 0;
  for (const [category, count] of Object.entries(categories)) {
    for (let n = 0; n < count; n++) {
      const markdown = "x";
      sections.push({
        id: index + 1, category, markdown, title_raw: "## " + category,
        byte_start: index, byte_end: index + 1,
        line_start: index + 1, line_end: index + 1,
        sha256: await overview.digest(markdown),
      });
      index++;
    }
  }
  const response = {
    schema: config.schema, identity: "HECHOS", kind: pin.kind,
    source_sha256: pin.sha, source_bytes: pin.bytes, source_version: pin.version,
    current_structure_sha256: pin.currentStructure, previous_structure_sha256: pin.previousStructure,
    adapter_version: "w3.3a.1", observed_version: [pin.version], source_name: pin.file,
    conservation_evidence: "W3.3F.6.4",
    catalog_state: "revisado_rd49_1_dictamen_A",
    rd_pending_preserved:28, exp_eligible:false, prior_issues: [], documentary_overlay: null, structural_warnings: [],
    sections, sections_total: pin.sections, sections_returned: pin.topics[topic],
    semantic_approval: false, active: false, production_authorized: false,
    production_writes: 0, scope: "private_documentary_read_only",
  };
  const valid = await overview.validate(response, "HECHOS", globalThis.crypto, topic);
  assert.equal(valid.source_sha256, pin.sha);
  await assert.rejects(
    () => overview.validate({ ...response, source_sha256: "0".repeat(64) }, "HECHOS", globalThis.crypto, topic),
    /acts_provenance_pin/,
  );
});


test("Acts metadata table is restricted to HECHOS",()=>{const source=library.sources.find(s=>s.table==="snp_w33f6_owner_exports");assert.deepEqual(source.identities,["HECHOS"]);assert.equal(source.state,true);assert.equal(source.approved,true)});
