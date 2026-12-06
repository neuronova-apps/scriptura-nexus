const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
require('../gestion-documental/markdown-review-core.js');
const core = global.SNPReviewCore;

function editions(overrides = {}) {
  const result = Object.fromEntries(core.EDITIONS.map(code => [code, {
    status: 'exists', found_units: 5, missing_units: 0, flags: [], native_selectors_sample: ['EXO.1.i1']
  }]));
  for (const [code, value] of Object.entries(overrides)) result[code] = { ...result[code], ...value };
  return result;
}
function ref(review_flags = []) {
  return { id: 2, literal: 'Ex 1:1-5', line: 39, books: ['EXO'], review_flags };
}

test('shared_segment con cobertura completa es observación, no incidencia', () => {
  const e = editions({ TLA: { status: 'ambiguous', found_units: 5, missing_units: 0, flags: ['shared_segment'] } });
  const r = core.classifyReference(ref(), e);
  assert.equal(r.requires_review, false);
  assert.equal(r.classification, 'observation');
  assert.equal(r.different, true);
  assert.deepEqual(r.causes, []);
  assert.equal(r.observations[0].code, 'shared_segment');
  assert.deepEqual(r.different_editions, ['TLA']);
});

test('shared_segment y repeated_label con cobertura completa se separan como observación', () => {
  const e = editions({ TLA: { status: 'ambiguous', found_units: 1, missing_units: 0, flags: ['repeated_label', 'shared_segment'] } });
  const r = core.classifyReference(ref(), e);
  assert.equal(r.requires_review, false);
  assert.equal(r.classification, 'observation');
  assert.deepEqual(r.observations.map(x => x.code).sort(), ['repeated_label', 'shared_segment']);
});

test('un segmento compartido con unidades faltantes requiere revisión de coordenadas', () => {
  const e = editions({ TLA: { status: 'ambiguous', found_units: 4, missing_units: 1, flags: ['shared_segment'] } });
  const r = core.classifyReference(ref(), e);
  assert.equal(r.requires_review, true);
  assert.equal(r.coordinate_issue, true);
  assert.equal(r.classification, 'coordinates');
  assert.equal(r.causes.some(x => x.code === 'shared_segment'), true);
});

test('repeated_label sin shared_segment no se descarta como variación inocua', () => {
  const e = editions({ TLA: { status: 'ambiguous', found_units: 1, missing_units: 0, flags: ['repeated_label'] } });
  const r = core.classifyReference(ref(), e);
  assert.equal(r.requires_review, true);
  assert.equal(r.coordinate_issue, true);
});

test('advertencia de extracción se clasifica aparte del cotejo de coordenadas', () => {
  const e = Object.fromEntries(core.EDITIONS.map(code => [code, { status: 'pending', reason: 'extraction_review' }]));
  const r = core.classifyReference(ref(['rango_mixto_capitulo_versiculo']), e);
  assert.equal(r.requires_review, true);
  assert.equal(r.extraction, true);
  assert.equal(r.coordinate_issue, false);
  assert.equal(r.classification, 'extraction');
  assert.equal(r.causes[0].code, 'rango_mixto_capitulo_versiculo');
});

test('pendiente por límite o notación se clasifica como discrepancia de coordenadas', () => {
  const e = editions({ TLA: { status: 'pending', reason: 'verse_range_limit' } });
  const r = core.classifyReference(ref(), e);
  assert.equal(r.classification, 'coordinates');
  assert.equal(r.coordinate_issue, true);
  assert.equal(r.causes[0].code, 'verse_range_limit');
});

test('ausencia o cobertura parcial requiere revisión, pero no se declara error confirmado', () => {
  const e = editions({ RVC: { status: 'partial', found_units: 4, missing_units: 1 } });
  const r = core.classifyReference(ref(), e);
  assert.equal(r.requires_review, true);
  assert.equal(r.classification, 'coordinates');
  assert.equal(r.causes.some(x => x.code === 'partial'), true);
});

test('una diferencia de estado se conserva como comparación y no como causa', () => {
  const e = editions({ TLA: { status: 'ambiguous', found_units: 5, missing_units: 0, flags: ['shared_segment'] } });
  const r = core.classifyReference(ref(), e);
  assert.equal(r.different, true);
  assert.equal(r.causes.some(x => x.code === 'different_status'), false);
  assert.deepEqual(r.comparison.affected_editions, ['TLA']);
});

test('filtros separan revisión, observaciones y diferencias informativas', () => {
  const observation = { ...ref(), ...core.classifyReference(ref(), editions({ TLA: { status: 'ambiguous', found_units: 5, missing_units: 0, flags: ['shared_segment'] } })) };
  const issue = { ...ref(), id: 3, ...core.classifyReference(ref(), editions({ RVC: { status: 'partial', found_units: 4, missing_units: 1 } })) };
  const report = { entries: [observation, issue], findings: [issue], observations: [observation] };
  assert.equal(core.filter(report, 'review', '').length, 1);
  assert.equal(core.filter(report, 'observations', '').length, 1);
  assert.equal(core.filter(report, 'different', '').length, 2);
  assert.equal(core.filter(report, 'all', '').length, 2);
});

test('una mención con extracción y discrepancia se contabiliza como revisión mixta', () => {
  const e = editions({ TLA: { status: 'partial', found_units: 4, missing_units: 1 } });
  const r = core.classifyReference(ref(['alias_ambiguo']), e);
  assert.equal(r.classification, 'mixed');
  assert.equal(r.extraction, true);
  assert.equal(r.coordinate_issue, true);
});

test('derive genera un informe con observación editorial separada de las incidencias', () => {
  const raw = new TextEncoder().encode('Ex 1:1-5');
  const sha = 'a'.repeat(64), structureSha = 'b'.repeat(64), referenceSha = 'c'.repeat(64), coordinateSha = 'd'.repeat(64);
  const source = { sha256: sha, size_bytes: raw.length, original_name: 'SN_EXODO_recurso_maestro_v1.md', category: 'contexto_libro' };
  const structureMetadata = { artifact_sha256: structureSha, artifact_size_bytes: 100 };
  const referenceMetadata = { artifact_sha256: referenceSha, artifact_size_bytes: 100, counts: { candidate_count: 1, needs_review: 0 } };
  const editionsSnapshot = core.EDITIONS.map(edition => ({ edition, version_id: edition === 'LBLA' ? '89' : 'test', sha256: 'e'.repeat(64), artifact_id: edition, source_sha256: 'f'.repeat(64) }));
  const editionResults = Object.fromEntries(core.EDITIONS.map(edition => [edition, {
    status: edition === 'TLA' ? 'ambiguous' : 'exists', found_units: 5, missing_units: 0,
    flags: edition === 'TLA' ? ['shared_segment'] : [], native_selectors_sample: edition === 'TLA' ? ['EXO.1.i3','EXO.1.i3','EXO.1.i3','EXO.1.i3','EXO.1.i3'] : ['EXO.1.i1']
  }]));
  const per = Object.fromEntries(core.EDITIONS.map(edition => [edition, Object.fromEntries(core.STATES.map(state => [state, 0]))]));
  for (const edition of core.EDITIONS) per[edition][editionResults[edition].status]++;
  const coordinateCounts = { candidate_count: 1, extraction_review_count: 0, different_status_count: 1, per_edition: per, primary_counts: per.LBLA };
  const coordinateMetadata = { artifact_sha256: coordinateSha, artifact_size_bytes: 100, editions: editionsSnapshot, counts: coordinateCounts };
  const base = { id: 1, literal: 'Ex 1:1-5', line: 1, column_start: 1, column_end_exclusive: 9, chunk_id: 1, byte_start: 0, byte_end: raw.length, section_lines: [], books: ['EXO'], review_flags: [], coordinate: { chapter_start: 1, chapter_end: 1, verse_start: '1', verse_end: '5' }, anchor_reference_id: null };
  const doc = { id: 'doc', original_name: source.original_name, document_category: source.category, sha256: sha, size_bytes: raw.length, metadata: { w33_markdown: structureMetadata, w33c_references: referenceMetadata, w33d_coordinates: coordinateMetadata } };
  const a = { schema: 'snp-markdown-index-v1', adapter_version: 'w3.3a.1', source, counts: { lines: 1 }, headings: [], chunks: [{ id: 1, line_start: 1, line_end: 1, byte_start: 0, byte_end: raw.length }] };
  const c = { schema: 'snp-markdown-reference-candidates-v1', adapter_version: 'w3.3c.1', scope: 'reference_candidates_unverified', source, structure_id: 'structure', structure_sha256: structureSha, counts: { candidate_count: 1, needs_review: 0 }, references: [base] };
  const d = { schema: 'snp-markdown-coordinate-check-v1', adapter_version: 'w3.3d.1', scope: 'native_coordinate_check_not_textual_validation', source_sha256: sha, structure_sha256: structureSha, reference_sha256: referenceSha, reference_id: 'reference', editions: editionsSnapshot, counts: coordinateCounts, references: [{ ...base, editions: editionResults }] };
  const report = core.derive(doc, raw, a, c, d, {
    structure: { id: 'structure', sha256: structureSha, metadata: structureMetadata },
    reference: { id: 'reference', sha256: referenceSha, metadata: referenceMetadata },
    coordinate: { id: 'coordinate', sha256: coordinateSha, metadata: coordinateMetadata }
  });
  assert.equal(report.version, 'w3.3e.1.1');
  assert.equal(report.counts.mentions, 1);
  assert.equal(report.counts.findings, 0);
  assert.equal(report.counts.observations, 1);
  assert.equal(report.counts.different_status, 1);
  assert.equal(report.entries[0].classification, 'observation');
  assert.equal(core.filter(report, 'review', '').length, 0);
  assert.equal(core.filter(report, 'observations', '').length, 1);
  assert.equal(core.filter(report, 'all', '').length, 1);
});