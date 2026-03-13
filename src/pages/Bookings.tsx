import React, { useState } from 'react';
import { Search, Filter, Download, MoreVertical, Plus, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useBookingModal } from '../contexts/BookingContext';
import { useLeads, Lead } from '../contexts/LeadsContext';
import { ModifyBookingModal } from '../components/ModifyBookingModal';

export function Bookings() {
  const { openModal } = useBookingModal();
  const { leads, deleteLead, archiveLead } = useLeads();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  
  // Advanced Filters
  const [showFilters, setShowFilters] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterMinPrice, setFilterMinPrice] = useState('');
  const [filterMaxPrice, setFilterMaxPrice] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  const [selectedBooking, setSelectedBooking] = useState<Lead | null>(null);
  const [bookingToModify, setBookingToModify] = useState<Lead | null>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);

  const filteredBookings = leads.filter(lead => {
    if (lead.status === 'Archived') return false;
    
    const matchesSearch = lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.apartment.toLowerCase().includes(searchQuery.toLowerCase());
      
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

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const paginatedBookings = filteredBookings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleExport = () => {
    const csvContent = [
      ['Booking ID', 'Guest', 'Property', 'Check In', 'Check Out', 'Amount', 'Status'],
      ...filteredBookings.map(b => [
        b.id,
        b.name,
        `Apt ${b.apartment}`,
        b.startDate ? `Mar ${b.startDate}, 2026` : 'N/A',
        b.endDate ? `Mar ${b.endDate}, 2026` : 'N/A',
        `$${b.totalAmount}`,
        b.status || 'Active'
      ])
    ].map(e => e.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "bookings.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-main-light">Bookings</h1>
          <p className="text-sm text-text-muted-light mt-1">Manage all your property reservations</p>
        </div>
        <button 
          onClick={openModal}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors w-fit"
        >
          <Plus className="w-4 h-4" /> New Booking
        </button>
      </div>

      <div className="bg-surface-light rounded-xl border border-border-light shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border-light flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted-light" />
            <input 
              type="text" 
              placeholder="Search bookings..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="pl-9 pr-4 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary w-full sm:w-64 transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={cn("flex items-center gap-2 px-3 py-2 border rounded-lg text-sm font-medium transition-colors", showFilters ? "bg-primary/10 border-primary/20 text-primary" : "border-border-light hover:bg-bg-light")}
            >
              <Filter className="w-4 h-4" /> Filter
            </button>
            <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 border border-border-light rounded-lg text-sm font-medium hover:bg-bg-light transition-colors">
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>
        
        {showFilters && (
          <div className="p-4 border-b border-border-light bg-bg-light/30 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-muted-light mb-1">Status</label>
              <select 
                value={filterStatus} 
                onChange={e => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="All">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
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
        
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-text-muted-light uppercase bg-bg-light/50">
              <tr>
                <th className="px-6 py-4 font-medium">Booking ID</th>
                <th className="px-6 py-4 font-medium">Guest</th>
                <th className="px-6 py-4 font-medium">Property</th>
                <th className="px-6 py-4 font-medium">Check In</th>
                <th className="px-6 py-4 font-medium">Check Out</th>
                <th className="px-6 py-4 font-medium">Amount Paid</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {paginatedBookings.map((booking) => (
                <tr 
                  key={booking.id} 
                  className="hover:bg-bg-light/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedBooking(booking)}
                >
                  <td className="px-6 py-4 font-medium text-text-main-light">{booking.id}</td>
                  <td className="px-6 py-4 text-text-main-light">{booking.name}</td>
                  <td className="px-6 py-4 text-text-muted-light">Apt {booking.apartment}</td>
                  <td className="px-6 py-4 text-text-muted-light">{booking.startDate ? `Mar ${booking.startDate}, 2026` : 'N/A'}</td>
                  <td className="px-6 py-4 text-text-muted-light">{booking.endDate ? `Mar ${booking.endDate}, 2026` : 'N/A'}</td>
                  <td className="px-6 py-4 font-medium text-text-main-light">${booking.depositReceived || booking.totalAmount || '0'}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium",
                      booking.status === 'Active' && "bg-green-100 text-green-700",
                      booking.status === 'Pending' && "bg-yellow-100 text-yellow-700",
                      booking.status === 'Archived' && "bg-gray-100 text-gray-700"
                    )}>
                      {booking.status || 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right relative">
                    <button 
                      className="text-text-muted-light hover:text-text-main-light p-1 rounded-lg hover:bg-bg-light transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActionMenuOpen(actionMenuOpen === booking.id ? null : booking.id);
                      }}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    {actionMenuOpen === booking.id && (
                      <div className="absolute right-6 top-10 w-32 bg-white rounded-lg shadow-lg border border-border-light py-1 z-10">
                        <button 
                          className="w-full text-left px-4 py-2 text-sm text-text-main-light hover:bg-bg-light"
                          onClick={(e) => { e.stopPropagation(); setBookingToModify(booking); setActionMenuOpen(null); }}
                        >
                          Modify
                        </button>
                        <button 
                          className="w-full text-left px-4 py-2 text-sm text-yellow-600 hover:bg-yellow-50"
                          onClick={(e) => { e.stopPropagation(); archiveLead(booking.id); setActionMenuOpen(null); }}
                        >
                          Archive
                        </button>
                        <button 
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                          onClick={(e) => { e.stopPropagation(); deleteLead(booking.id); setActionMenuOpen(null); }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {paginatedBookings.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-text-muted-light">
                    No bookings found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-border-light flex items-center justify-between text-sm text-text-muted-light">
          <span>Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredBookings.length)} to {Math.min(currentPage * itemsPerPage, filteredBookings.length)} of {filteredBookings.length} entries</span>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-border-light rounded-md hover:bg-bg-light disabled:opacity-50"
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
              className="px-3 py-1 border border-border-light rounded-md hover:bg-bg-light disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-light rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] print-section">
            <div className="p-6 border-b border-border-light flex items-center justify-between shrink-0 print:hidden">
              <h2 className="text-xl font-bold text-text-main-light">Booking Details</h2>
              <button onClick={() => setSelectedBooking(null)} className="p-2 text-text-muted-light hover:bg-bg-light rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="hidden print:block p-6 border-b border-border-light text-center">
              <h1 className="text-2xl font-bold text-text-main-light">Booking Confirmation</h1>
              <p className="text-text-muted-light mt-1">Booking ID: {selectedBooking.id}</p>
            </div>
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold text-text-main-light mb-3 uppercase tracking-wider">Guest Info</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-text-muted-light">Name:</span> <span className="font-medium">{selectedBooking.name}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted-light">Email:</span> <span className="font-medium">{selectedBooking.email}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted-light">Phone:</span> <span className="font-medium">{selectedBooking.phone}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted-light">Guests:</span> <span className="font-medium">{selectedBooking.guestsCount}</span></div>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-text-main-light mb-3 uppercase tracking-wider">Booking Info</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-text-muted-light">Type:</span> <span className="font-medium capitalize">{selectedBooking.bookingType}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted-light">Apartment:</span> <span className="font-medium">Apt {selectedBooking.apartment}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted-light">Check-in:</span> <span className="font-medium">{selectedBooking.startDate ? `Mar ${selectedBooking.startDate}, 2026` : 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="text-text-muted-light">Check-out:</span> <span className="font-medium">{selectedBooking.endDate ? `Mar ${selectedBooking.endDate}, 2026` : 'N/A'}</span></div>
                  </div>
                </div>
              </div>
              <div className="h-px bg-border-light w-full"></div>
              <div>
                <h3 className="text-sm font-bold text-text-main-light mb-3 uppercase tracking-wider">Payment Info</h3>
                <div className="space-y-2 text-sm max-w-xs">
                  <div className="flex justify-between"><span className="text-text-muted-light">Method:</span> <span className="font-medium">{selectedBooking.paymentMethod}</span></div>
                  <div className="flex justify-between"><span className="text-text-muted-light">Type:</span> <span className="font-medium capitalize">{selectedBooking.paymentType}</span></div>
                  <div className="flex justify-between"><span className="text-text-muted-light">Price/Day:</span> <span className="font-medium">${selectedBooking.pricePerDay}</span></div>
                  <div className="flex justify-between"><span className="text-text-muted-light">Total Amount:</span> <span className="font-bold">${selectedBooking.totalAmount}</span></div>
                  <div className="flex justify-between"><span className="text-text-muted-light">Deposit:</span> <span className="font-bold text-green-600">${selectedBooking.depositReceived}</span></div>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-border-light flex justify-between shrink-0 bg-bg-light/50 print:hidden">
              <button 
                onClick={() => window.print()}
                className="px-6 py-2 bg-white border border-border-light text-text-main-light rounded-lg text-sm font-medium hover:bg-bg-light transition-colors"
              >
                Print Confirmation
              </button>
              <button 
                onClick={() => setSelectedBooking(null)}
                className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ModifyBookingModal 
        booking={bookingToModify} 
        isOpen={!!bookingToModify} 
        onClose={() => setBookingToModify(null)} 
      />
    </div>
  );
}
