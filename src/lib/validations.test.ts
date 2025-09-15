import { describe, it, expect } from "vitest";
import { buyerSchema, csvRowSchema } from "./validations";

describe("Buyer Schema Validation", () => {
  it("should validate a valid buyer", () => {
    const validBuyer = {
      fullName: "John Doe",
      email: "john@example.com",
      phone: "9876543210",
      city: "Chandigarh",
      propertyType: "Apartment",
      bhk: "Two",
      purpose: "Buy",
      budgetMin: 1000000,
      budgetMax: 2000000,
      timeline: "ZeroToThreeMonths",
      source: "Website",
      notes: "Looking for a property near the city center",
      tags: ["urgent", "premium"],
    };
    
    const result = buyerSchema.safeParse(validBuyer);
    expect(result.success).toBe(true);
  });
  
  it("should require BHK for Apartment property type", () => {
    const invalidBuyer = {
      fullName: "John Doe",
      email: "john@example.com",
      phone: "9876543210",
      city: "Chandigarh",
      propertyType: "Apartment",
      bhk: undefined, // Missing BHK for Apartment
      purpose: "Buy",
      budgetMin: 1000000,
      budgetMax: 2000000,
      timeline: "ZeroToThreeMonths",
      source: "Website",
    };
    
    const result = buyerSchema.safeParse(invalidBuyer);
    expect(result.success).toBe(false);
    
    if (!result.success) {
      expect(result.error.format().bhk?._errors).toContain(
        "BHK is required for Apartment or Villa"
      );
    }
  });
  
  it("should not require BHK for Office property type", () => {
    const validBuyer = {
      fullName: "John Doe",
      email: "john@example.com",
      phone: "9876543210",
      city: "Chandigarh",
      propertyType: "Office",
      bhk: undefined, // Not required for Office
      purpose: "Buy",
      budgetMin: 1000000,
      budgetMax: 2000000,
      timeline: "ZeroToThreeMonths",
      source: "Website",
    };
    
    const result = buyerSchema.safeParse(validBuyer);
    expect(result.success).toBe(true);
  });
  
  it("should validate budgetMax >= budgetMin", () => {
    const invalidBuyer = {
      fullName: "John Doe",
      email: "john@example.com",
      phone: "9876543210",
      city: "Chandigarh",
      propertyType: "Office",
      purpose: "Buy",
      budgetMin: 2000000,
      budgetMax: 1000000, // Less than budgetMin
      timeline: "ZeroToThreeMonths",
      source: "Website",
    };
    
    const result = buyerSchema.safeParse(invalidBuyer);
    expect(result.success).toBe(false);
    
    if (!result.success) {
      expect(result.error.format().budgetMax?._errors).toContain(
        "Maximum budget must be greater than or equal to minimum budget"
      );
    }
  });
  
  it("should validate phone number format", () => {
    const invalidBuyer = {
      fullName: "John Doe",
      email: "john@example.com",
      phone: "abc123", // Invalid phone format
      city: "Chandigarh",
      propertyType: "Office",
      purpose: "Buy",
      timeline: "ZeroToThreeMonths",
      source: "Website",
    };
    
    const result = buyerSchema.safeParse(invalidBuyer);
    expect(result.success).toBe(false);
    
    if (!result.success) {
      expect(result.error.format().phone?._errors).toContain(
        "Phone must contain only digits"
      );
    }
  });
  
  it("should validate CSV row with string tags", () => {
    const validCsvRow = {
      fullName: "John Doe",
      email: "john@example.com",
      phone: "9876543210",
      city: "Chandigarh",
      propertyType: "Apartment",
      bhk: "Two",
      purpose: "Buy",
      budgetMin: "1000000",
      budgetMax: "2000000",
      timeline: "ZeroToThreeMonths",
      source: "Website",
      status: "New",
      notes: "Looking for a property near the city center",
      tags: "urgent, premium", // String tags in CSV
    };
    
    const result = csvRowSchema.safeParse(validCsvRow);
    expect(result.success).toBe(true);
    
    if (result.success) {
      // Check if tags were transformed to array
      expect(Array.isArray(result.data.tags)).toBe(true);
      expect(result.data.tags).toContain("urgent");
      expect(result.data.tags).toContain("premium");
    }
  });
});
