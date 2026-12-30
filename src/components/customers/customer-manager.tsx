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
          <h1 className="text-2xl font-bold tracking-tight text-[#F4F4F5]">
            Customers
          </h1>
          <p className="text-sm text-[#9CA3AF]">
            Manage your customer directory and view past bills.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          className="min-h-11 w-full bg-[#10B981] font-mono text-xs font-bold uppercase tracking-wider text-[#042F2E] hover:bg-[#34D399] sm:min-h-9 sm:w-auto"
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
          <div className="hidden overflow-hidden rounded-lg border border-white/12 bg-[#0C251E] md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-white/12 bg-[#061511] hover:bg-[#061511]">
                  <TableHead className="font-mono text-[11px] uppercase text-[#9CA3AF]">Customer Name</TableHead>
                  <TableHead className="font-mono text-[11px] uppercase text-[#9CA3AF]">Mobile Number</TableHead>
                  <TableHead className="text-right font-mono text-[11px] uppercase text-[#9CA3AF]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow
                    key={customer.id}
                    className="border-white/10 hover:bg-white/[0.03]"
                  >
                    <TableCell className="font-semibold text-[#F4F4F5]">
                      {customer.name}
                    </TableCell>
                    <TableCell className="font-mono text-[#9CA3AF] tabular-nums">
                      {customer.phone}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setHistoryCustomer(customer)}
                        >
                          <Receipt className="mr-1.5 size-3.5 text-[#9CA3AF]" />
                          View Bills
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEdit(customer)}
                        >
                          <Pencil className="mr-1.5 size-3.5 text-[#9CA3AF]" />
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
          <div className="space-y-2.5 md:hidden">
            {filteredCustomers.map((customer) => (
              <div key={customer.id} className="rounded-lg border border-white/12 bg-[#0C251E] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold text-[#F4F4F5]">
                      {customer.name}
                    </p>
                    <p className="font-mono text-sm text-[#9CA3AF] tabular-nums">
                      {customer.phone}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setHistoryCustomer(customer)}
                  >
                    <Receipt className="mr-1.5 size-3.5 text-[#9CA3AF]" />
                    View Bills
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleOpenEdit(customer)}
                  >
                    <Pencil className="mr-1.5 size-3.5 text-[#9CA3AF]" />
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
