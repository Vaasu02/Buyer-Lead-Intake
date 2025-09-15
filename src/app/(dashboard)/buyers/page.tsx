import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BuyerList } from "@/components/buyer-list";
import { BuyerFilters } from "@/components/buyer-filters";
import { SimpleButton } from "@/components/ui/simple-button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { searchParamsSchema } from "@/lib/validations";

export const metadata: Metadata = {
  title: "Buyers - Buyer Lead Intake",
  description: "Manage your buyer leads",
};

interface BuyersPageProps {
  searchParams: {
    page?: string;
    city?: string;
    propertyType?: string;
    status?: string;
    timeline?: string;
    search?: string;
    sort?: string;
    order?: string;
  };
}

export default async function BuyersPage({ searchParams }: BuyersPageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect("/auth/signin");
  }
  
  // Await searchParams before using
  const params = await searchParams;
  
  // Parse and validate search params
  const { page, city, propertyType, status, timeline, search, sort, order } =
    searchParamsSchema.parse({
      page: params.page ? parseInt(params.page) : 1,
      city: params.city,
      propertyType: params.propertyType,
      status: params.status,
      timeline: params.timeline,
      search: params.search,
      sort: params.sort || "updatedAt",
      order: params.order || "desc",
    });
  
  // Build where clause
  const where: any = {};
  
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
  
  // Calculate pagination
  const limit = 10;
  const totalPages = Math.ceil(total / limit);
  const currentPage = page > totalPages ? 1 : page;
  
  // Get buyers with pagination
  const buyers = await prisma.buyer.findMany({
    where,
    orderBy: { [sort]: order },
    skip: (currentPage - 1) * limit,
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
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Buyer Leads</h1>
        <div className="flex items-center gap-4">
          <Link href="/buyers/import-export">
            <SimpleButton variant="outline">Import / Export</SimpleButton>
          </Link>
          <Link href="/buyers/new">
            <SimpleButton>Add New Lead</SimpleButton>
          </Link>
        </div>
      </div>
      
      <BuyerFilters />
      
      <BuyerList
        buyers={buyers}
        pagination={{
          total,
          page: currentPage,
          limit,
          pages: totalPages,
        }}
      />
    </div>
  );
}
