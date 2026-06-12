"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { createCustomer } from "@/lib/customer-api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateCustomerForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const createCustomerMutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ["customers"],
      });

      toast.success(response.message || "Customer created successfully");
      router.push("/customers");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createCustomerMutation.mutate({
      fullName,
      phone,
      email: email || undefined,
      address: address || undefined,
      notes: notes || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-neutral-800">
            Full name
          </Label>

          <Input
            id="fullName"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Marcus Mdluli"
            required
            className="h-11 border-neutral-300 bg-white text-neutral-950"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-neutral-800">
            Phone number
          </Label>

          <Input
            id="phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="0712345678"
            required
            className="h-11 border-neutral-300 bg-white text-neutral-950"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-neutral-800">
            Email address
          </Label>

          <Input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="customer@example.com"
            className="h-11 border-neutral-300 bg-white text-neutral-950"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address" className="text-neutral-800">
            Address
          </Label>

          <Input
            id="address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Johannesburg"
            className="h-11 border-neutral-300 bg-white text-neutral-950"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes" className="text-neutral-800">
          Notes
        </Label>

        <textarea
          id="notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Customer preferences, special instructions, or reminders."
          className="min-h-32 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-950 shadow-sm outline-none placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-950"
        />
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/customers")}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={createCustomerMutation.isPending}
          className="bg-neutral-950 text-white hover:bg-neutral-800"
        >
          {createCustomerMutation.isPending
            ? "Creating customer..."
            : "Create customer"}
        </Button>
      </div>
    </form>
  );
}
