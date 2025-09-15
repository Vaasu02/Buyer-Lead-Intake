import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BuyerForm } from "@/components/buyer-form";
import { BuyerHistory } from "@/components/buyer-history";
import { SimpleButton } from "@/components/ui/simple-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata: Metadata = {
  title: "Edit Buyer - Buyer Lead Intake",
  description: "Edit buyer lead details",
};

interface EditBuyerPageProps {
  params: {
    id: string;
  };
}

export default async function EditBuyerPage({ params }: EditBuyerPageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect("/auth/signin");
  }
  
  // Await params before using
  const { id } = await params;
  
  const buyer = await prisma.buyer.findUnique({
    where: { id },
    include: {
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
    notFound();
  }
  
  // Check if user is owner or admin
  const isOwner = buyer.ownerId === session.user.id;
  const isAdmin = session.user.isAdmin;
  
  if (!isOwner && !isAdmin) {
    redirect("/buyers");
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      <Tabs defaultValue="details">
        <TabsList className="mb-4">
          <TabsTrigger value="details">Buyer Details</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        
        <TabsContent value="details">
          <div className="border rounded-md bg-card text-card-foreground shadow-sm">
            <div className="flex flex-col space-y-1.5 p-6">
              <h3 className="text-2xl font-bold">Edit Buyer Lead</h3>
              <p className="text-sm text-muted-foreground">
                Update the buyer lead details.
              </p>
            </div>
            <div className="p-6 pt-0">
              <BuyerForm
                defaultValues={{
                  ...buyer,
                  updatedAt: buyer.updatedAt,
                }}
                isEditing={true}
                buyerId={buyer.id}
              />
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="history">
          <div className="border rounded-md bg-card text-card-foreground shadow-sm">
            <div className="flex flex-col space-y-1.5 p-6">
              <h3 className="text-2xl font-bold">Buyer History</h3>
              <p className="text-sm text-muted-foreground">
                View the history of changes for this buyer lead.
              </p>
            </div>
            <div className="p-6 pt-0">
              <BuyerHistory history={buyer.history} />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
