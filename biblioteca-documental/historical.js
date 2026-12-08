"use strict";
window.SNBDAHistorical=Object.freeze({
  "DHH94I": {
    "size_bytes": 8058898,
    "source_sha256": "3c9564d50363543e0d8a60fec163a0b9726e2b4a8a2d918b024ea233cad307d8",
    "index_bytes": 196424,
    "index_sha256": "b3815d08aba776ff71d17966027ce5debefa6785c7889c83a1f10f650080118e",
    "book_count": 75,
    "item_count": 39175,
    "chapter_count": 1350,
    "distinct_chapter_count": 1350,
    "distinct_verse_labels": 35836,
    "label_occurrences": 35885
  },
  "DHHS94": {
    "size_bytes": 7989797,
    "source_sha256": "304906e19273887aba69d9c186bcc2d6cf47309f4afb23ac1b31c0540cb395ab",
    "index_bytes": 187503,
    "index_sha256": "6636e49b32a98056c7fa1cb8f2fa8200700fd3a891516ab55b95c0420d8e58bf",
    "book_count": 75,
    "item_count": 38469,
    "chapter_count": 1350,
    "distinct_chapter_count": 1350,
    "distinct_verse_labels": 35836,
    "label_occurrences": 35885
  },
  "LBLA": {
    "size_bytes": 7165673,
    "source_sha256": "19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6",
    "index_bytes": 147908,
    "index_sha256": "fcb7543a6888d06583be554ac8a08008100bbc927ee9e8bb7d8cd6763bbfef67",
    "book_count": 66,
    "item_count": 33762,
    "chapter_count": 1189,
    "distinct_chapter_count": 1189,
    "distinct_verse_labels": 31103,
    "label_occurrences": 31115
  },
  "NBLA": {
    "size_bytes": 7185850,
    "source_sha256": "d7da3e2c0afa5f3ee11111d1b27babd28e3ba26fa8c637cf8d4e069b244c050a",
    "index_bytes": 147924,
    "index_sha256": "8310b6ab08d34f3bfeecee1d985d99de73bdfc9a737c149042606c77b6a74231",
    "book_count": 66,
    "item_count": 33767,
    "chapter_count": 1189,
    "distinct_chapter_count": 1189,
    "distinct_verse_labels": 31103,
    "label_occurrences": 31115
  },
  "NTV": {
    "size_bytes": 7521144,
    "source_sha256": "2eb1d1412042cbef47aa8306ed56cc456609bbc878c6b01da55bad5225b59af4",
    "index_bytes": 159611,
    "index_sha256": "a13d50257dadb4280b1ae0fe73baaa9d9ec07e80d0d34a5f7e5d013951c18e93",
    "book_count": 66,
    "item_count": 33535,
    "chapter_count": 1189,
    "distinct_chapter_count": 1189,
    "distinct_verse_labels": 31088,
    "label_occurrences": 31116
  },
  "NVI": {
    "size_bytes": 7167812,
    "source_sha256": "20701cebfb7a9bf507e4cf59ee8c0abd27671f3a67032f0bd70531d4903cd989",
    "index_bytes": 162584,
    "index_sha256": "82a472aeb4ad8054451c3f99679bde5493cb9a4bb2851d37a3b031d22bdc8feb",
    "book_count": 66,
    "item_count": 33722,
    "chapter_count": 1189,
    "distinct_chapter_count": 1189,
    "distinct_verse_labels": 31087,
    "label_occurrences": 31144
  },
  "RVA2015": {
    "size_bytes": 6921334,
    "source_sha256": "996f09ab745912e04c0008bd486f67f6cb9f69d0abffee67864611b8613c0c9e",
    "index_bytes": 159470,
    "index_sha256": "64020cc88c75d2b995784132e95d7ad82d0c61555e61db7e9200644e1c8b037d",
    "book_count": 66,
    "item_count": 33986,
    "chapter_count": 1189,
    "distinct_chapter_count": 1189,
    "distinct_verse_labels": 31098,
    "label_occurrences": 31133
  },
  "RVC": {
    "size_bytes": 6867788,
    "source_sha256": "9f65456ae1fac29228f3233585bd3e72fd1072f62fa4049448c2d980d808623f",
    "index_bytes": 148257,
    "index_sha256": "6eb0ab3a461e61666d115f7d18f82158bfa745f2d0c8fc979795c1d26ad94864",
    "book_count": 66,
    "item_count": 33344,
    "chapter_count": 1189,
    "distinct_chapter_count": 1189,
    "distinct_verse_labels": 31104,
    "label_occurrences": 31110
  },
  "RVR1960": {
    "size_bytes": 6733557,
    "source_sha256": "16fc642cbcc17700466de296a4700b55bcb7078821d9471dfdb47890ff518bd0",
    "index_bytes": 140908,
    "index_sha256": "b1572e3e82ccd1f30bb2ac425d3f10eaf710185e54609443d2cb8296112d3575",
    "book_count": 66,
    "item_count": 33527,
    "chapter_count": 1194,
    "distinct_chapter_count": 1189,
    "distinct_verse_labels": 31104,
    "label_occurrences": 31210
  },
  "TLA": {
    "size_bytes": 6597580,
    "source_sha256": "97134c816f5a21b239763d677159baedf521df0b81a9db92e4828c67d43af2ee",
    "index_bytes": 215056,
    "index_sha256": "00f1a11b59a8e08f796c398a582e898f9717d953fc95b4baec154da6164a4a91",
    "book_count": 66,
    "item_count": 29806,
    "chapter_count": 1194,
    "distinct_chapter_count": 1189,
    "distinct_verse_labels": 31105,
    "label_occurrences": 31511
  }
});
window.SNBDAIdentify=function(hash,size,kind="source"){
  const keys=kind==="index"?["index_sha256","index_bytes"]:["source_sha256","size_bytes"];
  return Object.keys(window.SNBDAHistorical).find(c=>{const r=window.SNBDAHistorical[c];return r[keys[0]]===hash&&r[keys[1]]===size})||null;
};
window.SNBDAHistoricalCheck=function(code,v){
  const r=window.SNBDAHistorical[code];if(!r||r.source_sha256!==v.hash)return false;
  return ["book_count","item_count","chapter_count","distinct_chapter_count","distinct_verse_labels","label_occurrences"].every(k=>r[k]===v.data.stats[k]);
};
