import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  guestsCount: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  bookingType: string;
  apartment: string;
  rooms: string;
  duration: number;
  startDate: number | null;
  endDate: number | null;
  paymentMethod: string;
  paymentType: string;
  pricePerDay: string;
  totalAmount: string;
  depositReceived: string;
  dateAdded: string;
  status?: string;
}

interface LeadsContextType {
  leads: Lead[];
  addLead: (lead: Omit<Lead, 'id' | 'dateAdded'>) => Promise<string>;
  updateLead: (id: string, lead: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  archiveLead: (id: string) => void;
  refreshLeads: () => void;
}

const LeadsContext = createContext<LeadsContextType | undefined>(undefined);

export function LeadsProvider({ children }: { children: React.ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([]);

  const fetchLeads = async () => {
    try {
      const response = await fetch('/api/leads');
      const data = await response.json();
      setLeads(data);
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const addLead = async (leadData: Omit<Lead, 'id' | 'dateAdded'>): Promise<string> => {
    const newLead: Lead = {
      ...leadData,
      id: `LD-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      dateAdded: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'Active'
    };
    
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead)
      });
      await fetchLeads();
      return newLead.id;
    } catch (error) {
      console.error('Failed to add lead:', error);
      return newLead.id;
    }
  };

  const updateLead = async (id: string, updatedData: Partial<Lead>) => {
    try {
      const leadToUpdate = leads.find(l => l.id === id);
      if (!leadToUpdate) return;
      await fetch(`/api/leads/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...leadToUpdate, ...updatedData })
      });
      await fetchLeads();
    } catch (error) {
      console.error('Failed to update lead:', error);
    }
  };

  const deleteLead = async (id: string) => {
    try {
      await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      await fetchLeads();
    } catch (error) {
      console.error('Failed to delete lead:', error);
    }
  };

  const archiveLead = async (id: string) => {
    updateLead(id, { status: 'Archived' });
  };

  return (
    <LeadsContext.Provider value={{ leads, addLead, updateLead, deleteLead, archiveLead, refreshLeads: fetchLeads }}>
      {children}
    </LeadsContext.Provider>
  );
}

export function useLeads() {
  const context = useContext(LeadsContext);
  if (!context) {
    throw new Error('useLeads must be used within a LeadsProvider');
  }
  return context;
}
