'use client';

import { toast } from "sonner";
import { useState } from 'react';
import { generatePDF } from './utils/pdfGenerator';
import { InvoiceForm } from './components/InvoiceForm';
import { InvoicePreview } from './components/InvoicePreview';
import { SavedInvoices, SavedInvoice } from './components/SavedInvoices';
import { ClientSelector, Client } from './components/ClientSelector';
import { InvoiceData } from './types';

export default function Home() {
    const [data, setData] = useState<InvoiceData>({
        lines: [],
        hasVat: false,
        vatPercentage: 20,
        client: { name: '', address: '', city: '', siret: '', email: '' },
    });
    const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
    const [showSavedInvoices, setShowSavedInvoices] = useState(false);

    const handleGeneratePDF = () => {
        generatePDF(data);
    };

    const handleSaveInvoice = async () => {
        if (data.lines.length === 0 || !data.client.name) {
            toast.error('Veuillez ajouter des lignes et sélectionner un client');
            return;
        }

        try {
            const response = await fetch('/api/invoices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    clientId: selectedClientId,
                    client: data.client,
                    lines: data.lines,
                    hasVat: data.hasVat,
                    vatPercentage: data.vatPercentage,
                }),
            });

            if (response.ok) {
                const invoice = await response.json();
                handleReset();
                setShowSavedInvoices(true);
                toast.success(`Facture ${invoice.number} sauvegardée avec succès!`);
            } else {
                toast.error('Erreur lors de la sauvegarde');
            }
        } catch (error) {
            console.error('Failed to save invoice:', error);
            toast.error('Erreur lors de la sauvegarde');
        }
    };

    const handleReset = () => {
        setData({
            lines: [],
            hasVat: false,
            vatPercentage: 20,
            client: { name: '', address: '', city: '', siret: '', email: '' },
        });
        setSelectedClientId(null);
    };

    const handleSelectInvoice = (invoice: SavedInvoice) => {
        setData({
            id: invoice.id,
            number: invoice.number,
            issueDate: invoice.issueDate,
            lines: invoice.lines,
            hasVat: invoice.hasVat,
            vatPercentage: invoice.vatPercentage || 20,
            client: {
                name: invoice.client.name,
                address: invoice.client.address,
                city: invoice.client.city,
                siret: invoice.client.siret || '',
                email: invoice.client.email || '',
            },
        });
        setSelectedClientId(invoice.clientId);
        setShowSavedInvoices(false);
    };

    const handleClientSelect = (client: Client | 'new') => {
        if (client === 'new') {
            setSelectedClientId(null);
        } else {
            setSelectedClientId(client.id);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <h1 className="text-xl font-semibold text-slate-900 flex items-center gap-3">
                        <svg className="w-6 h-6 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Générateur de Facture
                    </h1>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                if (showSavedInvoices) {
                                    setShowSavedInvoices(false);
                                } else {
                                    handleReset();
                                }
                            }}
                            className={`text-sm px-4 py-2 rounded-lg transition-colors ${!showSavedInvoices
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                        >
                            Nouvelle Facture
                        </button>
                        <button
                            onClick={() => setShowSavedInvoices(true)}
                            className={`text-sm px-4 py-2 rounded-lg transition-colors ${showSavedInvoices
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                        >
                            Factures Sauvegardées
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8">
                {showSavedInvoices ? (
                    <div className="max-w-2xl mx-auto">
                        <SavedInvoices onSelectInvoice={handleSelectInvoice} />
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <ClientSelector
                                    selectedClient={data.client.name ? data.client : null}
                                    onSelect={handleClientSelect}
                                    onChange={(field: keyof typeof data.client, value: string) =>
                                        setData({
                                            ...data,
                                            client: { ...data.client, [field]: value },
                                        })
                                    }
                                />
                            </div>
                            <InvoiceForm
                                data={data}
                                onChange={setData}
                                onGeneratePDF={handleGeneratePDF}
                            />
                            <button
                                onClick={handleSaveInvoice}
                                disabled={data.lines.length === 0 || !data.client.name}
                                className="w-full py-4 bg-emerald-600 text-white rounded-xl font-medium text-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-600/20"
                            >
                                Sauvegarder la Facture
                            </button>
                        </div>
                        <InvoicePreview data={data} />
                    </div>
                )}
            </main>
        </div>
    );
}
