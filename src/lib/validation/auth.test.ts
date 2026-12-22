import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth";

describe("auth schemas", () => {
  it("accepts a valid registration", () => {
    expect(registerSchema.safeParse({ email: " a@b.co ", password: "12345678" }).success).toBe(true);
  });
  it("rejects short passwords and bad emails", () => {
    expect(registerSchema.safeParse({ email: "a@b.co", password: "1234567" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "nope", password: "x" }).success).toBe(false);
  });
});
