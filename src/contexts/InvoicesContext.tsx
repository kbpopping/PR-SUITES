import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Invoice {
  id: string;
  leadId?: string;
  guestName: string;
  email: string;
  phone: string;
  apartment: string;
  rooms: string;
  checkIn: string;
  checkOut: string;
  duration: number;
  pricePerDay: number;
  subtotal: number;
  discount: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  amountPaid?: number;
  balanceDue?: number;
  status: 'Paid' | 'Pending' | 'Overdue' | 'Archived';
  dateCreated: string;
}

interface InvoicesContextType {
  invoices: Invoice[];
  addInvoice: (invoice: Omit<Invoice, 'id' | 'dateCreated'>) => void;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  archiveInvoice: (id: string) => void;
  refreshInvoices: () => void;
}

const InvoicesContext = createContext<InvoicesContextType | undefined>(undefined);

export function InvoicesProvider({ children }: { children: React.ReactNode }) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const fetchInvoices = async () => {
    try {
      const response = await fetch('/api/invoices');
      const data = await response.json();
      setInvoices(data);
    } catch (error) {
      console.error('Failed to fetch invoices:', error);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const addInvoice = async (invoiceData: Omit<Invoice, 'id' | 'dateCreated'>) => {
    const newInvoice: Invoice = {
      ...invoiceData,
      id: `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      dateCreated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInvoice)
      });
      if (!res.ok) {
        const text = await res.text();
        console.error('Failed to add invoice:', text);
      }
      await fetchInvoices();
    } catch (error) {
      console.error('Failed to add invoice:', error);
    }
  };

  const updateInvoice = async (id: string, data: Partial<Invoice>) => {
    try {
      const invoiceToUpdate = invoices.find(inv => inv.id === id);
      if (!invoiceToUpdate) return;
      await fetch(`/api/invoices/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...invoiceToUpdate, ...data })
      });
      await fetchInvoices();
    } catch (error) {
      console.error('Failed to update invoice:', error);
    }
  };

  const deleteInvoice = async (id: string) => {
    try {
      await fetch(`/api/invoices/${id}`, { method: 'DELETE' });
      await fetchInvoices();
    } catch (error) {
      console.error('Failed to delete invoice:', error);
    }
  };

  const archiveInvoice = async (id: string) => {
    updateInvoice(id, { status: 'Archived' });
  };

  return (
    <InvoicesContext.Provider value={{ invoices, addInvoice, updateInvoice, deleteInvoice, archiveInvoice, refreshInvoices: fetchInvoices }}>
      {children}
    </InvoicesContext.Provider>
  );
}

export function useInvoices() {
  const context = useContext(InvoicesContext);
  if (!context) {
    throw new Error('useInvoices must be used within an InvoicesProvider');
  }
  return context;
}
