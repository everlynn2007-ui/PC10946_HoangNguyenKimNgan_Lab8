import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("empty state uses the exact PDF string", () => {
  const source = readFileSync(
    new URL("../app/tai-khoan/page.js", import.meta.url),
    "utf8",
  );
  assert.match(source, /Chưa có nhân vật nào…/);
});
