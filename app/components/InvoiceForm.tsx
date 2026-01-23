'use client';

import { useState } from 'react';
import { InvoiceData, InvoiceLine } from '../types';

interface InvoiceFormProps {
    data: InvoiceData;
    onChange: (data: InvoiceData) => void;
    onGeneratePDF: () => void;
}

export const InvoiceForm = ({ data, onChange, onGeneratePDF }: InvoiceFormProps) => {
    const [newLine, setNewLine] = useState<Omit<InvoiceLine, 'id'>>({
        description: '',
        price: 0,
    });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editedLine, setEditedLine] = useState<Omit<InvoiceLine, 'id'>>({
        description: '',
        price: 0,
    });
    const [showClientForm, setShowClientForm] = useState(false);

    const addLine = () => {
        if (newLine.description && newLine.price > 0) {
            const line: InvoiceLine = {
                ...newLine,
                id: crypto.randomUUID(),
            };
            onChange({
                ...data,
                lines: [...data.lines, line],
            });
            setNewLine({ description: '', price: 0 });
        }
    };

    const removeLine = (id: string) => {
        onChange({
            ...data,
            lines: data.lines.filter(line => line.id !== id),
        });
    };

    const startEditing = (line: InvoiceLine) => {
        setEditingId(line.id);
        setEditedLine({ description: line.description, price: line.price });
    };

    const saveEdit = (id: string) => {
        onChange({
            ...data,
            lines: data.lines.map(line =>
                line.id === id ? { ...line, ...editedLine } : line
            ),
        });
        setEditingId(null);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditedLine({ description: '', price: 0 });
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            addLine();
        }
    };

    const updateClient = (field: keyof InvoiceData['client'], value: string) => {
        onChange({
            ...data,
            client: {
                ...data.client,
                [field]: value,
            },
        });
    };

    const subtotal = data.lines.reduce((sum, line) => sum + line.price, 0);
    const vatAmount = data.hasVat ? subtotal * (data.vatPercentage / 100) : 0;
    const total = subtotal + vatAmount;

    return (
        <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Nouvelle Facture</h2>

            <div className="space-y-6">
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Informations Client</h3>
                        <button
                            onClick={() => setShowClientForm(!showClientForm)}
                            className="text-sm text-slate-600 hover:text-slate-900 font-medium transition-colors"
                        >
                            {showClientForm ? 'Masquer' : 'Modifier'}
                        </button>
                    </div>

                    {showClientForm ? (
                        <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                            <input
                                type="text"
                                placeholder="Nom du client"
                                value={data.client.name}
                                onChange={e => updateClient('name', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-all text-slate-700 placeholder:text-slate-400"
                            />
                            <input
                                type="text"
                                placeholder="Adresse"
                                value={data.client.address}
                                onChange={e => updateClient('address', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-all text-slate-700 placeholder:text-slate-400"
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    placeholder="Code postal et ville"
                                    value={data.client.city}
                                    onChange={e => updateClient('city', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-all text-slate-700 placeholder:text-slate-400"
                                />
                                <input
                                    type="text"
                                    placeholder="SIRET"
                                    value={data.client.siret}
                                    onChange={e => updateClient('siret', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-all text-slate-700 placeholder:text-slate-400"
                                />
                            </div>
                            <input
                                type="email"
                                placeholder="Email"
                                value={data.client.email}
                                onChange={e => updateClient('email', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-all text-slate-700 placeholder:text-slate-400"
                            />
                            <input
                                type="text"
                                placeholder="Période de prestation (ex: Janvier 2026)"
                                value={data.serviceDate || ''}
                                onChange={e => onChange({ ...data, serviceDate: e.target.value })}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-all text-slate-700 placeholder:text-emerald-500 font-medium"
                            />
                        </div>
                    ) : (
                        <div className="bg-slate-50 p-4 rounded-xl">
                            {data.client.name ? (
                                <div className="text-slate-700 space-y-1">
                                    <p className="font-medium text-slate-900">{data.client.name}</p>
                                    <p className="text-sm text-slate-500">{data.client.address}</p>
                                    <p className="text-sm text-slate-500">{data.client.city}</p>
                                    {data.client.siret && <p className="text-sm text-slate-500">SIRET: {data.client.siret}</p>}
                                    {data.client.email && <p className="text-sm text-slate-500">{data.client.email}</p>}
                                    {data.serviceDate && (
                                        <p className="text-sm text-emerald-600 font-medium pt-1 border-t border-slate-200 mt-1">
                                            Prestation: {data.serviceDate}
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <button
                                    onClick={() => setShowClientForm(true)}
                                    className="text-slate-400 text-sm hover:text-slate-600 transition-colors flex items-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Ajouter les informations client
                                </button>
                            )}
                        </div>
                    )}
                </div>

                <div>
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Ajouter une ligne</h3>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            placeholder="Description de la prestation"
                            value={newLine.description}
                            onChange={e => setNewLine({ ...newLine, description: e.target.value })}
                            onKeyPress={handleKeyPress}
                            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-all placeholder:text-slate-400"
                        />
                        <input
                            type="number"
                            placeholder="Prix"
                            value={newLine.price || ''}
                            onChange={e => setNewLine({ ...newLine, price: parseFloat(e.target.value) || 0 })}
                            onKeyPress={handleKeyPress}
                            min="0"
                            step="0.01"
                            className="w-28 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-all placeholder:text-slate-400"
                        />
                        <button
                            onClick={addLine}
                            className="px-6 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 transition-all font-medium"
                        >
                            Ajouter
                        </button>
                    </div>
                </div>

                {data.lines.length > 0 && (
                    <div>
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Lignes de la facture</h3>
                        <div className="space-y-2">
                            {data.lines.map(line => (
                                <div
                                    key={line.id}
                                    className={`p-4 rounded-xl group transition-all ${editingId === line.id ? 'bg-slate-100 border-2 border-slate-300' : 'bg-slate-50 hover:bg-slate-100'
                                        }`}
                                >
                                    {editingId === line.id ? (
                                        <div className="flex gap-3 items-center">
                                            <input
                                                type="text"
                                                value={editedLine.description}
                                                onChange={e => setEditedLine({ ...editedLine, description: e.target.value })}
                                                className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                            />
                                            <input
                                                type="number"
                                                value={editedLine.price || ''}
                                                onChange={e => setEditedLine({ ...editedLine, price: parseFloat(e.target.value) || 0 })}
                                                min="0"
                                                step="0.01"
                                                className="w-24 px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                            />
                                            <button
                                                onClick={() => saveEdit(line.id)}
                                                className="p-2 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={cancelEdit}
                                                className="p-2 text-slate-500 hover:bg-slate-200 rounded-lg transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-700">{line.description}</span>
                                            <div className="flex items-center gap-3">
                                                <span className="font-medium text-slate-900">{line.price.toFixed(2)} €</span>
                                                <button
                                                    onClick={() => startEditing(line)}
                                                    className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-600"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => removeLine(line.id)}
                                                    className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="border-t border-slate-100 pt-6">
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Options de TVA</h3>
                    <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={data.hasVat}
                                onChange={e => onChange({ ...data, hasVat: e.target.checked })}
                                className="w-4 h-4 text-slate-900 rounded focus:ring-slate-500"
                            />
                            <span className="text-slate-600">Appliquer la TVA</span>
                        </label>
                        {data.hasVat && (
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={data.vatPercentage}
                                    onChange={e => onChange({ ...data, vatPercentage: parseFloat(e.target.value) || 0 })}
                                    min="0"
                                    max="100"
                                    step="0.1"
                                    className="w-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                />
                                <span className="text-slate-500">%</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                    <div className="flex justify-between text-slate-500 mb-2">
                        <span>Sous-total</span>
                        <span>{subtotal.toFixed(2)} €</span>
                    </div>
                    {data.hasVat && (
                        <div className="flex justify-between text-slate-500 mb-2">
                            <span>TVA ({data.vatPercentage}%)</span>
                            <span>{vatAmount.toFixed(2)} €</span>
                        </div>
                    )}
                    <div className="flex justify-between text-xl font-bold text-slate-900 pt-3 border-t border-slate-200">
                        <span>Total</span>
                        <span>{total.toFixed(2)} €</span>
                    </div>
                </div>

                <button
                    onClick={onGeneratePDF}
                    disabled={data.lines.length === 0}
                    className="w-full py-4 bg-slate-900 text-white rounded-xl font-medium text-lg hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-900/20"
                >
                    Générer le PDF
                </button>
            </div>
        </div>
    );
};
