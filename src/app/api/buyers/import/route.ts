import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { csvRowSchema } from "@/lib/validations";

// POST /api/buyers/import - Import buyers from CSV
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const json = await request.json();
    
    // Validate input
    const schema = z.object({
      rows: z.array(z.any()).max(200, "Maximum 200 rows allowed"),
    });
    
    const result = schema.safeParse(json);
    
    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid input", details: result.error.format() },
        { status: 400 }
      );
    }
    
    const { rows } = result.data;
    
    console.log('Import request received:', { rowCount: rows.length, rows });
    
    // Validate each row
    const validationResults = rows.map((row, index) => {
      const validationResult = csvRowSchema.safeParse(row);
      
      if (validationResult.success) {
        return {
          index,
          valid: true,
          data: validationResult.data,
        };
      } else {
        console.log(`Row ${index + 1} validation failed:`, {
          row,
          errors: validationResult.error.format()
        });
        return {
          index,
          valid: false,
          errors: validationResult.error.format(),
        };
      }
    });
    
    const validRows = validationResults.filter((r) => r.valid);
    const invalidRows = validationResults.filter((r) => !r.valid);
    
    console.log('Validation results:', {
      total: rows.length,
      valid: validRows.length,
      invalid: invalidRows.length,
      invalidRows: invalidRows.map(r => ({ index: r.index, errors: r.errors }))
    });

    // Check for duplicates among valid rows
    const duplicateCheckResults = await Promise.all(
      validRows.map(async (rowResult) => {
        const { email, phone } = rowResult.data;
        
        // Check if lead with same email or phone already exists
        const existingLead = await prisma.buyer.findFirst({
          where: {
            OR: [
              { email: email || "" },
              { phone: phone }
            ]
          },
          select: { id: true, fullName: true, email: true, phone: true }
        });

        if (existingLead) {
          return {
            ...rowResult,
            isDuplicate: true,
            existingLead
          };
        }

        return {
          ...rowResult,
          isDuplicate: false
        };
      })
    );

    const duplicateRows = duplicateCheckResults.filter((r) => r.isDuplicate);
    const uniqueRows = duplicateCheckResults.filter((r) => !r.isDuplicate);
    
    console.log('Duplicate check results:', {
      total: validRows.length,
      duplicates: duplicateRows.length,
      unique: uniqueRows.length,
      duplicateRows: duplicateRows.map(r => ({ 
        index: r.index, 
        existingLead: r.existingLead 
      }))
    });
    
    // Insert only unique rows in smaller batches to avoid transaction timeouts
    let createdBuyers = [];
    
    if (uniqueRows.length > 0) {
      // Process in batches of 5 to avoid transaction timeouts
      const batchSize = 5;
      const batches = [];
      
      for (let i = 0; i < uniqueRows.length; i += batchSize) {
        batches.push(uniqueRows.slice(i, i + batchSize));
      }
      
      for (const batch of batches) {
        try {
          const batchResults = await prisma.$transaction(async (tx) => {
            const buyers = [];
            
            for (const row of batch) {
              const data = row.data;
              
              const buyer = await tx.buyer.create({
                data: {
                  ...data,
                  ownerId: session.user.id,
                },
              });
              
              // Create history entry
              await tx.buyerHistory.create({
                data: {
                  buyerId: buyer.id,
                  changedById: session.user.id,
                  diff: {
                    action: "create",
                    source: "csv_import",
                    fields: Object.keys(data),
                  },
                },
              });
              
              buyers.push(buyer);
            }
            
            return buyers;
          }, {
            timeout: 10000, // 10 second timeout per batch
          });
          
          createdBuyers.push(...batchResults);
        } catch (batchError) {
          console.error(`Error processing batch:`, batchError);
          // Continue with next batch instead of failing completely
        }
      }
    }
    
    // Build response message
    let message = `Successfully imported ${createdBuyers.length} buyer leads.`;
    const issues = [];
    
    if (invalidRows.length > 0) {
      issues.push(`${invalidRows.length} rows had validation errors`);
    }
    
    if (duplicateRows.length > 0) {
      issues.push(`${duplicateRows.length} rows were duplicates`);
    }
    
    if (issues.length > 0) {
      message += ` ${issues.join(', ')}.`;
    }
    
    // Return response with both success and error information
    return NextResponse.json({
      success: true,
      created: createdBuyers.length,
      invalidRows: invalidRows.length > 0 ? invalidRows : undefined,
      duplicateRows: duplicateRows.length > 0 ? duplicateRows.map(r => ({
        index: r.index,
        existingLead: r.existingLead
      })) : undefined,
      message,
    });
  } catch (error) {
    console.error("Error importing buyers:", error);
    
    // Provide more specific error messages
    let errorMessage = "Failed to import buyers";
    if (error instanceof Error) {
      if (error.message.includes("Transaction")) {
        errorMessage = "Database transaction failed. Please try importing smaller batches.";
      } else if (error.message.includes("timeout")) {
        errorMessage = "Import timed out. Please try with fewer rows.";
      } else {
        errorMessage = `Import failed: ${error.message}`;
      }
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
