import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { InvoiceData, DEFAULT_EMITTER } from '../types';

export const generatePDF = (data: InvoiceData): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let y = 0;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 45, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(32);
  doc.setFont('helvetica', 'bold');
  doc.text('FACTURE', margin, 30);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, pageWidth - margin, 20, { align: 'right' });
  doc.text(`N° ${Date.now().toString().slice(-8)}`, pageWidth - margin, 30, { align: 'right' });

  y = 60;

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('ÉMIS PAR', margin, y);
  doc.text('POUR LE CLIENT', margin + 85, y);

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);

  doc.text(DEFAULT_EMITTER.name, margin, y);
  doc.text(data.client.name || 'Nom du client', margin + 85, y);

  y += 6;
  doc.text(DEFAULT_EMITTER.address, margin, y);
  doc.text(data.client.address || '', margin + 85, y);

  y += 6;
  doc.text(DEFAULT_EMITTER.city, margin, y);
  doc.text(data.client.city || '', margin + 85, y);

  y += 6;
  doc.text(`SIRET: ${DEFAULT_EMITTER.siret}`, margin, y);
  if (data.client.siret) {
    doc.text(`SIRET: ${data.client.siret}`, margin + 85, y);
    y += 6;
  }

  if (DEFAULT_EMITTER.email) {
    doc.text(DEFAULT_EMITTER.email, margin, y);
    if (data.client.email) {
      doc.text(data.client.email, margin + 85, y);
    }
    y += 6;
  }

  if (DEFAULT_EMITTER.phone) {
    doc.text(DEFAULT_EMITTER.phone, margin, y);
  }

  y += 15;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageWidth - margin, y);

  y += 15;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('DÉSIGNATION', margin, y);

  const tableBody = data.lines.map(line => [
    line.description,
    `${line.price.toFixed(2)} €`
  ]);

  autoTable(doc, {
    startY: y + 5,
    head: [['Désignation', 'Montant']],
    body: tableBody,
    theme: 'plain',
    styles: {
      fontSize: 10,
      cellPadding: { top: 8, bottom: 8, left: 0, right: 0 },
      textColor: [71, 85, 105],
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      cellPadding: { top: 10, bottom: 10, left: 10, right: 10 },
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 35, halign: 'right' as const },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  const subtotal = data.lines.reduce((sum, line) => sum + line.price, 0);
  const vatAmount = data.hasVat ? subtotal * (data.vatPercentage / 100) : 0;
  const total = subtotal + vatAmount;

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  const totalsX = pageWidth - margin - 40;

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.text('Sous-total', totalsX, finalY + 15, { align: 'left' });
  doc.text(`${subtotal.toFixed(2)} €`, totalsX + 35, finalY + 15, { align: 'right' });

  if (data.hasVat) {
    doc.text(`TVA (${data.vatPercentage}%)`, totalsX, finalY + 25, { align: 'left' });
    doc.text(`${vatAmount.toFixed(2)} €`, totalsX + 35, finalY + 25, { align: 'right' });
  }

  doc.setDrawColor(203, 213, 225);
  doc.line(totalsX, finalY + 32, pageWidth - margin, finalY + 32);

  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL', totalsX, finalY + 42, { align: 'left' });
  doc.text(`${total.toFixed(2)} €`, totalsX + 35, finalY + 42, { align: 'right' });

  const legalY = finalY + 60;

  doc.setFillColor(248, 250, 252);
  doc.rect(margin, legalY, pageWidth - margin * 2, 50, 'F');

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.text('INFORMATIONS DE PAIEMENT', margin + 5, legalY + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  const paymentInfo = [
    `Titulaire du compte: ${DEFAULT_EMITTER.name}`,
    `IBAN: FR76 ${Math.random().toString().slice(2, 4)} ${Math.random().toString().slice(2, 7)} ${Math.random().toString().slice(2, 12)} ${Math.random().toString().slice(2, 16)}`,
    `BIC: BNPAFRPP`,
    `Delai de paiement: reception de facture`,
    `Penalite de retard: 3 fois le taux legal (art. L. 441-6)`,
  ];

  paymentInfo.forEach((text, index) => {
    doc.text(text, margin + 5, legalY + 20 + (index * 5));
  });

  doc.setFont('helvetica', 'bold');
  doc.text('CONDITIONS GÉNÉRALES', pageWidth / 2 + 10, legalY + 10);

  doc.setFont('helvetica', 'normal');
  const clauses = [
    'Les prestations sont facturées selon les termes convenus.',
    'Aucune réclamation ne sera acceptée après 30 jours.',
    'En cas de litige, le tribunal de Lyon sera seul compétent.',
  ];

  clauses.forEach((text, index) => {
    doc.text('- ' + text, pageWidth / 2 + 10, legalY + 20 + (index * 5));
  });

  const footerY = doc.internal.pageSize.getHeight() - 15;
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.text(`${DEFAULT_EMITTER.name} - ${DEFAULT_EMITTER.address} - ${DEFAULT_EMITTER.city}`, pageWidth / 2, footerY, { align: 'center' });
  doc.text(`SIRET: ${DEFAULT_EMITTER.siret} | TVA non applicable, art. 293 B du CGI`, pageWidth / 2, footerY + 5, { align: 'center' });

  doc.save('facture.pdf');
};
