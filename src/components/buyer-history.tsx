"use client";

import { formatDateTime } from "@/lib/utils";
import { SimpleButton } from "@/components/ui/simple-button";

interface HistoryEntry {
  id: string;
  changedAt: string;
  diff: Record<string, any>;
  changedBy: {
    id: string;
    name: string | null;
    email: string | null;
  };
}

interface BuyerHistoryProps {
  history: HistoryEntry[];
}

export function BuyerHistory({ history }: BuyerHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="py-4 text-center text-muted-foreground">
        No history available for this buyer.
      </div>
    );
  }
  
  // Format field names for display
  const formatFieldName = (field: string) => {
    return field
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase());
  };
  
  // Format field values for display
  const formatFieldValue = (field: string, value: any) => {
    if (value === null || value === undefined) return "None";
    
    if (field === "tags" && Array.isArray(value)) {
      return value.join(", ") || "None";
    }
    
    if (field === "budgetMin" || field === "budgetMax") {
      return value.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      });
    }
    
    if (typeof value === "object") {
      return JSON.stringify(value);
    }
    
    return String(value);
  };
  
  return (
    <div className="space-y-6">
      {history.map((entry) => (
        <div key={entry.id} className="border-b pb-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {formatDateTime(entry.changedAt)} by{" "}
              <span className="font-medium">
                {entry.changedBy.name || entry.changedBy.email || "Unknown user"}
              </span>
            </div>
          </div>
          
          <div className="space-y-2">
            {entry.diff.action === "create" ? (
              <div className="text-sm">
                <span className="font-medium">Created buyer record</span> with fields:{" "}
                {entry.diff.fields.join(", ")}
              </div>
            ) : (
              Object.entries(entry.diff).map(([field, values]) => (
                <div key={field} className="text-sm">
                  <span className="font-medium">{formatFieldName(field)}</span>:{" "}
                  {values.old !== undefined ? (
                    <>
                      <span className="line-through text-red-500">
                        {formatFieldValue(field, values.old)}
                      </span>{" "}
                      →{" "}
                      <span className="text-green-500">
                        {formatFieldValue(field, values.new)}
                      </span>
                    </>
                  ) : (
                    <span>{JSON.stringify(values)}</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
