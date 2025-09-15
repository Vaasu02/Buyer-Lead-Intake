import { Metadata } from "next";
import { BuyerForm } from "@/components/buyer-form";
import { SimpleButton } from "@/components/ui/simple-button";

export const metadata: Metadata = {
  title: "New Buyer - Buyer Lead Intake",
  description: "Create a new buyer lead",
};

export default function NewBuyerPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="border rounded-md bg-card text-card-foreground shadow-sm">
        <div className="flex flex-col space-y-1.5 p-6">
          <h3 className="text-2xl font-bold">Create New Buyer Lead</h3>
          <p className="text-sm text-muted-foreground">
            Fill out the form below to create a new buyer lead.
          </p>
        </div>
        <div className="p-6 pt-0">
          <BuyerForm />
        </div>
      </div>
    </div>
  );
}
