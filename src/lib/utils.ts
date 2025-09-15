import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency in INR
export function formatCurrency(amount?: number | null) {
  if (amount == null) return "";
  
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format date
export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

// Format time
export function formatDateTime(date: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).format(new Date(date));
}

// Map enum values to display values
export const timelineMap = {
  ZeroToThreeMonths: "0-3 months",
  ThreeToSixMonths: "3-6 months",
  MoreThanSixMonths: ">6 months",
  Exploring: "Exploring",
};

export const bhkMap = {
  Studio: "Studio",
  One: "1 BHK",
  Two: "2 BHK",
  Three: "3 BHK",
  Four: "4 BHK",
};
