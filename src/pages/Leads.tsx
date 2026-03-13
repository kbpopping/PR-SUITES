import React, { useState } from 'react';
import { Search, Filter, MoreVertical, Mail, Phone, Calendar, Users, Home, CreditCard, X } from 'lucide-react';
import { useLeads, Lead } from '../contexts/LeadsContext';
import { cn } from '../lib/utils';

export function Leads() {
  const { leads } = useLeads();
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // Advanced Filters
  const [showFilters, setShowFilters] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterMinPrice, setFilterMinPrice] = useState('');
  const [filterMaxPrice, setFilterMaxPrice] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  // Filtered and Paginated Data
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.id.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = filterStatus === 'All' || lead.status === filterStatus;
    
    const price = parseFloat(lead.totalAmount || '0');
    const matchesMinPrice = filterMinPrice === '' || price >= parseFloat(filterMinPrice);
    const matchesMaxPrice = filterMaxPrice === '' || price <= parseFloat(filterMaxPrice);
    
    // Simple date filtering based on day of month for March 2026
    const startDay = filterStartDate ? parseInt(filterStartDate.split('-')[2]) : null;
    const endDay = filterEndDate ? parseInt(filterEndDate.split('-')[2]) : null;
    
    let matchesDate = true;
    if (startDay && lead.startDate) {
      matchesDate = matchesDate && lead.startDate >= startDay;
    }
    if (endDay && lead.endDate) {
      matchesDate = matchesDate && lead.endDate <= endDay;
    }

    return matchesSearch && matchesStatus && matchesMinPrice && matchesMaxPrice && matchesDate;
  });

  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const paginatedLeads = filteredLeads.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-main-light">Leads Management</h1>
          <p className="text-sm text-text-muted-light mt-1">View and manage booking leads and guest information</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted-light" />
            <input 
              type="text" 
              placeholder="Search leads..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-white border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn("p-2 border rounded-lg transition-colors", showFilters ? "bg-primary/10 border-primary/20 text-primary" : "bg-white border-border-light text-text-muted-light hover:text-text-main-light")}
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-white p-4 rounded-xl border border-border-light grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-text-muted-light mb-1">Status</label>
            <select 
              value={filterStatus} 
              onChange={e => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted-light mb-1">Min Price ($)</label>
            <input 
              type="number" 
              value={filterMinPrice} 
              onChange={e => setFilterMinPrice(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 bg-white border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted-light mb-1">Max Price ($)</label>
            <input 
              type="number" 
              value={filterMaxPrice} 
              onChange={e => setFilterMaxPrice(e.target.value)}
              placeholder="10000"
              className="w-full px-3 py-2 bg-white border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted-light mb-1">Date Range (March 2026)</label>
            <div className="flex items-center gap-2">
              <input 
                type="date" 
                value={filterStartDate} 
                onChange={e => setFilterStartDate(e.target.value)}
                min="2026-03-01"
                max="2026-03-31"
                className="w-full px-2 py-2 bg-white border border-border-light rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <span className="text-text-muted-light">-</span>
              <input 
                type="date" 
                value={filterEndDate} 
                onChange={e => setFilterEndDate(e.target.value)}
                min="2026-03-01"
                max="2026-03-31"
                className="w-full px-2 py-2 bg-white border border-border-light rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-border-light overflow-hidden flex flex-col">
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-light bg-bg-light/50">
                <th className="px-6 py-4 text-xs font-semibold text-text-muted-light uppercase tracking-wider">Lead Info</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted-light uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted-light uppercase tracking-wider">Booking Details</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted-light uppercase tracking-wider">Status & Price</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted-light uppercase tracking-wider">Date Added</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted-light uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {paginatedLeads.map((lead) => (
                <tr 
                  key={lead.id} 
                  className="hover:bg-bg-light/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedLead(lead)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {lead.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium text-text-main-light">{lead.name}</div>
                        <div className="text-xs text-text-muted-light">{lead.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="text-sm text-text-main-light flex items-center gap-2">
                        <Phone className="w-3 h-3 text-text-muted-light" /> {lead.phone}
                      </div>
                      <div className="text-sm text-text-muted-light flex items-center gap-2">
                        <Mail className="w-3 h-3 text-text-muted-light" /> {lead.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="text-sm text-text-main-light capitalize font-medium">
                        {lead.bookingType} • Apt {lead.apartment}
                      </div>
                      <div className="text-xs text-text-muted-light">
                        {lead.duration} days • {lead.rooms === '3' ? 'Full Apt' : `${lead.rooms} rooms`}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-medium inline-block",
                        lead.status === 'Active' && "bg-green-100 text-green-700",
                        lead.status === 'Pending' && "bg-yellow-100 text-yellow-700",
                        lead.status === 'Archived' && "bg-gray-100 text-gray-700"
                      )}>
                        {lead.status || 'Active'}
                      </span>
                      <div className="text-sm font-medium text-text-main-light">
                        ${lead.totalAmount || '0'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-muted-light">
                    {lead.dateAdded}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      className="p-2 text-text-muted-light hover:text-text-main-light rounded-lg hover:bg-bg-light transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              
              {paginatedLeads.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted-light">
                    No leads found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="p-4 border-t border-border-light flex items-center justify-between text-sm text-text-muted-light bg-bg-light/50">
          <span>Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredLeads.length)} to {Math.min(currentPage * itemsPerPage, filteredLeads.length)} of {filteredLeads.length} entries</span>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-border-light rounded-md hover:bg-white disabled:opacity-50 transition-colors bg-surface-light"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button 
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={cn(
                  "px-3 py-1 border rounded-md transition-colors",
                  currentPage === i + 1 ? "border-primary bg-primary text-white" : "border-border-light hover:bg-white bg-surface-light"
                )}
              >
                {i + 1}
              </button>
            ))}
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-3 py-1 border border-border-light rounded-md hover:bg-white disabled:opacity-50 transition-colors bg-surface-light"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Lead Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-light rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-border-light flex items-center justify-between shrink-0 bg-bg-light/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
                  {selectedLead.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text-main-light">{selectedLead.name}</h2>
                  <p className="text-sm text-text-muted-light">Lead ID: {selectedLead.id}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedLead(null)} 
                className="p-2 text-text-muted-light hover:bg-bg-light hover:text-text-main-light rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-8">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-text-main-light mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" /> Personal Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white p-4 rounded-xl border border-border-light">
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Full Name</div>
                    <div className="font-medium text-text-main-light">{selectedLead.name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Email Address</div>
                    <div className="font-medium text-text-main-light flex items-center gap-2">
                      <Mail className="w-4 h-4 text-text-muted-light" /> {selectedLead.email}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Phone Number</div>
                    <div className="font-medium text-text-main-light flex items-center gap-2">
                      <Phone className="w-4 h-4 text-text-muted-light" /> {selectedLead.phone}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Emergency Contact</div>
                    <div className="font-medium text-text-main-light">{selectedLead.emergencyContact}</div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Number of Guests</div>
                    <div className="font-medium text-text-main-light">{selectedLead.guestsCount}</div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Date Added</div>
                    <div className="font-medium text-text-main-light">{selectedLead.dateAdded}</div>
                  </div>
                </div>
              </div>

              {/* Booking Information */}
              <div>
                <h3 className="text-lg font-semibold text-text-main-light mb-4 flex items-center gap-2">
                  <Home className="w-5 h-5 text-primary" /> Booking Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white p-4 rounded-xl border border-border-light">
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Booking Type</div>
                    <div className="font-medium text-text-main-light capitalize inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
                      {selectedLead.bookingType}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Apartment</div>
                    <div className="font-medium text-text-main-light">Apartment {selectedLead.apartment}</div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Rooms</div>
                    <div className="font-medium text-text-main-light">
                      {selectedLead.rooms === '3' ? '3-Bedrooms (Full)' : `${selectedLead.rooms}-Bedroom${selectedLead.rooms === '1' ? '' : 's'}`}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Stay Duration</div>
                    <div className="font-medium text-text-main-light flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-text-muted-light" /> {selectedLead.duration} Days
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Start Date</div>
                    <div className="font-medium text-text-main-light">
                      {selectedLead.startDate ? `March ${selectedLead.startDate}, 2026` : 'Not Selected'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div>
                <h3 className="text-lg font-semibold text-text-main-light mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" /> Payment Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white p-4 rounded-xl border border-border-light">
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Payment Method</div>
                    <div className="font-medium text-text-main-light">{selectedLead.paymentMethod}</div>
                  </div>
                  <div>
                    <div className="text-sm text-text-muted-light mb-1">Booking Amount</div>
                    <div className="font-medium text-text-main-light text-lg text-green-600">${selectedLead.amount}</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-border-light flex justify-end shrink-0 bg-bg-light/50">
              <button 
                onClick={() => setSelectedLead(null)}
                className="px-6 py-2 bg-white border border-border-light text-text-main-light rounded-lg font-medium hover:bg-bg-light transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
