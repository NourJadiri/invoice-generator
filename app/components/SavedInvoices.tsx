'use client';

import { useEffect, useState } from 'react';

export interface SavedInvoice {
    id: string;
    number: string;
    issueDate: string;
    clientId: string;
    hasVat: boolean;
    vatPercentage: number | null;
    total: number;
    client: {
        name: string;
        address: string;
        city: string;
        siret: string | null;
        email: string | null;
    };
    lines: Array<{
        id: string;
        description: string;
        price: number;
    }>;
}

interface SavedInvoicesProps {
    onSelectInvoice: (invoice: SavedInvoice) => void;
}

export const SavedInvoices = ({ onSelectInvoice }: SavedInvoicesProps) => {
    const [invoices, setInvoices] = useState<SavedInvoice[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const response = await fetch('/api/invoices');
            if (response.ok) {
                const data = await response.json();
                setInvoices(data);
            }
        } catch (error) {
            console.error('Failed to fetch invoices:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-2xl shadow-xl p-8">
                <h2 className="text-xl font-bold text-slate-800 mb-6">Factures Sauvegardées</h2>
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="animate-pulse h-16 bg-slate-100 rounded-xl" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Factures Sauvegardées</h2>

            {invoices.length === 0 ? (
                <p className="text-slate-400 text-center py-8">Aucune facture enregistrée</p>
            ) : (
                <div className="space-y-3">
                    {invoices.map(invoice => (
                        <button
                            key={invoice.id}
                            onClick={() => onSelectInvoice(invoice)}
                            className="w-full p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors text-left group"
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-slate-900">{invoice.number}</p>
                                    <p className="text-sm text-slate-500">{invoice.client.name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-slate-900">{invoice.total.toFixed(2)} €</p>
                                    <p className="text-xs text-slate-400">
                                        {new Date(invoice.issueDate).toLocaleDateString('fr-FR')}
                                    </p>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
