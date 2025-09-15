import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buyerSchema } from "@/lib/validations";
import { Prisma } from "@prisma/client";

// Rate limiting
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 10; // 10 requests per minute

const ipRequests = new Map<string, { count: number; timestamp: number }>();

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const requestData = ipRequests.get(ip) || { count: 0, timestamp: now };
  
  // Reset if window has passed
  if (now - requestData.timestamp > RATE_LIMIT_WINDOW) {
    requestData.count = 1;
    requestData.timestamp = now;
  } else {
    requestData.count += 1;
  }
  
  ipRequests.set(ip, requestData);
  return requestData.count <= RATE_LIMIT_MAX;
}

// GET /api/buyers - List buyers with pagination and filters
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { searchParams } = request.nextUrl;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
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
    
    // Get total count
    const total = await prisma.buyer.count({ where });
    
    // Get buyers with pagination
    const buyers = await prisma.buyer.findMany({
      where,
      orderBy: { [sort]: order },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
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
      tags: true,
      updatedAt: true,
      owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
    
    return NextResponse.json({
      buyers,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching buyers:", error);
    return NextResponse.json(
      { error: "Failed to fetch buyers" },
      { status: 500 }
    );
  }
}

// POST /api/buyers - Create a new buyer
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    // Rate limiting
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    if (!rateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests, please try again later" },
        { status: 429 }
      );
    }
    
    const json = await request.json();
    
    // Validate input
    const result = buyerSchema.safeParse(json);
    
    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid input", details: result.error.format() },
        { status: 400 }
      );
    }
    
    const data = result.data;
    
    // Check for duplicates
    const existingBuyer = await prisma.buyer.findFirst({
      where: {
        OR: [
          { email: data.email || "" },
          { phone: data.phone }
        ]
      },
      select: { id: true, fullName: true, email: true, phone: true }
    });

    if (existingBuyer) {
      return NextResponse.json(
        { 
          error: "A buyer with this email or phone number already exists",
          duplicate: {
            id: existingBuyer.id,
            fullName: existingBuyer.fullName,
            email: existingBuyer.email,
            phone: existingBuyer.phone
          }
        },
        { status: 409 }
      );
    }
    
    // Create buyer
    const buyer = await prisma.buyer.create({
      data: {
        ...data,
        tags: data.tags || [],
        ownerId: session.user.id,
      },
    });
    
    // Create history entry
    await prisma.buyerHistory.create({
      data: {
        buyerId: buyer.id,
        changedById: session.user.id,
        diff: {
          action: "create",
          fields: Object.keys(data),
        },
      },
    });
    
    return NextResponse.json(buyer, { status: 201 });
  } catch (error) {
    console.error("Error creating buyer:", error);
    return NextResponse.json(
      { error: "Failed to create buyer" },
      { status: 500 }
    );
  }
}
