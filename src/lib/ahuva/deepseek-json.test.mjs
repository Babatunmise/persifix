import test from "node:test";
import assert from "node:assert/strict";
import { extractJsonObject } from "./deepseek-json.mjs";

test("parses a JSON object returned directly", () => {
  assert.deepEqual(extractJsonObject('{"answer":"ready"}'), { answer: "ready" });
});

test("parses fenced JSON output", () => {
  assert.deepEqual(extractJsonObject('```json\n{"answer":"ready"}\n```'), { answer: "ready" });
});

test("recovers a complete object from surrounding text", () => {
  assert.deepEqual(extractJsonObject('Result follows: {"answer":"a } brace"} Thanks.'), { answer: "a } brace" });
});

test("rejects blank, malformed and non-object JSON", () => {
  assert.equal(extractJsonObject("   "), null);
  assert.equal(extractJsonObject('{"answer":'), null);
  assert.equal(extractJsonObject('[1,2,3]'), null);
});
