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
          <p className="text-sm text-slate-600">
            Manage your customer directory and view past bills.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          className="min-h-11 w-full rounded-full bg-[#0F4C3A] px-6 font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,76,58,0.45)] transition-all hover:bg-[#0B3A2C] active:scale-[0.97] sm:w-auto"
        >
          <Plus className="mr-2 size-4" />
          Add Customer
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <Input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by customer name or mobile number..."
          className="soft-pill-input h-11 pr-4 pl-10 text-sm"
          aria-label="Search customers"
        />
      </div>

      {customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers yet"
          description="Add your first customer to speed up billing and track their purchase history."
          action={
            <Button
              onClick={handleOpenCreate}
              className="min-h-11 rounded-full bg-emerald-50 px-6 font-semibold text-[#0F4C3A] ring-1 ring-emerald-500/15 hover:bg-emerald-100 active:scale-[0.97]"
            >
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
          <div className="soft-card hidden overflow-hidden rounded-[24px] md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">Customer Name</TableHead>
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">Mobile Number</TableHead>
                  <TableHead className="text-right font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow
                    key={customer.id}
                    className="border-slate-100 hover:bg-slate-50/80"
                  >
                    <TableCell className="font-semibold text-[#111827]">
                      {customer.name}
                    </TableCell>
                    <TableCell className="font-mono text-slate-600 tabular-nums">
                      {customer.phone}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-full bg-white transition-transform active:scale-[0.97]"
                          onClick={() => setHistoryCustomer(customer)}
                        >
                          <Receipt className="mr-1.5 size-3.5 text-slate-500" />
                          View Bills
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-full bg-white transition-transform active:scale-[0.97]"
                          onClick={() => handleOpenEdit(customer)}
                        >
                          <Pencil className="mr-1.5 size-3.5 text-slate-500" />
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
          <div className="space-y-3 md:hidden">
            {filteredCustomers.map((customer) => (
              <div key={customer.id} className="soft-card rounded-[24px] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold text-[#111827]">
                      {customer.name}
                    </p>
                    <p className="font-mono text-sm text-slate-600 tabular-nums">
                      {customer.phone}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-11 flex-1 rounded-full bg-white transition-transform active:scale-[0.97]"
                    onClick={() => setHistoryCustomer(customer)}
                  >
                    <Receipt className="mr-1.5 size-3.5 text-slate-500" />
                    View Bills
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-11 flex-1 rounded-full bg-white transition-transform active:scale-[0.97]"
                    onClick={() => handleOpenEdit(customer)}
                  >
                    <Pencil className="mr-1.5 size-3.5 text-slate-500" />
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
