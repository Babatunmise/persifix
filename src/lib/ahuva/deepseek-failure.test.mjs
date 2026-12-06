import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyDeepSeekFailure,
  classifyDeepSeekProviderMessage,
  deepSeekFailureMessage,
  safeProviderDiagnosticField,
} from "./deepseek-failure.mjs";

test("classifies provider authentication, billing and rate-limit failures", () => {
  assert.equal(classifyDeepSeekFailure(401, {}), "authentication");
  assert.equal(classifyDeepSeekFailure(403, {}), "authentication");
  assert.equal(classifyDeepSeekFailure(402, {}), "billing");
  assert.equal(classifyDeepSeekFailure(429, {}), "rate_limit");
});

test("recognises DeepSeek content-review rejection without exposing provider text", () => {
  assert.equal(
    classifyDeepSeekFailure(400, { error: { message: "Content Exists Risk" } }),
    "content_review",
  );
  assert.equal(
    deepSeekFailureMessage("content_review"),
    "Ahuva couldn't process that wording. Try entering only the dish names, without personal or health details.",
  );
});

test("classifies provider outages and unknown rejections safely", () => {
  assert.equal(classifyDeepSeekFailure(503, {}), "provider_unavailable");
  assert.equal(classifyDeepSeekFailure(400, { error: { message: "bad request" } }), "provider_rejected");
  assert.equal(classifyDeepSeekFailure(400, null), "provider_rejected");
});

test("does not echo provider error details into user-facing messages", () => {
  const secret = "private meal text must never appear";
  const message = deepSeekFailureMessage(
    classifyDeepSeekFailure(400, { error: { message: secret } }),
  );
  assert.equal(message.includes(secret), false);
});

test("classifies known provider rejection causes using fixed safe labels", () => {
  assert.equal(classifyDeepSeekProviderMessage("The model is not supported"), "unsupported_model");
  assert.equal(classifyDeepSeekProviderMessage("response_format is not accepted"), "response_format_rejected");
  assert.equal(classifyDeepSeekProviderMessage("Invalid parameter: temperature"), "invalid_parameter");
  assert.equal(classifyDeepSeekProviderMessage("safety_check is invalid"), "safety_parameter_rejected");
  assert.equal(classifyDeepSeekProviderMessage("user_id is invalid"), "user_id_rejected");
  assert.equal(classifyDeepSeekProviderMessage("maximum context length exceeded"), "context_length_exceeded");
  assert.equal(classifyDeepSeekProviderMessage("Something unknown"), "unclassified_provider_rejection");
  assert.equal(classifyDeepSeekProviderMessage(undefined), "unclassified_provider_rejection");
});

test("provider diagnostic fields retain only short safe identifiers", () => {
  assert.equal(safeProviderDiagnosticField("invalid_request_error"), "invalid_request_error");
  assert.equal(safeProviderDiagnosticField("bad-request:format"), "bad-request:format");
  assert.equal(safeProviderDiagnosticField(undefined), "unavailable");
  assert.equal(safeProviderDiagnosticField("private meal text"), "unavailable");
  assert.equal(safeProviderDiagnosticField("x".repeat(65)), "unavailable");
  assert.equal(safeProviderDiagnosticField("secret\nprovider payload"), "unavailable");
});
