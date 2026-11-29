'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  Shield,
  UserPlus,
  Mail,
  UserCheck,
  CheckCircle,
  MoreVertical,
  XCircle,
  ShieldAlert,
} from 'lucide-react';
import { UserRole } from '@/types';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'invited' | 'deactivated';
  assignedWarehouse?: string;
  joinedDate: string;
}

export default function TeamPage() {
  const { user, activeBusiness } = useAuth();

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      id: 'tm_1',
      name: 'Alex Mercer',
      email: 'alex.mercer@northstartrading.com',
      role: 'owner',
      status: 'active',
      joinedDate: '2026-01-10',
    },
    {
      id: 'tm_2',
      name: 'David Miller',
      email: 'd.miller@northstartrading.com',
      role: 'warehouse_manager',
      status: 'active',
      assignedWarehouse: 'Central Distribution Hub',
      joinedDate: '2026-01-12',
    },
    {
      id: 'tm_3',
      name: 'Sarah Jenkins',
      email: 's.jenkins@northstartrading.com',
      role: 'manager',
      status: 'active',
      joinedDate: '2026-01-18',
    },
    {
      id: 'tm_4',
      name: 'Elena Rostova',
      email: 'e.rostova@northstartrading.com',
      role: 'staff',
      status: 'active',
      joinedDate: '2026-02-01',
    },
    {
      id: 'tm_5',
      name: 'Marcus Thorne',
      email: 'm.thorne@northstartrading.com',
      role: 'warehouse_manager',
      status: 'invited',
      assignedWarehouse: 'West Coast Logistics',
      joinedDate: '2026-02-07',
    },
  ]);

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('staff');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !inviteName.trim()) return;

    const newMember: TeamMember = {
      id: `tm_${Date.now()}`,
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      status: 'invited',
      joinedDate: new Date().toISOString().slice(0, 10),
    };

    setTeamMembers([...teamMembers, newMember]);
    setInviteEmail('');
    setInviteName('');
    setIsInviteOpen(false);
  };

  const handleChangeRole = (id: string, newRole: UserRole) => {
    setTeamMembers(
      teamMembers.map((m) => (m.id === id ? { ...m, role: newRole } : m))
    );
  };

  const handleToggleStatus = (id: string) => {
    setTeamMembers(
      teamMembers.map((m) => {
        if (m.id === id) {
          return {
            ...m,
            status: m.status === 'active' ? 'deactivated' : 'active',
          };
        }
        return m;
      })
    );
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'owner':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
            Owner
          </span>
        );
      case 'admin':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            Admin
          </span>
        );
      case 'manager':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Manager
          </span>
        );
      case 'warehouse_manager':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            Warehouse Manager
          </span>
        );
      case 'staff':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Staff
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">Team & Permissions</h1>
          <p className="text-sm text-[#738096] mt-0.5">
            Role-based access control (RBAC), multi-user operations, and facility manager assignments.
          </p>
        </div>

        <button
          onClick={() => setIsInviteOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-semibold shadow-sm transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Invite Team Member
        </button>
      </div>

      {/* Permissions Matrix Overview */}
      <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#16A36A]" />
          <h3 className="font-bold text-sm text-[#172B4D]">Role Hierarchy & Permission Scope</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs text-slate-600">
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="font-bold text-slate-900 block mb-1">Owner</span>
            Unrestricted access, billing, team permissions, database resets.
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="font-bold text-slate-900 block mb-1">Admin</span>
            Can oversee operations, manage members, configure business settings.
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="font-bold text-slate-900 block mb-1">Manager</span>
            Product management, purchasing orders, sales approval, reporting.
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="font-bold text-slate-900 block mb-1">Warehouse Mgr</span>
            Assigned warehouse inventory, stock adjustments, transfer receipts.
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="font-bold text-slate-900 block mb-1">Staff</span>
            Cashier sales entry, inventory lookup, order viewing.
          </div>
        </div>
      </div>

      {/* Team Member Table */}
      <div className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-[#E4E9F0] text-slate-500 font-semibold uppercase">
              <tr>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Facility Scope</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {teamMembers.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs">
                        {m.name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900 block">{m.name}</span>
                        <span className="text-[11px] text-slate-400">{m.email}</span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    {m.role === 'owner' ? (
                      getRoleBadge(m.role)
                    ) : (
                      <select
                        value={m.role}
                        onChange={(e) => handleChangeRole(m.id, e.target.value as UserRole)}
                        className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
                      >
                        <option value="admin">Admin</option>
                        <option value="manager">Manager</option>
                        <option value="warehouse_manager">Warehouse Manager</option>
                        <option value="staff">Staff</option>
                      </select>
                    )}
                  </td>

                  <td className="py-3 px-4 text-slate-600">
                    {m.assignedWarehouse || 'All Locations (Global)'}
                  </td>

                  <td className="py-3 px-4">
                    {m.status === 'active' && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                        <CheckCircle className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                    {m.status === 'invited' && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-semibold">
                        <Mail className="w-3.5 h-3.5" /> Invited
                      </span>
                    )}
                    {m.status === 'deactivated' && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-rose-700 font-semibold">
                        <XCircle className="w-3.5 h-3.5" /> Deactivated
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-right">
                    {m.role !== 'owner' && (
                      <button
                        onClick={() => handleToggleStatus(m.id)}
                        className={`text-xs font-semibold hover:underline ${
                          m.status === 'active' ? 'text-rose-600' : 'text-[#16A36A]'
                        }`}
                      >
                        {m.status === 'active' ? 'Deactivate' : 'Reactivate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Modal */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Invite Team Member</h3>
              <button onClick={() => setIsInviteOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleInvite} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Jordan Cooper"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="jordan@northstartrading.com"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                >
                  <option value="staff">Staff (Sales Entry & Lookup)</option>
                  <option value="warehouse_manager">Warehouse Manager</option>
                  <option value="manager">Operations Manager</option>
                  <option value="admin">System Admin</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsInviteOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-xl hover:bg-[#138e5c]"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

