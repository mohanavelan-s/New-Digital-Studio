import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../../server";
import { getJwtSecret } from "../../src/lib/auth";

describe("Phase 2: Route Security, RBAC & Customer Data Isolation Test Suite", () => {
  const customer1Credentials = {
    name: "Customer Alpha",
    email: "alpha@customer.test",
    phone: "+91 91111 11111",
    password: "passwordAlpha123",
  };

  const customer2Credentials = {
    name: "Customer Beta",
    email: "beta@customer.test",
    phone: "+91 92222 22222",
    password: "passwordBeta123",
  };

  const staffCredentials = {
    name: "Staff Member",
    email: "staff@newdigitalphotos.com",
    phone: "+91 93333 33333",
    password: "passwordStaff123",
  };

  let customer1Agent: request.Agent;
  let customer1CsrfToken: string;
  let customer1User: any;
  let customer1Token: string;

  let customer2Agent: request.Agent;
  let customer2CsrfToken: string;
  let customer2User: any;
  let customer2Token: string;

  let staffToken: string;
  let adminToken: string;

  let customer1BookingId: string;
  let customer2BookingId: string;
  let customer1OrderId: string;
  let customer2OrderId: string;

  beforeAll(async () => {
    // 1. Setup Customer 1
    customer1Agent = request.agent(app);
    const c1Reg = await customer1Agent.post("/api/auth/register").send(customer1Credentials);
    customer1User = c1Reg.body.user;
    customer1Token = c1Reg.body.token;

    const c1Csrf = await customer1Agent.get("/api/auth/csrf");
    customer1CsrfToken = c1Csrf.body.csrfToken;

    // 2. Setup Customer 2
    customer2Agent = request.agent(app);
    const c2Reg = await customer2Agent.post("/api/auth/register").send(customer2Credentials);
    customer2User = c2Reg.body.user;
    customer2Token = c2Reg.body.token;

    const c2Csrf = await customer2Agent.get("/api/auth/csrf");
    customer2CsrfToken = c2Csrf.body.csrfToken;

    // 3. Setup Staff and Admin Tokens
    const secret = getJwtSecret();
    staffToken = jwt.sign(
      { id: "U-STAFF-1", email: staffCredentials.email, role: "STAFF" },
      secret,
      { expiresIn: "1h" }
    );
    adminToken = jwt.sign(
      { id: "U-ADMIN-1", email: "admin@newdigitalphotos.com", role: "ADMIN" },
      secret,
      { expiresIn: "1h" }
    );
  });

  describe("1. Unauthenticated Route Rejection (401 Unauthorized)", () => {
    it("should reject unauthenticated GET /api/bookings with 401", async () => {
      const res = await request(app).get("/api/bookings");
      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Authentication required");
    });

    it("should reject unauthenticated POST /api/bookings with 401", async () => {
      const res = await request(app).post("/api/bookings").send({});
      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Authentication required");
    });

    it("should reject unauthenticated GET /api/orders with 401", async () => {
      const res = await request(app).get("/api/orders");
      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Authentication required");
    });

    it("should reject unauthenticated POST /api/orders with 401", async () => {
      const res = await request(app).post("/api/orders").send({});
      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Authentication required");
    });

    it("should reject unauthenticated GET /api/orders/:id with 401", async () => {
      const res = await request(app).get("/api/orders/ord-999");
      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Authentication required");
    });

    it("should reject unauthenticated GET /api/emails with 401", async () => {
      const res = await request(app).get("/api/emails");
      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Authentication required");
    });

    it("should reject unauthenticated GET /api/lic/crm/customers with 401", async () => {
      const res = await request(app).get("/api/lic/crm/customers");
      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Authentication required");
    });

    it("should reject unauthenticated GET /api/lic/crm/tasks with 401", async () => {
      const res = await request(app).get("/api/lic/crm/tasks");
      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Authentication required");
    });
  });

  describe("2. Role-Based Access Control (403 Forbidden for CUSTOMER role)", () => {
    it("should forbid customer from updating booking status (ADMIN/STAFF only)", async () => {
      const res = await customer1Agent
        .patch("/api/bookings/B-1001/status")
        .set("x-csrf-token", customer1CsrfToken)
        .send({ status: "Completed" });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("insufficient privilege level");
    });

    it("should forbid customer from updating order status (ADMIN/STAFF only)", async () => {
      const res = await customer1Agent
        .patch("/api/orders/ord-101/status")
        .set("x-csrf-token", customer1CsrfToken)
        .send({ status: "DELIVERED" });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("insufficient privilege level");
    });

    it("should forbid customer from updating internal order notes (ADMIN/STAFF only)", async () => {
      const res = await customer1Agent
        .patch("/api/orders/ord-101/notes")
        .set("x-csrf-token", customer1CsrfToken)
        .send({ notes: "Secret note" });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("insufficient privilege level");
    });

    it("should forbid customer from accessing LIC CRM customers list (ADMIN/STAFF only)", async () => {
      const res = await customer1Agent.get("/api/lic/crm/customers");
      expect(res.status).toBe(403);
      expect(res.body.error).toContain("insufficient privilege level");
    });

    it("should forbid customer from creating LIC CRM customer lead (ADMIN/STAFF only)", async () => {
      const res = await customer1Agent
        .post("/api/lic/crm/customers")
        .set("x-csrf-token", customer1CsrfToken)
        .send({ name: "Lead", phone: "9876543210" });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("insufficient privilege level");
    });

    it("should forbid customer from accessing LIC CRM tasks (ADMIN/STAFF only)", async () => {
      const res = await customer1Agent.get("/api/lic/crm/tasks");
      expect(res.status).toBe(403);
      expect(res.body.error).toContain("insufficient privilege level");
    });

    it("should forbid customer from triggering email sync (ADMIN/STAFF only)", async () => {
      const res = await customer1Agent
        .post("/api/emails/integration/sync")
        .set("x-csrf-token", customer1CsrfToken);

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("insufficient privilege level");
    });

    it("should forbid staff from viewing Gmail integration status (ADMIN only)", async () => {
      const res = await request(app)
        .get("/api/emails/integration/status")
        .set("Authorization", `Bearer ${staffToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("insufficient privilege level");
    });

    it("should allow admin to view Gmail integration status", async () => {
      const res = await request(app)
        .get("/api/emails/integration/status")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.connected).toBeDefined();
    });
  });

  describe("3. Customer Data Isolation & Ownership Validation", () => {
    it("should create bookings for both customers", async () => {
      const b1Res = await customer1Agent
        .post("/api/bookings")
        .set("x-csrf-token", customer1CsrfToken)
        .send({
          serviceId: "passport-photo",
          customerName: customer1Credentials.name,
          email: customer1Credentials.email,
          phone: customer1Credentials.phone,
          date: "2026-07-01",
          timeSlot: "10:00 AM",
        });

      expect(b1Res.status).toBe(200);
      expect(b1Res.body.booking).toBeDefined();
      customer1BookingId = b1Res.body.booking.id;

      const b2Res = await customer2Agent
        .post("/api/bookings")
        .set("x-csrf-token", customer2CsrfToken)
        .send({
          serviceId: "photo-printing",
          customerName: customer2Credentials.name,
          email: customer2Credentials.email,
          phone: customer2Credentials.phone,
          date: "2026-07-02",
          timeSlot: "11:00 AM",
        });

      expect(b2Res.status).toBe(200);
      expect(b2Res.body.booking).toBeDefined();
      customer2BookingId = b2Res.body.booking.id;
    });

    it("should isolate customer booking lists (Customer 1 cannot see Customer 2's booking)", async () => {
      const c1List = await customer1Agent.get("/api/bookings");
      expect(c1List.status).toBe(200);
      const bIds = c1List.body.map((b: any) => b.id);
      expect(bIds).toContain(customer1BookingId);
      expect(bIds).not.toContain(customer2BookingId);

      const c2List = await customer2Agent.get("/api/bookings");
      expect(c2List.status).toBe(200);
      const b2Ids = c2List.body.map((b: any) => b.id);
      expect(b2Ids).toContain(customer2BookingId);
      expect(b2Ids).not.toContain(customer1BookingId);
    });

    it("should prevent Customer 1 from uploading documents to Customer 2's booking", async () => {
      const res = await customer1Agent
        .post(`/api/bookings/${customer2BookingId}/documents`)
        .set("x-csrf-token", customer1CsrfToken)
        .send({ name: "hacked.pdf" });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("cannot upload documents to another user's booking");
    });

    it("should prevent Customer 1 from deleting documents from Customer 2's booking", async () => {
      const res = await customer1Agent
        .delete(`/api/bookings/${customer2BookingId}/documents`)
        .set("x-csrf-token", customer1CsrfToken);

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("cannot delete documents from another user's booking");
    });

    it("should forbid customer from hard-deleting a booking without by=customer flag (ADMIN only)", async () => {
      const res = await customer1Agent
        .delete(`/api/bookings/${customer1BookingId}`)
        .set("x-csrf-token", customer1CsrfToken);

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("only administrators can delete");
    });

    it("should allow customer to cancel their own booking with by=customer query flag", async () => {
      const res = await customer1Agent
        .delete(`/api/bookings/${customer1BookingId}?by=customer`)
        .set("x-csrf-token", customer1CsrfToken);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.booking.status).toBe("Cancelled");
    });

    it("should create orders for both customers", async () => {
      const o1Res = await customer1Agent
        .post("/api/orders")
        .set("x-csrf-token", customer1CsrfToken)
        .send({
          customerName: customer1Credentials.name,
          customerEmail: customer1Credentials.email,
          notes: "Alpha Order Notes",
        });

      expect(o1Res.status).toBe(200);
      customer1OrderId = o1Res.body.order.orderId || o1Res.body.order.id;

      const o2Res = await customer2Agent
        .post("/api/orders")
        .set("x-csrf-token", customer2CsrfToken)
        .send({
          customerName: customer2Credentials.name,
          customerEmail: customer2Credentials.email,
          notes: "Beta Order Notes",
        });

      expect(o2Res.status).toBe(200);
      customer2OrderId = o2Res.body.order.orderId || o2Res.body.order.id;
    });

    it("should isolate customer order list queries (Customer 1 only sees Customer 1's orders)", async () => {
      const c1Orders = await customer1Agent.get("/api/orders");
      expect(c1Orders.status).toBe(200);
      const orderIds = c1Orders.body.map((o: any) => o.orderId);
      expect(orderIds).toContain(customer1OrderId);
      expect(orderIds).not.toContain(customer2OrderId);
    });

    it("should forbid Customer 1 from retrieving Customer 2's order details by ID with 403 Forbidden", async () => {
      const res = await customer1Agent.get(`/api/orders/${customer2OrderId}`);
      expect(res.status).toBe(403);
      expect(res.body.error).toContain("cannot view another user's order");
    });

    it("should forbid Customer 1 from attaching files to Customer 2's order with 403 Forbidden", async () => {
      const res = await customer1Agent
        .post(`/api/orders/${customer2OrderId}/attachments`)
        .set("x-csrf-token", customer1CsrfToken)
        .send({ name: "malicious.pdf" });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("cannot attach files to another user's order");
    });

    it("should allow Staff or Admin to see all bookings and access any order", async () => {
      const staffBookings = await request(app)
        .get("/api/bookings")
        .set("Authorization", `Bearer ${staffToken}`);

      expect(staffBookings.status).toBe(200);
      const bIds = staffBookings.body.map((b: any) => b.id);
      expect(bIds).toContain(customer1BookingId);
      expect(bIds).toContain(customer2BookingId);

      const staffOrderView = await request(app)
        .get(`/api/orders/${customer2OrderId}`)
        .set("Authorization", `Bearer ${staffToken}`);

      expect(staffOrderView.status).toBe(200);
      expect(staffOrderView.body.customerEmail).toBe(customer2Credentials.email);
    });
  });
});
