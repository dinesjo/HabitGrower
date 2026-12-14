import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../src/utils/launchScreen.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
});

for (const reducedMotion of [false, true]) {
  test(`first route releases input immediately with pending fonts (reduced motion: ${reducedMotion})`, () => {
    const timers = [];
    const elements = new Map();
    for (const id of ["hg-launch", "hg-launch-style"]) {
      elements.set(id, { dataset: {}, remove: () => elements.delete(id) });
    }
    const document = {
      fonts: { ready: new Promise(() => {}) },
      getElementById: (id) => elements.get(id),
      documentElement: { removeAttribute: (name) => assert.equal(name, "data-hg-launch") },
    };
    const window = {
      matchMedia: () => ({ matches: reducedMotion }),
      setTimeout: (callback, delay) => timers.push({ callback, delay }),
    };
    const exports = {};
    runInNewContext(outputText, { exports, document, window, performance: { now: () => 10 } });

    exports.dismissLaunchScreen();
    assert.equal(elements.get("hg-launch").dataset.state, "leaving");
    exports.dismissLaunchScreen(); // StrictMode can run the effect twice.
    assert.equal(timers.length, 1);
    if (reducedMotion) assert.equal(timers[0].delay, 0);
    timers[0].callback();
    assert.equal(elements.size, 0);
  });
}
