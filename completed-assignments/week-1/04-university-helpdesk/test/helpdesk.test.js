import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import { validateHelpdeskRequest } from "../helpdeskService.js";
import {
  getUniversityInformationTool,
  lookupUniversityInformation,
} from "../universityTools.js";

async function withServer(answerQuestion, fn) {
  const app = createApp(answerQuestion);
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

test("lookupUniversityInformation handles exact, normalized, alias, and unknown topics", () => {
  const attendance = lookupUniversityInformation("  ATTENDANCE ");
  assert.equal(attendance.found, true);
  assert.match(attendance.information, /75%/);

  const exams = lookupUniversityInformation("exams");
  assert.equal(exams.found, true);
  assert.match(exams.information, /December 15/);

  const unknown = lookupUniversityInformation("hostel wifi password");
  assert.equal(unknown.found, false);

  const shortUnknown = lookupUniversityInformation("a");
  assert.equal(shortUnknown.found, false);
});

test("getUniversityInformationTool validates Zod schema and executes lookup", async () => {
  const validRaw = await getUniversityInformationTool.invoke({ topic: "fees" });
  const parsed = JSON.parse(validRaw);
  assert.equal(parsed.found, true);
  assert.match(parsed.information, /December 5/);

  const notFoundRaw = await getUniversityInformationTool.invoke({ topic: "canteen menu" });
  assert.equal(JSON.parse(notFoundRaw).found, false);

  await assert.rejects(async () => {
    await getUniversityInformationTool.invoke({ topic: 123 });
  });
});

test("POST /helpdesk/chat validates prompt and handles 200 / 502", async () => {
  let called = false;
  await withServer(
    async () => {
      called = true;
      return "The library is open from 8 AM to 10 PM.";
    },
    async (baseUrl) => {
      const bad = await fetch(`${baseUrl}/helpdesk/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "   " }),
      });
      assert.equal(bad.status, 400);
      assert.equal(called, false);

      const ok = await fetch(`${baseUrl}/helpdesk/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "Can I enter the library at 9 PM?" }),
      });
      assert.equal(ok.status, 200);
      const data = await ok.json();
      assert.match(data.response, /8 AM to 10 PM/);
    }
  );

  await withServer(
    async () => {
      throw new Error("Failure");
    },
    async (baseUrl) => {
      const fail = await fetch(`${baseUrl}/helpdesk/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "When are exams?" }),
      });
      assert.equal(fail.status, 502);
    }
  );
});
