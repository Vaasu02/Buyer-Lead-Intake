"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SimpleButton } from "@/components/ui/simple-button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
// import { SimpleButton } from "@/components/ui/simple-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BuyerFormData, buyerSchema, CityEnum, PropertyTypeEnum, BHKEnum, PurposeEnum, TimelineEnum, SourceEnum, StatusEnum } from "@/lib/validations";
import { timelineMap, bhkMap } from "@/lib/utils";

interface BuyerFormProps {
  defaultValues?: Partial<BuyerFormData>;
  isEditing?: boolean;
  buyerId?: string;
}

export function BuyerForm({ defaultValues, isEditing = false, buyerId }: BuyerFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Initialize form with default values
  const form = useForm<BuyerFormData>({
    resolver: zodResolver(buyerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      city: undefined,
      propertyType: undefined,
      bhk: undefined,
      purpose: undefined,
      budgetMin: undefined,
      budgetMax: undefined,
      timeline: undefined,
      source: undefined,
      notes: "",
      tags: [],
      ...defaultValues,
      // Convert updatedAt to Date for form handling
      updatedAt: defaultValues?.updatedAt ? new Date(defaultValues.updatedAt) : undefined,
    },
  });
  
  // Watch property type to conditionally show BHK field
  const propertyType = form.watch("propertyType");
  const showBHK = ["Apartment", "Villa"].includes(propertyType || "");
  
  // Handle form submission
  const onSubmit = async (data: BuyerFormData) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      const endpoint = isEditing ? `/api/buyers/${buyerId}` : "/api/buyers";
      const method = isEditing ? "PUT" : "POST";
      
      // Prepare data for submission
      const submitData = { ...data };
      
      // updatedAt is already a Date object from form
      
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        
        // Handle duplicate error with detailed information
        if (response.status === 409 && errorData.duplicate) {
          const duplicate = errorData.duplicate;
          throw new Error(
            `A buyer with this email or phone already exists: ${duplicate.fullName} (${duplicate.email || duplicate.phone})`
          );
        }
        
        throw new Error(errorData.error || "Failed to save buyer");
      }
      
      router.push("/buyers");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
        
        <div className="grid gap-6 md:grid-cols-2">
          {/* Full Name */}
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <input
                    placeholder="John Doe"
                    {...field}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </FormControl>
                <FormDescription>
                  Enter the buyer's full name (2-80 characters).
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Phone */}
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                  <input
                    placeholder="9876543210"
                    {...field}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </FormControl>
                <FormDescription>
                  Enter a valid phone number (10-15 digits).
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Email */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email (Optional)</FormLabel>
                <FormControl>
                  <input
                    placeholder="john@example.com"
                    {...field}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </FormControl>
                <FormDescription>
                  Enter a valid email address if available.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* City */}
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>City</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a city" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(CityEnum.enum).map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Property Type */}
          <FormField
            control={form.control}
            name="propertyType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Property Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select property type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(PropertyTypeEnum.enum).map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* BHK (conditional) */}
          {showBHK && (
            <FormField
              control={form.control}
              name="bhk"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>BHK</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select BHK" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(BHKEnum.enum).map(([key, value]) => (
                        <SelectItem key={key} value={value}>
                          {bhkMap[key as keyof typeof bhkMap]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          
          {/* Purpose */}
          <FormField
            control={form.control}
            name="purpose"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Purpose</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select purpose" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(PurposeEnum.enum).map((purpose) => (
                      <SelectItem key={purpose} value={purpose}>
                        {purpose}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Budget Min */}
          <FormField
            control={form.control}
            name="budgetMin"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Minimum Budget (INR)</FormLabel>
                <FormControl>
                  <input
                    type="number"
                    placeholder="500000"
                    {...field}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? parseInt(e.target.value) : undefined
                      )
                    }
                    value={field.value || ""}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Budget Max */}
          <FormField
            control={form.control}
            name="budgetMax"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Maximum Budget (INR)</FormLabel>
                <FormControl>
                  <input
                    type="number"
                    placeholder="1000000"
                    {...field}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? parseInt(e.target.value) : undefined
                      )
                    }
                    value={field.value || ""}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Timeline */}
          <FormField
            control={form.control}
            name="timeline"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Timeline</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select timeline" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(TimelineEnum.enum).map(([key, value]) => (
                      <SelectItem key={key} value={value}>
                        {timelineMap[key as keyof typeof timelineMap]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Source */}
          <FormField
            control={form.control}
            name="source"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Source</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(SourceEnum.enum).map((source) => (
                      <SelectItem key={source} value={source}>
                        {source === "WalkIn" ? "Walk-in" : source}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Status (only for editing) */}
          {isEditing && (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(StatusEnum.enum).map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>
        
        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <textarea
                  placeholder="Additional information about the buyer..."
                  className="min-h-[100px] flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Enter any additional notes about the buyer (max 1000 characters).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {/* Tags */}
        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tags (Optional)</FormLabel>
              <FormControl>
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Enter tags separated by commas (e.g., urgent, premium, follow-up)"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={field.value?.join(", ") || ""}
                    onChange={(e) => {
                      const tags = e.target.value
                        .split(",")
                        .map(tag => tag.trim())
                        .filter(tag => tag.length > 0);
                      field.onChange(tags);
                    }}
                  />
                  {field.value && field.value.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {field.value.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => {
                              const newTags = field.value?.filter((_, i) => i !== index) || [];
                              field.onChange(newTags);
                            }}
                            className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500"
                          >
                            <span className="sr-only">Remove tag</span>
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </FormControl>
              <FormDescription>
                Add tags to categorize and organize buyer leads (e.g., urgent, premium, follow-up).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {/* Hidden field for updatedAt (concurrency control) */}
        {isEditing && defaultValues?.updatedAt && (
          <input
            type="hidden"
            {...form.register("updatedAt")}
            value={new Date(defaultValues.updatedAt).toISOString()}
          />
        )}
        
        <div className="flex justify-end space-x-4">
          <SimpleButton
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            Cancel
          </SimpleButton>
          <SimpleButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : isEditing ? "Update Buyer" : "Create Buyer"}
          </SimpleButton>
        </div>
      </form>
    </Form>
  );
}
