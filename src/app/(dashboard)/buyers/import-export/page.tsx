import { Metadata } from "next";
import { CSVImportExport } from "@/components/csv-import-export";
import { SimpleButton } from "@/components/ui/simple-button";

export const metadata: Metadata = {
  title: "Import/Export - Buyer Lead Intake",
  description: "Import and export buyer leads",
};

export default function ImportExportPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="border rounded-md bg-card text-card-foreground shadow-sm">
        <div className="flex flex-col space-y-1.5 p-6">
          <h3 className="text-2xl font-bold">Import / Export Buyer Leads</h3>
          <p className="text-sm text-muted-foreground">
            Import buyers from a CSV file or export your current buyers to CSV.
          </p>
        </div>
        <div className="p-6 pt-0">
          <CSVImportExport />
        </div>
      </div>
    </div>
  );
}
