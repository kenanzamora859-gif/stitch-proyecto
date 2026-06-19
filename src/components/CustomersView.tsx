import React, { useState } from 'react';
import { Gamer } from '../types';
import { Search, UserPlus, ToggleLeft, ToggleRight, Edit, Mail, Award, X } from 'lucide-react';

interface CustomersViewProps {
  customers: Gamer[];
  onAddCustomer: (newGamer: Omit<Gamer, 'id'>) => void;
  onToggleCustomerStatus: (id: string) => void;
}

export default function CustomersView({ customers, onAddCustomer, onToggleCustomerStatus }: CustomersViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newGamerName, setNewGamerName] = useState('');
  const [newGamerUsername, setNewGamerUsername] = useState('');
  const [newGamerEmail, setNewGamerEmail] = useState('');
  const [newGamerLevel, setNewGamerLevel] = useState(1);

  // Filter customers based on search
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGamerName || !newGamerUsername || !newGamerEmail) return;

    onAddCustomer({
      name: newGamerName,
      username: newGamerUsername.replace('@', ''),
      email: newGamerEmail,
      level: Number(newGamerLevel) || 1,
      status: 'Active',
      avatarInitials: newGamerName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    });

    // Reset fields
    setNewGamerName('');
    setNewGamerUsername('');
    setNewGamerEmail('');
    setNewGamerLevel(1);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6" id="customers-view-container">
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white font-headline-lg">Customer Management</h2>
          <p className="text-sm text-on-surface-variant">Manage gamer accounts, levels, and statuses</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-on-primary font-bold px-4 py-2.5 rounded-xl hover:brightness-110 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 glow-green-sm"
          id="btn-add-customer-trigger"
        >
          <UserPlus className="w-4 h-4" />
          Add New Gamer
        </button>
      </div>

      {/* Search Input Box */}
      <div className="relative w-full">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">
          <Search className="w-5 h-5" />
        </span>
        <input 
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search gamers by name, username or email..."
          className="w-full bg-surface-container border border-outline-variant/40 rounded-xl pl-11 pr-4 py-3 placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm text-white"
          id="gamer-search-input"
        />
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Customers Table wrapper */}
      <div className="glass-panel border border-outline-variant/30 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-high/60 border-b border-outline-variant/30 text-xs font-mono text-on-surface-variant uppercase tracking-wider">
                <th className="px-6 py-4">Gamer Profile</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Level status</th>
                <th className="px-6 py-4">System Access</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-on-surface-variant italic">
                    No gamers found matching your search. Add a new customer to get started!
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(customer => (
                  <tr key={customer.id} className="hover:bg-surface-variant/10 transition-colors">
                    {/* Column 1: Gamertag & Profile */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary font-mono text-sm">
                          {customer.avatarInitials || customer.name[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white font-sans">{customer.name}</div>
                          <div className="text-xs text-on-surface-variant font-mono">@{customer.username}</div>
                        </div>
                      </div>
                    </td>

                    {/* Column 2: Contact Info */}
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-on-surface-variant">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-on-surface-variant/70" />
                        {customer.email}
                      </div>
                    </td>

                    {/* Column 3: Level */}
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-xs">
                      <div className="flex items-center gap-1 text-primary">
                        <Award className="w-4 h-4 text-primary" />
                        <span className="font-bold">LVL {customer.level}</span>
                      </div>
                    </td>

                    {/* Column 4: Status Badging */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded border ${
                        customer.status === 'Active' 
                          ? 'bg-primary/5 text-primary border-primary/30' 
                          : 'bg-surface-container text-on-surface-variant border-outline-variant/30'
                      }`}>
                        {customer.status}
                      </span>
                    </td>

                    {/* Column 5: Action Button details */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <div className="flex items-center justify-end gap-2">
                        {/* Status Toggle buttons */}
                        <button 
                          onClick={() => onToggleCustomerStatus(customer.id)}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            customer.status === 'Active' 
                              ? 'border-primary/20 text-primary hover:bg-primary/10' 
                              : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-high'
                          }`}
                          title={`Toggle ${customer.status === 'Active' ? 'Deactive' : 'Active'}`}
                        >
                          {customer.status === 'Active' ? (
                            <ToggleRight className="w-5 h-5" />
                          ) : (
                            <ToggleLeft className="w-5 h-5 text-on-surface-variant/40" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Gamer Modal Overlay */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container border border-outline-variant/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative animate-fadeIn">
            {/* Close */}
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 text-on-surface-variant hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <UserPlus className="text-primary w-5 h-5" />
                Register New Gamer
              </h3>
              <p className="text-xs text-on-surface-variant">Create a member account for the cyber system</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pt-1">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">Full Name</label>
                <input 
                  type="text"
                  required
                  value={newGamerName}
                  onChange={(e) => setNewGamerName(e.target.value)}
                  placeholder="e.g. Alex Volkov"
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary/80"
                />
              </div>

              {/* Username */}
              <div className="space-y-1">
                <label className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">Gamertag (Username)</label>
                <input 
                  type="text"
                  required
                  value={newGamerUsername}
                  onChange={(e) => setNewGamerUsername(e.target.value)}
                  placeholder="e.g. CyberNinja"
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary/80"
                />
              </div>

              {/* Email Address */}
              <div className="space-y-1">
                <label className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">Email Address</label>
                <input 
                  type="email"
                  required
                  value={newGamerEmail}
                  onChange={(e) => setNewGamerEmail(e.target.value)}
                  placeholder="e.g. volkov.a@gg.com"
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary/80"
                />
              </div>

              {/* Starting Level */}
              <div className="space-y-1">
                <label className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">Starting Level</label>
                <input 
                  type="number"
                  min="1"
                  max="100"
                  required
                  value={newGamerLevel}
                  onChange={(e) => setNewGamerLevel(Number(e.target.value))}
                  placeholder="1-100"
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary/80"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-surface-container-highest border border-outline-variant/40 text-white rounded-xl py-2 text-sm font-semibold hover:bg-opacity-85"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-primary text-on-primary rounded-xl py-2 text-sm font-bold hover:brightness-110 active:scale-95 transition-transform"
                >
                  Confirm Gamer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
