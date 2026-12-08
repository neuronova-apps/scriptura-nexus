const test = require("node:test");
const assert = require("node:assert/strict");
const overview = require("../gestion-documental/private-master-overview.js");
const library = require("../gestion-documental/visual-library.js");

const expected = {
  MATEO: ["book", "8f2536ba3ade8ea62311c35a2e84a0ffedd2f55ab25af63ad0939e1f1812c651", 317382, 54, "1.2.0"],
  MARCOS: ["book", "70ff3deda638ac0e57ce76280db36aca2036e159724b617c2b6a90f40eadc783", 256747, 54, "1.2.1"],
  JUAN: ["book", "a8ccfc01992999bfc08d251e09077455ba67e758c312020db6914582155c9216", 336849, 56, "1.2.0"],
  EVANGELIOS: ["block", "75f105f7b290ce10e8a2e1020d47c3d7fdaff4f97125f72885eaf91012d56537", 151616, 55, "1.2.1"],
};

test("four Gospel masters are enabled in the private master catalog", () => {
  for (const [id, [kind, sha, bytes, sections, version]] of Object.entries(expected)) {
    assert.equal(overview.IDS.has(id), true, id);
    const pin = overview.GOSPEL_PINS[id];
    assert.equal(pin.kind, kind);
    assert.equal(pin.sha, sha);
    assert.equal(pin.bytes, bytes);
    assert.equal(pin.sections, sections);
    assert.equal(pin.version, version);
    assert.equal(pin.file.startsWith("SN_"), true);
  }
});

test("all eight module definitions expose required Gospel categories", () => {
  const required = {
    overview: ["identificacion", "autoria_datacion"],
    people: ["personajes", "genealogias"],
    chronology: ["periodo", "geografia", "cronologia"],
    literature: ["capitulos"],
    context: ["historico", "arqueologia", "teologia", "pactos"],
    languages: ["linguistica", "manuscritos"],
    sources: ["certeza", "fuentes", "pendientes"],
    coverage: ["relaciones"],
  };
  for (const id of ["MATEO", "MARCOS", "JUAN"]) {
    const pin = overview.GOSPEL_PINS[id];
    for (const [topic, categories] of Object.entries(required)) {
      assert.deepEqual(pin.required[topic], categories, id + "/" + topic);
    }
  }
  const block = overview.GOSPEL_PINS.EVANGELIOS.required;
  assert.deepEqual(block.overview, ["identificacion", "autoria_datacion", "reservas"]);
  assert.deepEqual(block.people, ["continuidad"]);
  assert.deepEqual(block.chronology, ["periodo", "geografia"]);
  assert.deepEqual(block.literature, ["funcion", "continuidad", "motivos"]);
  assert.deepEqual(block.context, ["teologia", "entorno_evidencias"]);
  assert.deepEqual(block.languages, ["lengua_compartida", "tradiciones_textuales"]);
  assert.deepEqual(block.sources, ["certeza", "fuentes", "procedencia"]);
  assert.deepEqual(block.coverage, ["relaciones"]);
});

test("Gospel provenance is validated against exact pins, not only response shape", async () => {
  const pin = overview.GOSPEL_PINS.MATEO;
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
    schema: config.schema, identity: "MATEO", kind: pin.kind,
    source_sha256: pin.sha, source_bytes: pin.bytes, source_version: pin.version,
    current_structure_sha256: pin.currentStructure, previous_structure_sha256: pin.previousStructure,
    adapter_version: "w3.3a.1", observed_version: [pin.version], source_name: pin.file,
    conservation_evidence: "W3.3F.5.2/W3.3F.5.3.1",
    catalog_state: "revisado_rd44_dictamen_A",
    prior_issues: [], documentary_overlay: null, structural_warnings: [],
    sections, sections_total: pin.sections, sections_returned: pin.topics[topic],
    semantic_approval: false, active: false, production_authorized: false,
    production_writes: 0, scope: "private_documentary_read_only",
  };
  const valid = await overview.validate(response, "MATEO", globalThis.crypto, topic);
  assert.equal(valid.source_sha256, pin.sha);
  await assert.rejects(
    () => overview.validate({ ...response, source_sha256: "0".repeat(64) }, "MATEO", globalThis.crypto, topic),
    /gospel_provenance_pin/,
  );
});

test("private visual catalog reads the conserved Gospel export table", () => {
  const source = library.sources.find(s => s.table === "snp_w33f5_owner_exports");
  assert.ok(source);
  assert.equal(source.group, "EVANGELIOS");
  assert.equal(source.state, true);
  assert.equal(source.approved, true);
  assert.deepEqual(source.identities, ["MATEO", "MARCOS", "JUAN", "EVANGELIOS"]);
});
