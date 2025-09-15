import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buyerSchema } from "@/lib/validations";

type SessionUser = {
  id: string;
  isAdmin: boolean;
};

// GET /api/buyers/[id] - Get a single buyer
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { id } = await params;
    
    const buyer = await prisma.buyer.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        history: {
          orderBy: { changedAt: "desc" },
          take: 5,
          include: {
            changedBy: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });
    
    if (!buyer) {
      return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
    }
    
    return NextResponse.json(buyer);
  } catch (error) {
    console.error("Error fetching buyer:", error);
    return NextResponse.json(
      { error: "Failed to fetch buyer" },
      { status: 500 }
    );
  }
}

// PUT /api/buyers/[id] - Update a buyer
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { id } = await params;
    const json = await request.json();
    
    
    // For partial updates (like status changes), we need to validate only the provided fields
    // First, get the current buyer data to merge with the update
    const currentBuyer = await prisma.buyer.findUnique({
      where: { id },
      select: { 
        ownerId: true, 
        updatedAt: true,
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
    
    if (!currentBuyer) {
      return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
    }
    
    // Merge current data with update data
    const mergedData = { ...currentBuyer, ...json };
    
    // Convert updatedAt string to Date object if present
    if (mergedData.updatedAt && typeof mergedData.updatedAt === 'string') {
      mergedData.updatedAt = new Date(mergedData.updatedAt);
    }
    
    // Validate the merged data
    const result = buyerSchema.safeParse(mergedData);
    
    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid input", details: result.error.format() },
        { status: 400 }
      );
    }
    
    const data = result.data;
    
    // Check ownership
    const user = session.user as SessionUser;
    const isOwner = currentBuyer.ownerId === user.id;
    const isAdmin = user.isAdmin;
    
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "You can only edit your own leads" },
        { status: 403 }
      );
    }
    
    // Check for concurrency issues
    if (data.updatedAt && new Date(data.updatedAt) < currentBuyer.updatedAt) {
      return NextResponse.json(
        { error: "Record has been modified by another user. Please refresh and try again." },
        { status: 409 }
      );
    }
    
    // Find changed fields
    const changedFields: Record<string, { old: unknown; new: unknown }> = {};
    
    Object.keys(data).forEach((key) => {
      if (
        key !== "updatedAt" &&
        key !== "ownerId" &&
        JSON.stringify(currentBuyer[key as keyof typeof currentBuyer]) !==
          JSON.stringify(data[key as keyof typeof data])
      ) {
        changedFields[key] = {
          old: currentBuyer[key as keyof typeof currentBuyer],
          new: data[key as keyof typeof data],
        };
      }
    });
    
    // Update buyer
    const buyer = await prisma.buyer.update({
      where: { id },
      data: {
        ...data,
        tags: data.tags || [],
      },
    });
    
    // Create history entry if fields changed
    if (Object.keys(changedFields).length > 0) {
      await prisma.buyerHistory.create({
        data: {
          buyerId: buyer.id,
          changedById: user.id,
          diff: changedFields as any,
        },
      });
    }
    
    return NextResponse.json(buyer);
  } catch (error) {
    console.error("Error updating buyer:", error);
    return NextResponse.json(
      { error: "Failed to update buyer" },
      { status: 500 }
    );
  }
}

// DELETE /api/buyers/[id] - Delete a buyer
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { id } = await params;
    
    // Get the current buyer
    const buyer = await prisma.buyer.findUnique({
      where: { id },
      select: { ownerId: true },
    });
    
    if (!buyer) {
      return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
    }
    
    // Check ownership
    const user = session.user as SessionUser;
    const isOwner = buyer.ownerId === user.id;
    const isAdmin = user.isAdmin;
    
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "You can only delete your own leads" },
        { status: 403 }
      );
    }
    
    // Delete buyer (this will cascade delete history)
    await prisma.buyer.delete({
      where: { id },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting buyer:", error);
    return NextResponse.json(
      { error: "Failed to delete buyer" },
      { status: 500 }
    );
  }
}
