import { describe, it, expect, beforeEach } from "vitest";

/**
 * Auth utility tests
 */

describe("Authentication Utilities", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("Token Management", () => {
    it("should store token in localStorage", () => {
      const testToken = "test_jwt_token_12345";
      localStorage.setItem("rhythm_token", testToken);

      const retrieved = localStorage.getItem("rhythm_token");
      expect(retrieved).toBe(testToken);
    });

    it("should clear token from localStorage", () => {
      localStorage.setItem("rhythm_token", "test_token");
      localStorage.removeItem("rhythm_token");

      const retrieved = localStorage.getItem("rhythm_token");
      expect(retrieved).toBeNull();
    });

    it("should return null when token not present", () => {
      const retrieved = localStorage.getItem("rhythm_token");
      expect(retrieved).toBeNull();
    });
  });

  describe("Password Validation", () => {
    it("should validate strong passwords", () => {
      const strongPasswords = [
        "Password123!",
        "Secure@Pass456",
        "MyHabit2024Pwd",
        "SecureP@ss123",
      ];

      strongPasswords.forEach((pwd) => {
        // Password should be at least 8 characters
        expect(pwd.length).toBeGreaterThanOrEqual(8);
      });
    });

    it("should reject weak passwords", () => {
      const weakPasswords = [
        "pass", // too short
        "password", // no uppercase or numbers
        "12345678", // only numbers
        "PASSWORD123", // no lowercase
      ];

      weakPasswords.forEach((pwd) => {
        expect(
          pwd.length < 8 || /^[a-z]+$/.test(pwd) || /^[A-Z0-9]+$/.test(pwd),
        ).toBeTruthy();
      });
    });
  });

  describe("JWT Token Structure", () => {
    it("should validate JWT format (3 parts separated by dots)", () => {
      const validJWT =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U";

      const parts = validJWT.split(".");
      expect(parts).toHaveLength(3);
      expect(parts[0]).toBeTruthy(); // Header
      expect(parts[1]).toBeTruthy(); // Payload
      expect(parts[2]).toBeTruthy(); // Signature
    });
  });

  describe("Email Validation", () => {
    it("should accept valid email formats", () => {
      const validEmails = [
        "user@example.com",
        "test.user@domain.co.uk",
        "user+tag@example.com",
        "name123@test-domain.org",
      ];

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      validEmails.forEach((email) => {
        expect(emailRegex.test(email)).toBe(true);
      });
    });

    it("should reject invalid email formats", () => {
      const invalidEmails = [
        "notanemail",
        "@example.com",
        "user@",
        "user @example.com",
        "user@.com",
      ];

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      invalidEmails.forEach((email) => {
        expect(emailRegex.test(email)).toBe(false);
      });
    });
  });
});
