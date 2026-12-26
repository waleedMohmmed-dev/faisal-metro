import { describe, it, expect, vi } from "vitest";
import { generateProductSlug, resolveUniqueSlug, isSlugValid, isUniqueViolation } from "./product-slug";

// Mock crypto.randomUUID for deterministic tests
vi.stubGlobal("crypto", {
  randomUUID: vi.fn(() => "12345678-1234-1234-1234-123456789012")
});

describe("generateProductSlug", () => {
  it("should generate simple English slugs", () => {
    expect(generateProductSlug("Whole Milk")).toBe("whole-milk");
    expect(generateProductSlug("Milk 2L")).toBe("milk-2l");
    expect(generateProductSlug("Organic Eggs")).toBe("organic-eggs");
  });

  it("should generate slugs with Arabic characters", () => {
    expect(generateProductSlug("بيض 30 حبة!!")).toMatch(/^[a-z0-9-]+$/);
    expect(isSlugValid(generateProductSlug("بيض 30 حبة!!"))).toBe(true);
    
    // Arabic-only name should produce non-empty slug
    const arabicOnly = generateProductSlug("حليب");
    expect(arabicOnly).not.toBe("");
    expect(isSlugValid(arabicOnly)).toBe(true);
  });

  it("should handle mixed Arabic and English names", () => {
    const slug = generateProductSlug("حليب organic milk");
    expect(slug).toMatch(/^[a-z0-9-]+$/);
    expect(isSlugValid(slug)).toBe(true);
  });

  it("should generate fallback slug when name is empty", () => {
    expect(generateProductSlug("", "abc-123")).toBe("product-abc123");
    expect(generateProductSlug("", "12345678-1234-1234-1234-123456789012")).toBe("product-12345678123412341234123456789012");
  });

  it("should generate random fallback when name is empty and no fallbackId", () => {
    const slug = generateProductSlug("");
    expect(slug).toMatch(/^product-[a-z0-9]{12}$/);
    expect(isSlugValid(slug)).toBe(true);
  });

  it("should be deterministic for same input", () => {
    expect(generateProductSlug("Test Product")).toBe(generateProductSlug("Test Product"));
    expect(generateProductSlug("بيض")).toBe(generateProductSlug("بيض"));
  });
});

describe("resolveUniqueSlug", () => {
  it("should return original slug if not in existing list", () => {
    expect(resolveUniqueSlug("rice", ["milk", "bread"])).toBe("rice");
    expect(resolveUniqueSlug("test", [])).toBe("test");
  });

  it("should append -2 if slug exists once", () => {
    expect(resolveUniqueSlug("rice", ["rice", "milk"])).toBe("rice-2");
  });

  it("should append -3 if slug and -2 exist", () => {
    expect(resolveUniqueSlug("rice", ["rice", "rice-2", "milk"])).toBe("rice-3");
  });

  it("should find next available number", () => {
    expect(resolveUniqueSlug("test", ["test", "test-2", "test-4"])).toBe("test-3");
  });
});

describe("isSlugValid", () => {
  it("should accept valid slugs", () => {
    expect(isSlugValid("valid-slug")).toBe(true);
    expect(isSlugValid("valid-slug-123")).toBe(true);
    expect(isSlugValid("a")).toBe(true);
    expect(isSlugValid("123")).toBe(true);
  });

  it("should reject empty slugs", () => {
    expect(isSlugValid("")).toBe(false);
  });

  it("should reject slugs with invalid characters", () => {
    expect(isSlugValid("invalid slug")).toBe(false);
    expect(isSlugValid("invalid@slug")).toBe(false);
    expect(isSlugValid("invalid_slug")).toBe(false);
    expect(isSlugValid("InvalidSlug")).toBe(false);
  });

  it("should reject slugs starting or ending with hyphen", () => {
    expect(isSlugValid("-invalid")).toBe(false);
    expect(isSlugValid("invalid-")).toBe(false);
  });

  it("should reject slugs longer than 200 characters", () => {
    const longSlug = "a".repeat(201);
    expect(isSlugValid(longSlug)).toBe(false);
  });
});

describe("isUniqueViolation", () => {
  it("should detect Postgres unique constraint error code", () => {
    const error = { code: "23505" };
    expect(isUniqueViolation(error)).toBe(true);
  });

  it("should detect unique constraint in error message", () => {
    const error1 = { message: "duplicate key value violates unique constraint products_slug_key" };
    expect(isUniqueViolation(error1)).toBe(true);
    
    const error2 = { message: "UNIQUE constraint failed: products.slug" };
    expect(isUniqueViolation(error2)).toBe(true);
    
    const error3 = { message: "unique constraint violation" };
    expect(isUniqueViolation(error3)).toBe(true);
  });

  it("should return false for non-unique errors", () => {
    expect(isUniqueViolation(null)).toBe(false);
    expect(isUniqueViolation(undefined)).toBe(false);
    expect(isUniqueViolation({ code: "23502" })).toBe(false);
    expect(isUniqueViolation({ message: "other error" })).toBe(false);
  });
});