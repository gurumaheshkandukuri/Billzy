"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Receipt, Search, Users } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageTransition } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Customer } from "@/types/database";
import { CustomerFormDialog } from "./customer-form-dialog";
import { CustomerHistoryDialog } from "./customer-history-dialog";

interface CustomerManagerProps {
  initialCustomers: Customer[];
}

export function CustomerManager({ initialCustomers }: CustomerManagerProps) {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [prevInitialCustomers, setPrevInitialCustomers] =
    useState<Customer[]>(initialCustomers);
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);

  if (initialCustomers !== prevInitialCustomers) {
    setPrevInitialCustomers(initialCustomers);
    setCustomers(initialCustomers);
  }

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) ||
        customer.phone.toLowerCase().includes(query)
    );
  }, [customers, searchQuery]);

  function handleOpenCreate() {
    setEditingCustomer(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(customer: Customer) {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  }

  function handleSaved(savedCustomer: Customer, isEdit: boolean) {
    setCustomers((prev) => {
      if (isEdit) {
        return prev.map((item) =>
          item.id === savedCustomer.id ? savedCustomer : item
        );
      }
      return [savedCustomer, ...prev];
    });
  }

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Customers
          </h1>
          <p className="text-sm text-[#52525B]">
            Manage your customer directory and view past bills.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          className="min-h-11 w-full bg-[#0F4C3A] font-semibold text-white hover:bg-[#0B3B2D] sm:min-h-9 sm:w-auto"
        >
          <Plus className="mr-2 size-4" />
          Add Customer
        </Button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by customer name or mobile number..."
          className="pl-9"
          aria-label="Search customers"
        />
      </div>

      {customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers yet"
          description="Add your first customer to speed up billing and track their purchase history."
          action={
            <Button onClick={handleOpenCreate}>
              <Plus className="mr-2 size-4" />
              Add Customer
            </Button>
          }
        />
      ) : filteredCustomers.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching customers"
          description="Try a different name or mobile number."
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-xl border border-[#E4E4E0] bg-white md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-[#E4E4E0] bg-zinc-50/70 hover:bg-zinc-50/70">
                  <TableHead className="text-[#52525B]">Customer Name</TableHead>
                  <TableHead className="text-[#52525B]">Mobile Number</TableHead>
                  <TableHead className="text-right text-[#52525B]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow
                    key={customer.id}
                    className="border-[#E4E4E0] hover:bg-zinc-50"
                  >
                    <TableCell className="font-medium text-[#111827]">
                      {customer.name}
                    </TableCell>
                    <TableCell className="font-mono text-[#52525B] tabular-nums">
                      {customer.phone}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setHistoryCustomer(customer)}
                          className="border-[#E4E4E0] bg-white text-[#111827] hover:bg-zinc-50"
                        >
                          <Receipt className="mr-1.5 size-3.5 text-[#52525B]" />
                          View Bills
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEdit(customer)}
                          className="border-[#E4E4E0] bg-white text-[#111827] hover:bg-zinc-50"
                        >
                          <Pencil className="mr-1.5 size-3.5 text-[#52525B]" />
                          Edit
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-[#E4E4E0] rounded-xl border border-[#E4E4E0] bg-white md:hidden">
            {filteredCustomers.map((customer) => (
              <div key={customer.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold text-[#111827]">
                      {customer.name}
                    </p>
                    <p className="font-mono text-sm text-[#52525B] tabular-nums">
                      {customer.phone}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-[#E4E4E0] bg-white text-[#111827] hover:bg-zinc-50"
                    onClick={() => setHistoryCustomer(customer)}
                  >
                    <Receipt className="mr-1.5 size-3.5 text-[#52525B]" />
                    View Bills
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-[#E4E4E0] bg-white text-[#111827] hover:bg-zinc-50"
                    onClick={() => handleOpenEdit(customer)}
                  >
                    <Pencil className="mr-1.5 size-3.5 text-[#52525B]" />
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <CustomerFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        customer={editingCustomer}
        onSaved={handleSaved}
      />

      <CustomerHistoryDialog
        open={Boolean(historyCustomer)}
        onOpenChange={(open) => {
          if (!open) setHistoryCustomer(null);
        }}
        customer={historyCustomer}
      />
    </PageTransition>
  );
}
