import { z } from "zod";

// Enum schemas
export const CityEnum = z.enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"]);
export const PropertyTypeEnum = z.enum(["Apartment", "Villa", "Plot", "Office", "Retail"]);
export const BHKEnum = z.enum(["Studio", "One", "Two", "Three", "Four"]);
export const PurposeEnum = z.enum(["Buy", "Rent"]);
export const TimelineEnum = z.enum(["ZeroToThreeMonths", "ThreeToSixMonths", "MoreThanSixMonths", "Exploring"]);
export const SourceEnum = z.enum(["Website", "Referral", "WalkIn", "Call", "Other"]);
export const StatusEnum = z.enum(["New", "Qualified", "Contacted", "Visited", "Negotiation", "Converted", "Dropped"]);

// Helper function to map timeline enum values to display values
export const timelineToDisplay = {
  ZeroToThreeMonths: "0-3 months",
  ThreeToSixMonths: "3-6 months",
  MoreThanSixMonths: ">6 months",
  Exploring: "Exploring",
};

// Buyer schema for form validation
export const buyerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(80, "Full name must be at most 80 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be at most 15 digits")
    .refine((val) => /^\d+$/.test(val), "Phone must contain only digits"),
  city: CityEnum,
  propertyType: PropertyTypeEnum,
  bhk: BHKEnum.optional(),
  purpose: PurposeEnum,
  budgetMin: z.number().int().positive().optional(),
  budgetMax: z.number().int().positive().optional(),
  timeline: TimelineEnum,
  source: SourceEnum,
  status: StatusEnum.optional().default("New"),
  notes: z
    .string()
    .max(1000, "Notes must be at most 1000 characters")
    .optional()
    .or(z.literal("")),
  tags: z.array(z.string()).optional(),
  updatedAt: z.date().optional(), // For concurrency control
}).refine(
  (data) => {
    // BHK is required if propertyType is Apartment or Villa
    if (["Apartment", "Villa"].includes(data.propertyType)) {
      return data.bhk !== undefined;
    }
    return true;
  },
  {
    message: "BHK is required for Apartment or Villa",
    path: ["bhk"],
  }
).refine(
  (data) => {
    // If both budgetMin and budgetMax are provided, budgetMax must be >= budgetMin
    if (data.budgetMin && data.budgetMax) {
      return data.budgetMax >= data.budgetMin;
    }
    return true;
  },
  {
    message: "Maximum budget must be greater than or equal to minimum budget",
    path: ["budgetMax"],
  }
);

// Type for the buyer form data
export type BuyerFormData = z.infer<typeof buyerSchema>;

// CSV import validation schema
// Create a new schema instead of extending buyerSchema since it has refinements
export const csvRowSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(80, "Full name must be at most 80 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be at most 15 digits")
    .refine((val) => /^\d+$/.test(val), "Phone must contain only digits"),
  city: CityEnum,
  propertyType: PropertyTypeEnum,
  bhk: z.string().optional().transform((val) => val && val.trim() !== "" ? val : undefined).pipe(BHKEnum.optional()),
  purpose: PurposeEnum,
  budgetMin: z.string().optional().transform((val) => val && val.trim() !== "" ? parseInt(val) : undefined).pipe(z.number().int().positive().optional()),
  budgetMax: z.string().optional().transform((val) => val && val.trim() !== "" ? parseInt(val) : undefined).pipe(z.number().int().positive().optional()),
  timeline: TimelineEnum,
  source: SourceEnum,
  status: StatusEnum, // Required for CSV import
  notes: z
    .string()
    .max(1000, "Notes must be at most 1000 characters")
    .optional()
    .or(z.literal("")),
  tags: z.string().optional().transform((val) => {
    if (!val || val.trim() === "") return [];
    // Support both comma and semicolon separators
    return val.split(/[,;]/).map(tag => tag.trim()).filter(tag => tag !== "");
  }),
}).refine(
  (data) => {
    // BHK is required if propertyType is Apartment or Villa
    if (["Apartment", "Villa"].includes(data.propertyType)) {
      return data.bhk !== undefined;
    }
    return true;
  },
  {
    message: "BHK is required for Apartment or Villa",
    path: ["bhk"],
  }
).refine(
  (data) => {
    // If both budgetMin and budgetMax are provided, budgetMax must be >= budgetMin
    if (data.budgetMin && data.budgetMax) {
      return data.budgetMax >= data.budgetMin;
    }
    return true;
  },
  {
    message: "Maximum budget must be greater than or equal to minimum budget",
    path: ["budgetMax"],
  }
);

export type CSVRowData = z.input<typeof csvRowSchema>;

// Search params schema
export const searchParamsSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  city: CityEnum.optional(),
  propertyType: PropertyTypeEnum.optional(),
  status: StatusEnum.optional(),
  timeline: TimelineEnum.optional(),
  search: z.string().optional(),
  sort: z.string().optional().default("updatedAt"),
  order: z.enum(["asc", "desc"]).optional().default("desc"),
});
