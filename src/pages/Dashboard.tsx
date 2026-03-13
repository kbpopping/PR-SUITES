import React from 'react';
import { 
  TrendingUp, 
  Users, 
  CalendarCheck, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { cn } from '../lib/utils';

const stats = [
  { name: 'Total Revenue', value: '$45,231.89', change: '+20.1%', trend: 'up', icon: DollarSign },
  { name: 'Bookings', value: '356', change: '+12.5%', trend: 'up', icon: CalendarCheck },
  { name: 'Occupancy Rate', value: '84%', change: '-2.4%', trend: 'down', icon: TrendingUp },
  { name: 'Active Guests', value: '42', change: '+4.3%', trend: 'up', icon: Users },
];

const revenueData = [
  { name: 'Jan', value: 4000 },
  { name: 'Feb', value: 3000 },
  { name: 'Mar', value: 5000 },
  { name: 'Apr', value: 4500 },
  { name: 'May', value: 6000 },
  { name: 'Jun', value: 5500 },
  { name: 'Jul', value: 7000 },
];

const recentBookings = [
  { id: 'BK-1234', guest: 'Sarah Connor', property: 'Suite 402', dates: 'Oct 12 - Oct 15', status: 'Confirmed', amount: '$450' },
  { id: 'BK-1235', guest: 'John Smith', property: 'Villa 1', dates: 'Oct 14 - Oct 20', status: 'Pending', amount: '$1,200' },
  { id: 'BK-1236', guest: 'Emma Watson', property: 'Suite 201', dates: 'Oct 15 - Oct 18', status: 'Confirmed', amount: '$380' },
  { id: 'BK-1237', guest: 'Michael Brown', property: 'Penthouse', dates: 'Oct 18 - Oct 25', status: 'Cancelled', amount: '$2,500' },
];

export function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-main-light">Dashboard Overview</h1>
          <p className="text-sm text-text-muted-light mt-1">Welcome back, here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="bg-surface-light border border-border-light rounded-lg px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20">
            <option>7 days</option>
            <option>14 days</option>
            <option>30 days</option>
            <option>3 months</option>
            <option>1 year</option>
          </select>
          <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            Download Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-surface-light p-6 rounded-xl border border-border-light shadow-sm">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-primary" />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-sm font-medium",
                stat.trend === 'up' ? "text-green-600" : "text-red-600"
              )}>
                {stat.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                {stat.change}
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-text-muted-light text-sm font-medium">{stat.name}</h3>
              <p className="text-2xl font-bold text-text-main-light mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-surface-light p-6 rounded-xl border border-border-light shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-text-main-light">Revenue Overview</h2>
            <button className="text-sm text-primary font-medium hover:underline">View Details</button>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#118E79" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#118E79" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#1E293B', fontWeight: 600 }}
                />
                <Area type="monotone" dataKey="value" stroke="#118E79" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Check-ins */}
        <div className="bg-surface-light p-6 rounded-xl border border-border-light shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-text-main-light">Today's Check-ins</h2>
            <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded-full">3 Guests</span>
          </div>
          <div className="flex-1 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 p-3 hover:bg-bg-light rounded-lg transition-colors cursor-pointer border border-transparent hover:border-border-light">
                <img 
                  src={`https://picsum.photos/seed/guest${i}/40/40`} 
                  alt="Guest" 
                  className="w-10 h-10 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-main-light truncate">Guest Name {i}</p>
                  <p className="text-xs text-text-muted-light truncate">Suite {100 + i} • 2:00 PM</p>
                </div>
                <button className="text-primary hover:bg-primary/10 p-2 rounded-lg transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-2 text-sm font-medium text-text-main-light border border-border-light rounded-lg hover:bg-bg-light transition-colors">
            View All Check-ins
          </button>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-surface-light rounded-xl border border-border-light shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border-light flex items-center justify-between">
          <h2 className="text-lg font-bold text-text-main-light">Recent Bookings</h2>
          <button className="text-sm text-primary font-medium hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-text-muted-light uppercase bg-bg-light/50">
              <tr>
                <th className="px-6 py-4 font-medium">Booking ID</th>
                <th className="px-6 py-4 font-medium">Guest</th>
                <th className="px-6 py-4 font-medium">Property</th>
                <th className="px-6 py-4 font-medium">Dates</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {recentBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-bg-light/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-text-main-light">{booking.id}</td>
                  <td className="px-6 py-4 text-text-main-light">{booking.guest}</td>
                  <td className="px-6 py-4 text-text-muted-light">{booking.property}</td>
                  <td className="px-6 py-4 text-text-muted-light">{booking.dates}</td>
                  <td className="px-6 py-4 font-medium text-text-main-light">{booking.amount}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium",
                      booking.status === 'Confirmed' && "bg-green-100 text-green-700",
                      booking.status === 'Pending' && "bg-yellow-100 text-yellow-700",
                      booking.status === 'Cancelled' && "bg-red-100 text-red-700"
                    )}>
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
