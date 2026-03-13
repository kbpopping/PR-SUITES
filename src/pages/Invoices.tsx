import React, { useState, useMemo, useEffect } from 'react';
import { Download, MoreVertical, Plus, Search, Filter, Trash2, Archive, Edit } from 'lucide-react';
import { cn } from '../lib/utils';
import { useInvoices, Invoice } from '../contexts/InvoicesContext';
import { CreateInvoiceModal } from '../components/CreateInvoiceModal';
import { InvoiceDetailsModal } from '../components/InvoiceDetailsModal';
import { ModifyInvoiceModal } from '../components/ModifyInvoiceModal';

export function Invoices() {
  const { invoices, deleteInvoice, archiveInvoice, updateInvoice } = useInvoices();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [invoiceToModify, setInvoiceToModify] = useState<Invoice | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Action Menu State
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = () => {
      if (activeMenuId) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [activeMenuId]);

  // Derived Stats
  const stats = useMemo(() => {
    const totalOutstanding = invoices.filter(i => i.status === 'Pending').reduce((acc, curr) => acc + curr.totalAmount, 0);
    const overdue = invoices.filter(i => i.status === 'Overdue').reduce((acc, curr) => acc + curr.totalAmount, 0);
    const paidThisMonth = invoices.filter(i => i.status === 'Paid').reduce((acc, curr) => acc + curr.totalAmount, 0); // Simplified for demo
    
    return [
      { name: 'Total Outstanding', value: `$${totalOutstanding.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}` },
      { name: 'Overdue', value: `$${overdue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}` },
      { name: 'Paid this Month', value: `$${paidThisMonth.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}` },
    ];
  }, [invoices]);

  // Filtered and Paginated Data
  const filteredInvoices = useMemo(() => {
    return invoices.filter(invoice => {
      const matchesSearch = invoice.guestName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            invoice.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || invoice.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, searchQuery, statusFilter]);

  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const paginatedInvoices = filteredInvoices.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleRowClick = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsDetailsModalOpen(true);
  };

  const handleActionClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteInvoice(id);
    setActiveMenuId(null);
  };

  const handleArchive = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    archiveInvoice(id);
    setActiveMenuId(null);
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Invoice ID,Guest,Property,Date,Amount,Status\n"
      + filteredInvoices.map(i => `${i.id},${i.guestName},Apt ${i.apartment},${i.dateCreated},${i.totalAmount},${i.status}`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "invoices_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-main-light">Invoices</h1>
          <p className="text-sm text-text-muted-light mt-1">Manage and track your billing</p>
        </div>
        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors w-fit"
        >
          <Plus className="w-4 h-4" /> Create Invoice
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-surface-light p-6 rounded-xl border border-border-light shadow-sm">
            <h3 className="text-text-muted-light text-sm font-medium">{stat.name}</h3>
            <p className="text-2xl font-bold text-text-main-light mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface-light rounded-xl border border-border-light shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border-light flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted-light" />
            <input 
              type="text" 
              placeholder="Search invoices..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary w-full sm:w-64 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 relative">
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={cn("flex items-center gap-2 px-3 py-2 border border-border-light rounded-lg text-sm font-medium hover:bg-bg-light transition-colors", statusFilter !== 'All' && "bg-primary/5 border-primary/20 text-primary")}
            >
              <Filter className="w-4 h-4" /> {statusFilter === 'All' ? 'Filter' : statusFilter}
            </button>
            
            {isFilterOpen && (
              <div className="absolute top-full mt-2 right-0 sm:right-auto w-48 bg-white border border-border-light rounded-xl shadow-lg z-10 py-2">
                {['All', 'Paid', 'Pending', 'Overdue', 'Archived'].map(status => (
                  <button
                    key={status}
                    onClick={() => { setStatusFilter(status); setIsFilterOpen(false); setCurrentPage(1); }}
                    className={cn("w-full text-left px-4 py-2 text-sm hover:bg-bg-light transition-colors", statusFilter === status && "font-bold text-primary")}
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}

            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-3 py-2 border border-border-light rounded-lg text-sm font-medium hover:bg-bg-light transition-colors"
            >
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-text-muted-light uppercase bg-bg-light/50">
              <tr>
                <th className="px-6 py-4 font-medium">Invoice ID</th>
                <th className="px-6 py-4 font-medium">Guest</th>
                <th className="px-6 py-4 font-medium">Property</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {paginatedInvoices.length > 0 ? paginatedInvoices.map((invoice) => (
                <tr 
                  key={invoice.id} 
                  onClick={() => handleRowClick(invoice)}
                  className="hover:bg-bg-light/50 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4 font-medium text-text-main-light">{invoice.id}</td>
                  <td className="px-6 py-4 text-text-main-light">{invoice.guestName}</td>
                  <td className="px-6 py-4 text-text-muted-light">Apt {invoice.apartment}</td>
                  <td className="px-6 py-4 text-text-muted-light">{invoice.dateCreated}</td>
                  <td className="px-6 py-4 font-medium text-text-main-light">${(invoice.totalAmount || 0).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium",
                      invoice.status === 'Paid' && "bg-green-100 text-green-700",
                      invoice.status === 'Pending' && "bg-yellow-100 text-yellow-700",
                      invoice.status === 'Overdue' && "bg-red-100 text-red-700",
                      invoice.status === 'Archived' && "bg-gray-100 text-gray-700"
                    )}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right relative">
                    <button 
                      onClick={(e) => handleActionClick(e, invoice.id)}
                      className="text-text-muted-light hover:text-text-main-light p-1 rounded-lg hover:bg-bg-light transition-colors"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    
                    {activeMenuId === invoice.id && (
                      <div 
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-8 top-10 w-40 bg-white border border-border-light rounded-xl shadow-lg z-20 py-1 overflow-hidden"
                      >
                        <button 
                          onClick={(e) => { e.stopPropagation(); setInvoiceToModify(invoice); setActiveMenuId(null); }}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-bg-light transition-colors flex items-center gap-2 text-text-main-light"
                        >
                          <Edit className="w-4 h-4" /> Modify
                        </button>
                        <div className="h-px bg-border-light my-1"></div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateInvoice(invoice.id, { status: 'Paid' }); setActiveMenuId(null); }}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-bg-light transition-colors text-green-600"
                        >
                          Mark as Paid
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateInvoice(invoice.id, { status: 'Pending' }); setActiveMenuId(null); }}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-bg-light transition-colors text-yellow-600"
                        >
                          Mark as Pending
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateInvoice(invoice.id, { status: 'Overdue' }); setActiveMenuId(null); }}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-bg-light transition-colors text-red-600"
                        >
                          Mark as Overdue
                        </button>
                        <div className="h-px bg-border-light my-1"></div>
                        <button 
                          onClick={(e) => handleArchive(e, invoice.id)}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-bg-light transition-colors flex items-center gap-2 text-text-main-light"
                        >
                          <Archive className="w-4 h-4" /> Archive
                        </button>
                        <button 
                          onClick={(e) => handleDelete(e, invoice.id)}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 transition-colors flex items-center gap-2 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-text-muted-light">
                    No invoices found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="p-4 border-t border-border-light flex items-center justify-between text-sm text-text-muted-light">
          <span>Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredInvoices.length)} to {Math.min(currentPage * itemsPerPage, filteredInvoices.length)} of {filteredInvoices.length} entries</span>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-border-light rounded-md hover:bg-bg-light disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button 
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={cn(
                  "px-3 py-1 border rounded-md transition-colors",
                  currentPage === i + 1 ? "border-primary bg-primary text-white" : "border-border-light hover:bg-bg-light"
                )}
              >
                {i + 1}
              </button>
            ))}
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-3 py-1 border border-border-light rounded-md hover:bg-bg-light disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <CreateInvoiceModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
      
      <InvoiceDetailsModal 
        invoice={selectedInvoice} 
        isOpen={isDetailsModalOpen} 
        onClose={() => setIsDetailsModalOpen(false)} 
      />

      <ModifyInvoiceModal 
        invoice={invoiceToModify} 
        isOpen={!!invoiceToModify} 
        onClose={() => setInvoiceToModify(null)} 
      />
    </div>
  );
}
