import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Prisma } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/buyers/export - Export buyers to CSV
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { searchParams } = request.nextUrl;
    const city = searchParams.get("city");
    const propertyType = searchParams.get("propertyType");
    const status = searchParams.get("status");
    const timeline = searchParams.get("timeline");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "updatedAt";
    const order = searchParams.get("order") || "desc";
    
    // Build where clause
    const where: Prisma.BuyerWhereInput = {};
    
    if (city) where.city = city;
    if (propertyType) where.propertyType = propertyType;
    if (status) where.status = status;
    if (timeline) where.timeline = timeline;
    
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { notes: { contains: search, mode: "insensitive" } },
      ];
    }
    
    // Get buyers with filters
    const buyers = await prisma.buyer.findMany({
      where,
      orderBy: { [sort]: order },
      select: {
        fullName: true,
        email: true,
        phone: true,
        city: true,
        propertyType: true,
        bhk: true,
        purpose: true,
        budgetMin: true,
        budgetMax: true,
        timeline: true,
        source: true,
        status: true,
        notes: true,
        tags: true,
      },
    });
    
    // Transform buyers for CSV export
    const exportData = buyers.map((buyer) => ({
      ...buyer,
      tags: buyer.tags.join(", "),
    }));
    
    return NextResponse.json(exportData);
  } catch (error) {
    console.error("Error exporting buyers:", error);
    return NextResponse.json(
      { error: "Failed to export buyers" },
      { status: 500 }
    );
  }
}
