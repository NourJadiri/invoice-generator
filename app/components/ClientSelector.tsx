'use client';

import { useEffect, useState } from 'react';
import { ClientInfo } from '@/app/types';

export interface Client {
  id: string;
  name: string;
  address: string;
  city: string;
  siret: string | null;
  email: string | null;
}

interface ClientSelectorProps {
  selectedClient: ClientInfo | null;
  onSelect: (client: Client | 'new') => void;
  onChange: (field: keyof ClientInfo, value: string) => void;
}

export const ClientSelector = ({ selectedClient, onSelect, onChange }: ClientSelectorProps) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients');
      if (response.ok) {
        const data = await response.json();
        setClients(data);
      }
    } catch (error) {
      console.error('Failed to fetch clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectClient = (client: Client) => {
    onSelect(client);
    onChange('name', client.name);
    onChange('address', client.address);
    onChange('city', client.city);
    onChange('siret', client.siret || '');
    onChange('email', client.email || '');
    setShowDropdown(false);
    setIsCreatingNew(false);
  };

  const handleCreateNew = () => {
    onSelect('new');
    setIsCreatingNew(true);
    setShowDropdown(false);
  };

  if (loading) {
    return <div className="animate-pulse h-20 bg-slate-100 rounded-xl" />;
  }

  if (isCreatingNew || selectedClient === null) {
    return (
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Nouveau Client</h3>
          <button
            onClick={() => {
              setIsCreatingNew(false);
              onSelect('new');
            }}
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            Annuler
          </button>
        </div>
        <div className="bg-slate-50 p-4 rounded-xl space-y-3">
          <input
            type="text"
            placeholder="Nom du client"
            value={selectedClient?.name || ''}
            onChange={e => onChange('name', e.target.value)}
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
          <input
            type="text"
            placeholder="Adresse"
            value={selectedClient?.address || ''}
            onChange={e => onChange('address', e.target.value)}
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Code postal et ville"
              value={selectedClient?.city || ''}
              onChange={e => onChange('city', e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <input
              type="text"
              placeholder="SIRET"
              value={selectedClient?.siret || ''}
              onChange={e => onChange('siret', e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>
          <input
            type="email"
            placeholder="Email"
            value={selectedClient?.email || ''}
            onChange={e => onChange('email', e.target.value)}
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Client</h3>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full bg-slate-50 p-4 rounded-xl text-left hover:bg-slate-100 transition-colors flex justify-between items-center"
      >
        <div>
          <p className="font-medium text-slate-900">{selectedClient.name}</p>
          <p className="text-sm text-slate-500">{selectedClient.city}</p>
        </div>
        <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {showDropdown && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
          <div className="absolute z-20 w-full mt-2 bg-white rounded-xl shadow-xl border border-slate-200 max-h-60 overflow-y-auto">
            <button
              onClick={handleCreateNew}
              className="w-full p-4 text-left text-blue-600 hover:bg-blue-50 font-medium flex items-center gap-2 border-b border-slate-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nouveau client
            </button>
            {clients.map(client => (
              <button
                key={client.id}
                onClick={() => handleSelectClient(client)}
                className="w-full p-4 text-left hover:bg-slate-50 border-b border-slate-100 last:border-0"
              >
                <p className="font-medium text-slate-900">{client.name}</p>
                <p className="text-sm text-slate-500">{client.city}</p>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
