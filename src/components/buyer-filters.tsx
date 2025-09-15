"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { SimpleButton } from "@/components/ui/simple-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CityEnum, PropertyTypeEnum, StatusEnum, TimelineEnum } from "@/lib/validations";
import { timelineMap } from "@/lib/utils";

export function BuyerFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Get current search params
  const currentCity = searchParams.get("city");
  const currentPropertyType = searchParams.get("propertyType");
  const currentStatus = searchParams.get("status");
  const currentTimeline = searchParams.get("timeline");
  const currentSearch = searchParams.get("search") || "";
  
  // State for search input with debounce
  const [search, setSearch] = useState(currentSearch);
  const debouncedSearch = useDebounce(search, 500);
  
  // Create query string
  const createQueryString = useCallback(
    (params: Record<string, string | null>) => {
      const newParams = new URLSearchParams(searchParams.toString());
      
      // Reset page when filters change
      if (Object.keys(params).some((key) => key !== "page")) {
        newParams.set("page", "1");
      }
      
      // Update params
      Object.entries(params).forEach(([key, value]) => {
        if (value === null) {
          newParams.delete(key);
        } else {
          newParams.set(key, value);
        }
      });
      
      return newParams.toString();
    },
    [searchParams]
  );
  
  // Handle filter changes
  const handleFilterChange = (key: string, value: string | null) => {
    if (value === "") {
      router.push(`?${createQueryString({ [key]: null })}`);
    } else {
      router.push(`?${createQueryString({ [key]: value })}`);
    }
  };
  
  // Handle search changes with debounce
  useEffect(() => {
    if (debouncedSearch !== currentSearch) {
      router.push(
        `?${createQueryString({
          search: debouncedSearch || null,
        })}`
      );
    }
  }, [debouncedSearch, currentSearch, createQueryString, router]);
  
  // Reset filters
  const resetFilters = () => {
    setSearch("");
    router.push("/buyers");
  };
  
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-5">
        <div className="space-y-2">
          <label htmlFor="search" className="block text-sm font-medium">Search</label>
          <input
            id="search"
            placeholder="Name, email, phone, or notes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="city" className="block text-sm font-medium">City</label>
          <Select
            value={currentCity || undefined}
            onValueChange={(value) =>
              handleFilterChange("city", value)
            }
          >
            <SelectTrigger id="city">
              <SelectValue placeholder="All Cities" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(CityEnum.enum).map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <label htmlFor="propertyType" className="block text-sm font-medium">Property Type</label>
          <Select
            value={currentPropertyType || undefined}
            onValueChange={(value) =>
              handleFilterChange("propertyType", value)
            }
          >
            <SelectTrigger id="propertyType">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(PropertyTypeEnum.enum).map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <label htmlFor="status" className="block text-sm font-medium">Status</label>
          <Select
            value={currentStatus || undefined}
            onValueChange={(value) =>
              handleFilterChange("status", value)
            }
          >
            <SelectTrigger id="status">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(StatusEnum.enum).map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <label htmlFor="timeline" className="block text-sm font-medium">Timeline</label>
          <Select
            value={currentTimeline || undefined}
            onValueChange={(value) =>
              handleFilterChange("timeline", value)
            }
          >
            <SelectTrigger id="timeline">
              <SelectValue placeholder="All Timelines" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(TimelineEnum.enum).map(([key, value]) => (
                <SelectItem key={key} value={value}>
                  {timelineMap[key as keyof typeof timelineMap]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="flex justify-end">
        <SimpleButton variant="outline" onClick={resetFilters}>
          Reset Filters
        </SimpleButton>
      </div>
    </div>
  );
}
