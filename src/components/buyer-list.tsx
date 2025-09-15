"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { SimpleButton } from "@/components/ui/simple-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { formatCurrency, formatDate, bhkMap, timelineMap } from "@/lib/utils";
import { StatusEnum } from "@/lib/validations";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Buyer {
  id: string;
  fullName: string;
  email: string | null;
  phone: string;
  city: string;
  propertyType: string;
  bhk: string | null;
  purpose: string;
  budgetMin: number | null;
  budgetMax: number | null;
  timeline: string;
  status: string;
  updatedAt: string;
  tags: string[];
  owner: {
    id: string;
    name: string | null;
    email: string | null;
  };
}

interface PaginationProps {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface BuyerListProps {
  buyers: Buyer[];
  pagination: PaginationProps;
}

export function BuyerList({ buyers, pagination }: BuyerListProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  // Create pagination URL
  const createPageURL = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", pageNumber.toString());
    return `?${params.toString()}`;
  };
  
  // Generate pagination items
  const generatePaginationItems = () => {
    const items = [];
    const { page, pages } = pagination;
    
    // Previous button
    items.push(
      <PaginationItem key="prev">
        <PaginationPrevious
          href={createPageURL(page > 1 ? page - 1 : 1)}
          disabled={page <= 1}
        />
      </PaginationItem>
    );
    
    // First page
    items.push(
      <PaginationItem key={1}>
        <PaginationLink href={createPageURL(1)} isActive={page === 1}>
          1
        </PaginationLink>
      </PaginationItem>
    );
    
    // Ellipsis if needed
    if (page > 3) {
      items.push(
        <PaginationItem key="ellipsis-1">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }
    
    // Pages around current
    for (
      let i = Math.max(2, page - 1);
      i <= Math.min(pages - 1, page + 1);
      i++
    ) {
      items.push(
        <PaginationItem key={i}>
          <PaginationLink href={createPageURL(i)} isActive={page === i}>
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }
    
    // Ellipsis if needed
    if (page < pages - 2) {
      items.push(
        <PaginationItem key="ellipsis-2">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }
    
    // Last page if not first
    if (pages > 1) {
      items.push(
        <PaginationItem key={pages}>
          <PaginationLink href={createPageURL(pages)} isActive={page === pages}>
            {pages}
          </PaginationLink>
        </PaginationItem>
      );
    }
    
    // Next button
    items.push(
      <PaginationItem key="next">
        <PaginationNext
          href={createPageURL(page < pages ? page + 1 : pages)}
          disabled={page >= pages}
        />
      </PaginationItem>
    );
    
    return items;
  };

  // Handle delete buyer
  const handleDelete = async (buyerId: string, buyerName: string) => {
    if (!confirm(`Are you sure you want to delete "${buyerName}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(buyerId);
    
    try {
      const response = await fetch(`/api/buyers/${buyerId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete buyer");
      }

      // Refresh the page to show updated list
      router.refresh();
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setDeletingId(null);
    }
  };

  // Handle status change
  const handleStatusChange = async (buyerId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/buyers/${buyerId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update status");
      }

      // Refresh the page to show updated status
      router.refresh();
    } catch (error) {
      alert((error as Error).message);
    }
  };
  
  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Property Type</TableHead>
              <TableHead>Budget</TableHead>
              <TableHead>Timeline</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {buyers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8">
                  No buyers found. Try adjusting your filters.
                </TableCell>
              </TableRow>
            ) : (
              buyers.map((buyer) => (
                <TableRow key={buyer.id}>
                  <TableCell className="font-medium">
                    <div>
                      <div>{buyer.fullName}</div>
                      {buyer.tags && buyer.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {buyer.tags.slice(0, 2).map((tag, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center rounded-full bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-600"
                            >
                              {tag}
                            </span>
                          ))}
                          {buyer.tags.length > 2 && (
                            <span className="text-xs text-gray-500">
                              +{buyer.tags.length - 2} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{buyer.phone}</TableCell>
                  <TableCell>{buyer.city}</TableCell>
                  <TableCell>
                    {buyer.propertyType}
                    {buyer.bhk && ` (${bhkMap[buyer.bhk as keyof typeof bhkMap]})`}
                  </TableCell>
                  <TableCell>
                    {buyer.budgetMin && buyer.budgetMax
                      ? `${formatCurrency(buyer.budgetMin)} - ${formatCurrency(buyer.budgetMax)}`
                      : buyer.budgetMin
                      ? `Min: ${formatCurrency(buyer.budgetMin)}`
                      : buyer.budgetMax
                      ? `Max: ${formatCurrency(buyer.budgetMax)}`
                      : "Not specified"}
                  </TableCell>
                  <TableCell>
                    {timelineMap[buyer.timeline as keyof typeof timelineMap]}
                  </TableCell>
                  <TableCell>
                    {(buyer.owner.id === session?.user?.id || session?.user?.isAdmin) ? (
                      <Select
                        value={buyer.status}
                        onValueChange={(value) => handleStatusChange(buyer.id, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(StatusEnum.enum).map((status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          buyer.status === "New"
                            ? "bg-blue-100 text-blue-800"
                            : buyer.status === "Qualified"
                            ? "bg-green-100 text-green-800"
                            : buyer.status === "Contacted"
                            ? "bg-yellow-100 text-yellow-800"
                            : buyer.status === "Visited"
                            ? "bg-purple-100 text-purple-800"
                            : buyer.status === "Negotiation"
                            ? "bg-orange-100 text-orange-800"
                            : buyer.status === "Converted"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {buyer.status}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(buyer.updatedAt)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <Link href={`/buyers/${buyer.id}`}>
                        <SimpleButton variant="outline" size="sm">
                          View / Edit
                        </SimpleButton>
                      </Link>
                      {(buyer.owner.id === session?.user?.id || session?.user?.isAdmin) && (
                        <SimpleButton
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(buyer.id, buyer.fullName)}
                          disabled={deletingId === buyer.id}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          {deletingId === buyer.id ? "Deleting..." : "Delete"}
                        </SimpleButton>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {pagination.pages > 1 && (
        <Pagination>
          <PaginationContent>{generatePaginationItems()}</PaginationContent>
        </Pagination>
      )}
      
      <div className="text-sm text-muted-foreground">
        Showing {buyers.length} of {pagination.total} results
      </div>
    </div>
  );
}
