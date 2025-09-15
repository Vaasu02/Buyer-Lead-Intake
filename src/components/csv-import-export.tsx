"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Papa from "papaparse";
import { SimpleButton } from "@/components/ui/simple-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CSVRowData } from "@/lib/validations";

export function CSVImportExport() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Import states
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Array<{ row: number; errors: Record<string, string[]> }>
  >([]);
  const [duplicateRows, setDuplicateRows] = useState<
    Array<{ row: number; existingLead: any }>
  >([]);
  
  // Export states
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  
  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setImportError(null);
      setImportSuccess(null);
      setValidationErrors([]);
      setDuplicateRows([]);
    }
  };
  
  // Handle CSV import
  const handleImport = async () => {
    if (!file) {
      setImportError("Please select a CSV file to import.");
      return;
    }
    
    setIsUploading(true);
    setImportError(null);
    setImportSuccess(null);
    setValidationErrors([]);
    
    try {
      // Parse CSV file
      const result = await new Promise<Papa.ParseResult<CSVRowData>>((resolve, reject) => {
        Papa.parse<CSVRowData>(file, {
          header: true,
          skipEmptyLines: true,
          complete: resolve,
          error: reject,
        });
      });
      
      if (result.data.length === 0) {
        setImportError("The CSV file is empty or has invalid format.");
        setIsUploading(false);
        return;
      }
      
      if (result.data.length > 200) {
        setImportError("CSV import is limited to 200 rows. Please reduce the file size.");
        setIsUploading(false);
        return;
      }
      
      // Send data to API
      const response = await fetch("/api/buyers/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rows: result.data }),
      });
      
      const data = await response.json();
      console.log('Import response:', data); // Debug log
      
      if (!response.ok) {
        setImportError(data.error || "Failed to import CSV data.");
      } else {
        // Show success message
        setImportSuccess(
          `Successfully imported ${data.created} buyer leads.`
        );
        
        // Show validation errors if any
        if (data.invalidRows && data.invalidRows.length > 0) {
          setValidationErrors(
            data.invalidRows.map((row: any) => ({
              row: row.index + 1, // Add 1 for header row
              errors: row.errors,
            }))
          );
        }
        
        // Show duplicate rows if any
        if (data.duplicateRows && data.duplicateRows.length > 0) {
          setDuplicateRows(
            data.duplicateRows.map((row: any) => ({
              row: row.index + 1, // Add 1 for header row
              existingLead: row.existingLead,
            }))
          );
        }
        
        // Set error message if there are issues
        if ((data.invalidRows && data.invalidRows.length > 0) || 
            (data.duplicateRows && data.duplicateRows.length > 0)) {
          const issues = [];
          if (data.invalidRows && data.invalidRows.length > 0) {
            issues.push(`${data.invalidRows.length} rows had validation errors`);
          }
          if (data.duplicateRows && data.duplicateRows.length > 0) {
            issues.push(`${data.duplicateRows.length} rows were duplicates`);
          }
          setImportError(`${issues.join(', ')}.`);
        }
        
        // Reset form only if no validation errors or duplicates
        if ((!data.invalidRows || data.invalidRows.length === 0) && 
            (!data.duplicateRows || data.duplicateRows.length === 0)) {
          setFile(null);
          if (document.getElementById("csv-file") as HTMLInputElement) {
            (document.getElementById("csv-file") as HTMLInputElement).value = "";
          }
        }
      }
    } catch (error) {
      setImportError("Failed to parse or import CSV file.");
      console.error("Import error:", error);
    } finally {
      setIsUploading(false);
    }
  };
  
  // Handle CSV export
  const handleExport = async () => {
    setIsExporting(true);
    setExportError(null);
    
    try {
      // Get current filters from URL
      const params = new URLSearchParams();
      
      // Copy search params from current URL
      for (const [key, value] of Array.from(searchParams.entries())) {
        if (
          ["city", "propertyType", "status", "timeline", "search"].includes(key)
        ) {
          params.append(key, value);
        }
      }
      
      // Fetch data from API
      const response = await fetch(`/api/buyers/export?${params.toString()}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to export CSV data.");
      }
      
      const data = await response.json();
      
      if (data.length === 0) {
        setExportError("No data to export.");
        return;
      }
      
      // Convert to CSV
      const csv = Papa.unparse(data);
      
      // Create download link
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `buyer-leads-export-${new Date().toISOString().split("T")[0]}.csv`
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      setExportError((error as Error).message);
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };
  
  return (
    <Tabs defaultValue="import" className="space-y-4">
      <TabsList>
        <TabsTrigger value="import">Import</TabsTrigger>
        <TabsTrigger value="export">Export</TabsTrigger>
      </TabsList>
      
      <TabsContent value="import" className="space-y-4">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">Import Buyers from CSV</h3>
            <p className="text-sm text-muted-foreground">
              Upload a CSV file with buyer data. The file should have the following headers:
            </p>
            <code className="mt-2 block rounded bg-muted p-2 text-xs">
              fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
            </code>
          </div>
          
          <div className="grid gap-4">
            <div>
              <input
                id="csv-file"
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                disabled={isUploading}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Maximum 200 rows per import.
              </p>
            </div>
            
            <SimpleButton
              onClick={handleImport}
              disabled={!file || isUploading}
            >
              {isUploading ? "Importing..." : "Import CSV"}
            </SimpleButton>
          </div>
          
          {importError && (
            <Alert variant="destructive">
              <AlertTitle>Import Failed</AlertTitle>
              <AlertDescription>{importError}</AlertDescription>
            </Alert>
          )}
          
          {importSuccess && (
            <Alert>
              <AlertTitle>Success</AlertTitle>
              <AlertDescription>{importSuccess}</AlertDescription>
            </Alert>
          )}
          
          {validationErrors.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Validation Errors</h3>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Row</TableHead>
                      <TableHead>Field</TableHead>
                      <TableHead>Error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {validationErrors.flatMap((rowError) =>
                      Object.entries(rowError.errors).flatMap(([field, errorData]) => {
                        // Handle Zod error format
                        const errors = errorData._errors || (Array.isArray(errorData) ? errorData : [errorData]);
                        return errors.map((error, i) => (
                          <TableRow key={`${rowError.row}-${field}-${i}`}>
                            <TableCell>{rowError.row}</TableCell>
                            <TableCell>{field}</TableCell>
                            <TableCell>{error}</TableCell>
                          </TableRow>
                        ));
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
          
          {duplicateRows.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Duplicate Rows</h3>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Row</TableHead>
                      <TableHead>Existing Lead</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {duplicateRows.map((rowError) => (
                      <TableRow key={`duplicate-${rowError.row}`}>
                        <TableCell>{rowError.row}</TableCell>
                        <TableCell>{rowError.existingLead.fullName}</TableCell>
                        <TableCell>{rowError.existingLead.email || 'N/A'}</TableCell>
                        <TableCell>{rowError.existingLead.phone}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>
      </TabsContent>
      
      <TabsContent value="export" className="space-y-4">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">Export Buyers to CSV</h3>
            <p className="text-sm text-muted-foreground">
              Export your buyer data to a CSV file. The export will include all
              buyers that match your current filters from the buyers list.
            </p>
          </div>
          
          <SimpleButton
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? "Exporting..." : "Export to CSV"}
          </SimpleButton>
          
          {exportError && (
            <Alert variant="destructive">
              <AlertTitle>Export Failed</AlertTitle>
              <AlertDescription>{exportError}</AlertDescription>
            </Alert>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}
