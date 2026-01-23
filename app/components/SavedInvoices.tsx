'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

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

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

// ... (previous interfaces)

export const SavedInvoices = ({ onSelectInvoice }: SavedInvoicesProps) => {
    const [invoices, setInvoices] = useState<SavedInvoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [invoiceToDelete, setInvoiceToDelete] = useState<string | null>(null);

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
            toast.error('Erreur lors du chargement des factures');
        } finally {
            setLoading(false);
        }
    };

    const confirmDelete = async () => {
        if (!invoiceToDelete) return;

        try {
            const response = await fetch(`/api/invoices/${invoiceToDelete}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                setInvoices(invoices.filter(inv => inv.id !== invoiceToDelete));
                toast.success('Facture supprimée');
            } else {
                toast.error('Erreur lors de la suppression');
            }
        } catch (error) {
            console.error('Failed to delete invoice:', error);
            toast.error('Erreur lors de la suppression');
        } finally {
            setInvoiceToDelete(null);
        }
    };

    const handleDeleteClick = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setInvoiceToDelete(id);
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
        <>
            <div className="bg-white rounded-2xl shadow-xl p-8">
                <h2 className="text-xl font-bold text-slate-800 mb-6">Factures Sauvegardées</h2>

                {invoices.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">Aucune facture enregistrée</p>
                ) : (
                    <div className="space-y-3">
                        {invoices.map(invoice => (
                            <div
                                key={invoice.id}
                                onClick={() => onSelectInvoice(invoice)}
                                className="w-full p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer group flex justify-between items-center"
                            >
                                <div className="flex-1">
                                    <div className="flex justify-between items-center pr-4">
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
                                </div>
                                <button
                                    onClick={(e) => handleDeleteClick(e, invoice.id)}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                    title="Supprimer"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Dialog open={!!invoiceToDelete} onOpenChange={(open) => !open && setInvoiceToDelete(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Supprimer la facture ?</DialogTitle>
                        <DialogDescription>
                            Cette action est irréversible. La facture sera définitivement supprimée de votre historique.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <button
                            onClick={() => setInvoiceToDelete(null)}
                            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
                        >
                            Annuler
                        </button>
                        <button
                            onClick={confirmDelete}
                            className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                            Supprimer
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};
