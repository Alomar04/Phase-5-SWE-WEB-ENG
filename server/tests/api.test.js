import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../app.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { seedDatabase } from "../seed/seed.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CLIENT_ORIGIN = "http://localhost:5173";

describe("AppliFlow API", () => {
  let app;
  let mongo;
  const tokens = {};
  const emails = {
    applicant: "sarah.chen@email.com",
    advisor: "emily.torres@university.edu",
    admin: "admin@appliflow.com",
  };

  async function loginToken(role) {
    if (tokens[role]) return tokens[role];

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: emails[role], password: "Password123!" })
      .expect(200);
    tokens[role] = response.body.data.token;
    return tokens[role];
  }

  before(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    await connectDB();
    await seedDatabase({ demoPassword: "Password123!" });
    app = createApp();
  });

  after(async () => {
    await disconnectDB();
    await mongo.stop();
  });

  it("returns health status", async () => {
    const response = await request(app).get("/api/health").expect(200);

    assert.equal(response.body.data.status, "ok");
    assert.equal(response.body.data.service, "appliflow-api");
  });

  it("authenticates seeded users with hashed demo passwords", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "sarah.chen@email.com", password: "Password123!" })
      .expect(200);

    assert.equal(response.body.data.user.role, "applicant");
    assert.ok(response.body.data.token);
  });

  it("lists only the applicant's active applications", async () => {
    const token = await loginToken("applicant");
    const response = await request(app)
      .get("/api/applications?archived=false")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    assert.equal(response.body.count, 4);
    assert.ok(response.body.data.every((application) => application.applicantId === "u1"));
    assert.ok(response.body.data.every((application) => application.archived === false));
  });

  it("rejects invalid application payloads", async () => {
    const token = await loginToken("applicant");

    const response = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .send({ organization: "NASA", type: "Internship" })
      .expect(400);

    assert.equal(response.body.error.message, "Validation failed.");
    assert.ok(response.body.error.details.length > 0);
  });

  it("creates and updates an application", async () => {
    const token = await loginToken("applicant");
    const deadline = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString();

    const created = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Backend Engineer Intern",
        organization: "Acme Labs",
        type: "Internship",
        deadline,
      })
      .expect(201);

    assert.equal(created.body.data.status, "Draft");
    assert.equal(created.body.data.applicantId, "u1");

    const updated = await request(app)
      .patch(`/api/applications/${created.body.data.id}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "Applied" })
      .expect(200);

    assert.equal(updated.body.data.status, "Applied");
    assert.equal(updated.body.data.statusHistory.at(-1).status, "Applied");
  });

  it("lets advisors add application flags and recommendations", async () => {
    const token = await loginToken("advisor");

    const flag = await request(app)
      .post("/api/applications/a1/flags")
      .set("Authorization", `Bearer ${token}`)
      .send({ type: "review", note: "Check resume keywords." })
      .expect(201);

    assert.equal(flag.body.data.type, "review");
    assert.equal(flag.body.data.advisorName, "Dr. Emily Torres");

    const recommendation = await request(app)
      .post("/api/applications/a1/recommendations")
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "Add one measurable result to the project section." })
      .expect(201);

    assert.match(recommendation.body.data.text, /measurable result/);
  });

  it("enforces admin-only category management and dashboard access", async () => {
    const applicantToken = await loginToken("applicant");
    const adminToken = await loginToken("admin");

    await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${applicantToken}`)
      .send({ name: "Healthcare" })
      .expect(403);

    await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Healthcare", description: "Clinical and health-tech opportunities" })
      .expect(201);

    await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Technology" })
      .expect(409);

    const dashboard = await request(app)
      .get("/api/dashboard/admin")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);

    assert.ok(dashboard.body.data.summary.totalUsers >= 6);
    assert.ok(dashboard.body.data.summary.totalApplications >= 8);
  });
});
