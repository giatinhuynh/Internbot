import { describe, it, expect } from "vitest";

const EMULATOR_PROJECT = process.env.GCLOUD_PROJECT ?? "emulator-project";
const FUNCTIONS_URL = `http://localhost:5001/${EMULATOR_PROJECT}/us-central1`;

describe("Component: GET /api/healthcheck", () => {
  it("returns 200 with status ok through the Functions emulator", async () => {
    const res = await fetch(`${FUNCTIONS_URL}/api/healthcheck`);

    expect(res.status).toBe(200);

    const body = (await res.json()) as { status: string };
    expect(body).toEqual({ status: "ok" });
  });
});
