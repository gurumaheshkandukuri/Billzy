"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createCustomerAction,
  updateCustomerAction,
} from "@/lib/actions/customers";
import { customerSchema } from "@/lib/validators";
import type { Customer } from "@/types/database";

interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
  onSaved: (customer: Customer, isEdit: boolean) => void;
}

interface CustomerFormFieldsProps {
  customer?: Customer | null;
  onOpenChange: (open: boolean) => void;
  onSaved: (customer: Customer, isEdit: boolean) => void;
}

function CustomerFormFields({
  customer,
  onOpenChange,
  onSaved,
}: CustomerFormFieldsProps) {
  const isEdit = Boolean(customer);
  const [name, setName] = useState(customer?.name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const parsed = customerSchema.safeParse({ name, phone });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid customer details");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = customer
        ? await updateCustomerAction(customer.id, parsed.data)
        : await createCustomerAction(parsed.data);

      if (!result.success) {
        setError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success(
        isEdit ? "Customer updated successfully." : "Customer added successfully."
      );
      onSaved(result.customer, isEdit);
      onOpenChange(false);
    } catch {
      const fallbackError = "Something went wrong. Please try again.";
      setError(fallbackError);
      toast.error(fallbackError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="customer-name">Customer Name</Label>
        <Input
          id="customer-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ramesh Kumar"
          autoComplete="name"
          disabled={isSubmitting}
          required
          className="h-11 rounded-2xl bg-slate-50/70 focus-visible:bg-white"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="customer-phone">Mobile Number</Label>
        <Input
          id="customer-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="e.g. 9876543210"
          autoComplete="tel"
          disabled={isSubmitting}
          required
          className="h-11 rounded-2xl bg-slate-50/70 focus-visible:bg-white"
        />
      </div>

      {error ? (
        <p className="text-sm font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <DialogFooter className="gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isSubmitting}
          className="min-h-11 rounded-full border-slate-200 px-5 transition-transform active:scale-[0.97]"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="min-h-11 rounded-full bg-[#0F4C3A] px-6 font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,76,58,0.45)] transition-all hover:bg-[#0B3A2C] active:scale-[0.97]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Saving...
            </>
          ) : isEdit ? (
            "Save Changes"
          ) : (
            "Add Customer"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function CustomerFormDialog({
  open,
  onOpenChange,
  customer,
  onSaved,
}: CustomerFormDialogProps) {
  const isEdit = Boolean(customer);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[28px] border border-white/90 bg-white shadow-[0_24px_56px_-18px_rgba(15,23,42,0.18)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-bold text-[#111827]">{isEdit ? "Edit Customer" : "Add Customer"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update customer name or mobile number."
              : "Add a new customer to quickly select them while billing."}
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <CustomerFormFields
            key={customer?.id ?? "new"}
            customer={customer}
            onOpenChange={onOpenChange}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
