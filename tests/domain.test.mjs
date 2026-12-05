import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stageLabels, statusLabels } from "../lib/domain.ts";

test("todos os estados canônicos possuem rótulo em português", () => {
  assert.deepEqual(Object.keys(statusLabels).sort(), [
    "AWARDED",
    "CANCELLED",
    "EXTRA_TIME",
    "FINISHED",
    "IN_PLAY",
    "PAUSED",
    "PENALTY_SHOOTOUT",
    "POSTPONED",
    "SCHEDULED",
    "SUSPENDED",
    "TIMED",
    "UNKNOWN",
    "WARMUP",
  ]);
});

test("todas as fases do torneio possuem rótulo", () => {
  assert.equal(Object.keys(stageLabels).length, 7);
  assert.equal(stageLabels.ROUND_OF_32, "Fase de 32");
  assert.equal(stageLabels.FINAL, "Final");
});

test("snapshot editorial permanece explicitamente marcado como desatualizado", async () => {
  const source = await readFile(
    new URL("../lib/official-snapshot.ts", import.meta.url),
    "utf8",
  );
  assert.match(source, /stale: true/);
  assert.match(source, /configured: false/);
  assert.match(source, /sourceUrl:/);
});

test("produção não contém placar sintético para jogo agendado", async () => {
  const source = await readFile(
    new URL("../lib/official-snapshot.ts", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(source, /status: "SCHEDULED"/);
  assert.match(source, /status: "FINISHED"/);
});
