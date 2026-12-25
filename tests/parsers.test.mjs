import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const { DEFAULTS, norm, num, fmtH, parseCategoryOption, parseCategoryTable } = require(
  join(root, "extension/sivac.js"),
);

describe("parseCategoryOption", () => {
  it("parses category with hour limit (accented)", () => {
    assert.deepEqual(parseCategoryOption("Cursos de extensão (Até 40h)"), {
      name: "Cursos de extensão",
      limit: 40,
      perItem: null,
      perWhat: null,
    });
  });

  it("parses category with hour limit (unaccented, case-insensitive)", () => {
    assert.deepEqual(parseCategoryOption("Monitoria (ate 20 h)"), {
      name: "Monitoria",
      limit: 20,
      perItem: null,
      perWhat: null,
    });
  });

  it("parses category with per-item rule and accented unit", () => {
    assert.deepEqual(parseCategoryOption("Publicação de artigo (10h por publicação)"), {
      name: "Publicação de artigo",
      limit: null,
      perItem: 10,
      perWhat: "publicação",
    });
  });

  it("parses category with both limit and per-item rule", () => {
    assert.deepEqual(parseCategoryOption("Participação em eventos (5h por evento, até 30h)"), {
      name: "Participação em eventos",
      limit: 30,
      perItem: 5,
      perWhat: "evento",
    });
  });

  it("handles category without parenthetical info", () => {
    assert.deepEqual(parseCategoryOption("Estágio não obrigatório"), {
      name: "Estágio não obrigatório",
      limit: null,
      perItem: null,
      perWhat: null,
    });
  });

  it("preserves earlier parentheses in category name", () => {
    assert.deepEqual(parseCategoryOption("Projeto (ensino/pesquisa) (Até 60h) "), {
      name: "Projeto (ensino/pesquisa)",
      limit: 60,
      perItem: null,
      perWhat: null,
    });
  });
});

describe("norm", () => {
  it("strips diacritics, collapses whitespace, and lowercases", () => {
    assert.equal(norm("  Horas   em Análise  "), "horas em analise");
    assert.equal(norm("Ação de Extensão"), "acao de extensao");
  });

  it("handles empty and nullish values", () => {
    assert.equal(norm(""), "");
    assert.equal(norm(null), "");
    assert.equal(norm(undefined), "");
  });
});

describe("num", () => {
  it("parses integers, decimals, and Brazilian formatted numbers", () => {
    assert.equal(num("40h"), 40);
    assert.equal(num("12,5 h"), 12.5);
    assert.equal(num("1.200,5"), 1200.5);
    assert.equal(num("3.5"), 3.5);
    assert.equal(num("-10"), -10);
  });

  it("returns NaN for non-numeric input", () => {
    assert.ok(Number.isNaN(num("")));
    assert.ok(Number.isNaN(num("sem limite")));
    assert.ok(Number.isNaN(num(null)));
  });
});

describe("fmtH", () => {
  it("formats integer and decimal hours", () => {
    assert.equal(fmtH(0), "0h");
    assert.equal(fmtH(12), "12h");
    assert.equal(fmtH(12.5), "12,5h");
  });

  it("returns em-dash for non-finite values", () => {
    assert.equal(fmtH(NaN), "—");
    assert.equal(fmtH(Infinity), "—");
  });
});

describe("parseCategoryTable", () => {
  it("extracts normalized category names, validated hours, and limits", () => {
    const makeRow = (cells) => ({
      querySelectorAll: () => cells.map((textContent) => ({ textContent })),
    });
    const fakeRoot = {
      querySelectorAll: () => [
        makeRow(["Cursos de Extensão", "15 h", "40 h"]),
        makeRow(["Publicação", "0", "Sem limite"]),
        makeRow(["Ignorar"]),
      ],
    };

    const map = parseCategoryTable(fakeRoot);
    assert.equal(map.size, 2);
    assert.deepEqual(map.get("cursos de extensao"), { validada: 15, limite: 40 });
    assert.equal(map.get("publicacao").validada, 0);
    assert.ok(Number.isNaN(map.get("publicacao").limite));
  });
});

describe("DEFAULTS synchronization", () => {
  it("matches DEFAULTS between extension/sivac.js and extension/popup.js", () => {
    const popupSrc = readFileSync(join(root, "extension/popup.js"), "utf8");
    const match = popupSrc.match(/const\s+DEFAULTS\s*=\s*(\{[\s\S]*?\});/);
    assert.ok(match, "DEFAULTS not found in extension/popup.js");
    const popupDefaults = { ...vm.runInNewContext(`(${match[1]})`) };
    assert.deepEqual(popupDefaults, DEFAULTS);
  });

  it("matches checkbox IDs in extension/popup.html", () => {
    const html = readFileSync(join(root, "extension/popup.html"), "utf8");
    const ids = [...html.matchAll(/<input\s+type="checkbox"\s+id="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.sort(), Object.keys(DEFAULTS).sort());
  });
});
