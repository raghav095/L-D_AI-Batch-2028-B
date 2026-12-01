import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import {
  buildCareerPrompt,
  extractFinalAgentText,
  validateCareerRequest,
} from "../careerService.js";

async function withServer(analyzeCareer, fn) {
  const app = createApp(analyzeCareer);
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("validateCareerRequest allows empty currentSkills array and validates fields", () => {
  assert.equal(validateCareerRequest({}).valid, false);
  assert.equal(
    validateCareerRequest({
      targetRole: "Backend Developer",
      currentSkills: "Node.js",
      experienceLevel: "Fresher",
      location: "India",
    }).valid,
    false
  );
  assert.equal(
    validateCareerRequest({
      targetRole: "Backend Developer",
      currentSkills: ["Node.js", ""],
      experienceLevel: "Fresher",
      location: "India",
    }).valid,
    false
  );
  assert.equal(
    validateCareerRequest({
      targetRole: "AI Engineer",
      currentSkills: [],
      experienceLevel: "Fresher",
      location: "India",
      weeksAvailable: 0,
    }).valid,
    false
  );

  const beginner = validateCareerRequest({
    targetRole: "AI Engineer",
    currentSkills: [],
    experienceLevel: "Fresher",
    location: "India",
  });
  assert.equal(beginner.valid, true);
  assert.equal(beginner.data.weeksAvailable, 4);

  const customWeeks = validateCareerRequest({
    targetRole: "Frontend Developer",
    currentSkills: ["React", "TypeScript"],
    experienceLevel: "Junior",
    location: "Remote",
    weeksAvailable: 6,
  });
  assert.equal(customWeeks.valid, true);
  assert.equal(customWeeks.data.weeksAvailable, 6);
});

test("buildCareerPrompt handles empty skills and custom weeks", () => {
  const prompt = buildCareerPrompt({
    targetRole: "AI Engineer",
    currentSkills: [],
    experienceLevel: "Fresher",
    location: "India",
    weeksAvailable: 6,
  });
  assert.match(prompt, /None yet \(beginner\)/);
  assert.match(prompt, /6 week\(s\)/);
});

test("extractFinalAgentText extracts final text and ignores raw tool calls in output", () => {
  const text = extractFinalAgentText({
    messages: [
      { role: "user", content: "Analyze" },
      { tool_calls: [{ name: "tavily_search", args: { query: "Backend developer India" } }] },
      { role: "tool", content: "{results:[]}" },
      { role: "assistant", content: "Final roadmap with source https://example.com" },
    ],
  });
  assert.equal(text, "Final roadmap with source https://example.com");
});

test("POST /career/analyze handles 400, 200, and 502", async () => {
  let called = false;
  await withServer(
    async () => {
      called = true;
      return "1. Market Requirements...\n6. Source URLs: https://example.com";
    },
    async (baseUrl) => {
      const bad = await fetch(`${baseUrl}/career/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentSkills: [], experienceLevel: "Fresher", location: "India" }),
      });
      assert.equal(bad.status, 400);
      assert.equal(called, false);

      const ok = await fetch(`${baseUrl}/career/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetRole: "Backend Developer",
          currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"],
          experienceLevel: "Fresher",
          location: "India",
        }),
      });
      assert.equal(ok.status, 200);
      const data = await ok.json();
      assert.match(data.response, /Market Requirements/);
    }
  );

  await withServer(
    async () => {
      throw new Error("Tavily unreachable");
    },
    async (baseUrl) => {
      const fail = await fetch(`${baseUrl}/career/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetRole: "Backend Developer",
          currentSkills: ["Node.js"],
          experienceLevel: "Fresher",
          location: "India",
        }),
      });
      assert.equal(fail.status, 502);
    }
  );
});
