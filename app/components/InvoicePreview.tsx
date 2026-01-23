'use client';

import { InvoiceData, DEFAULT_EMITTER } from '../types';

interface InvoicePreviewProps {
    data: InvoiceData;
}

export const InvoicePreview = ({ data }: InvoicePreviewProps) => {
    const subtotal = data.lines.reduce((sum, line) => sum + line.price, 0);
    const vatAmount = data.hasVat ? subtotal * (data.vatPercentage / 100) : 0;
    const total = subtotal + vatAmount;

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden font-sans">
            <div className="bg-slate-900 p-8">
                <h2 className="text-2xl font-bold text-white tracking-wide">FACTURE</h2>
                <div className="flex justify-between items-end mt-2">
                    <p className="text-slate-400 text-sm">
                        Émise le: {new Date().toLocaleDateString('fr-FR')}
                    </p>
                    {data.serviceDate && (
                        <p className="text-emerald-400 text-sm font-medium">
                            Prestation: {data.serviceDate}
                        </p>
                    )}
                </div>
            </div>

            <div className="p-8">
                <div className="grid grid-cols-2 gap-12 mb-10">
                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Émis par</p>
                        <div className="text-slate-700 space-y-1">
                            <p className="font-semibold text-slate-900">{DEFAULT_EMITTER.name}</p>
                            <p className="text-sm">{DEFAULT_EMITTER.address}</p>
                            <p className="text-sm">{DEFAULT_EMITTER.city}</p>
                            <p className="text-sm text-slate-500">SIRET: {DEFAULT_EMITTER.siret}</p>
                            <p className="text-sm text-slate-500">{DEFAULT_EMITTER.email}</p>
                            <p className="text-sm text-slate-500">{DEFAULT_EMITTER.phone}</p>
                        </div>
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Pour le client</p>
                        {data.client.name ? (
                            <div className="text-slate-700 space-y-1">
                                <p className="font-semibold text-slate-900">{data.client.name}</p>
                                <p className="text-sm">{data.client.address}</p>
                                <p className="text-sm">{data.client.city}</p>
                                {data.client.siret && (
                                    <p className="text-sm text-slate-500">SIRET: {data.client.siret}</p>
                                )}
                                {data.client.email && (
                                    <p className="text-sm text-slate-500">{data.client.email}</p>
                                )}
                            </div>
                        ) : (
                            <p className="text-slate-400 text-sm italic">Aucune information client</p>
                        )}
                    </div>
                </div>

                <div className="mb-8">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="pb-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Désignation</th>
                                <th className="pb-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Montant</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.lines.length === 0 ? (
                                <tr>
                                    <td colSpan={2} className="py-12 text-center text-slate-400 italic">
                                        Aucune ligne ajoutée
                                    </td>
                                </tr>
                            ) : (
                                data.lines.map(line => (
                                    <tr key={line.id} className="border-b border-slate-100 last:border-0">
                                        <td className="py-4 text-slate-700">{line.description}</td>
                                        <td className="py-4 text-slate-900 font-medium text-right">
                                            {line.price.toFixed(2)} €
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex justify-end">
                    <div className="w-64 space-y-3 pt-6 border-t border-slate-200">
                        <div className="flex justify-between text-slate-500 text-sm">
                            <span>Sous-total</span>
                            <span>{subtotal.toFixed(2)} €</span>
                        </div>
                        {data.hasVat && (
                            <div className="flex justify-between text-slate-500 text-sm">
                                <span>TVA ({data.vatPercentage}%)</span>
                                <span>{vatAmount.toFixed(2)} €</span>
                            </div>
                        )}
                        <div className="flex justify-between text-xl font-bold text-slate-900 pt-2">
                            <span>Total</span>
                            <span>{total.toFixed(2)} €</span>
                        </div>
                    </div>
                </div>

                <div className="mt-8 bg-slate-50 rounded-xl p-4 space-y-3">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Informations de paiement</p>
                    <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
                        <div>
                            <p>IBAN: {DEFAULT_EMITTER.iban}</p>
                            <p>BIC: {DEFAULT_EMITTER.bic}</p>
                            <p>Délai: À réception</p>
                        </div>
                        <div>
                            <p>Pénalité: 3x taux légal</p>
                            <p>Réclamation: 30 jours max</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-slate-50 px-8 py-6 border-t border-slate-100">
                <p className="text-center text-slate-400 text-sm">{DEFAULT_EMITTER.name} - {DEFAULT_EMITTER.address} - {DEFAULT_EMITTER.city}</p>
                <p className="text-center text-slate-400 text-xs mt-1">
                    SIRET: {DEFAULT_EMITTER.siret} | TVA non applicable, art. 293 B du CGI
                </p>
            </div>
        </div>
    );
};
