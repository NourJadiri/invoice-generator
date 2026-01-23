import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { InvoiceData, DEFAULT_EMITTER } from '../types';

export const generatePDF = (data: InvoiceData): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let y = 0;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(32);
  doc.setFont('helvetica', 'bold');
  doc.text('FACTURE', margin, 23);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, pageWidth - margin, 14, { align: 'right' });
  if (data.serviceDate) {
    doc.text(`Prestation: ${data.serviceDate}`, pageWidth - margin, 19, { align: 'right' });
  }
  doc.text(`N° ${data.number || Date.now().toString().slice(-8)}`, pageWidth - margin, 27, { align: 'right' });

  y = 45;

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

  y += 10;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageWidth - margin, y);

  y += 10;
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
      cellPadding: { top: 4, bottom: 4, left: 10, right: 10 },
      textColor: [71, 85, 105],
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      cellPadding: { top: 6, bottom: 6, left: 10, right: 10 },
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 40, halign: 'right' as const },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  const subtotal = data.lines.reduce((sum, line) => sum + line.price, 0);
  const vatAmount = data.hasVat ? subtotal * (data.vatPercentage / 100) : 0;
  const total = subtotal + vatAmount;

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  const pageHeight = doc.internal.pageSize.getHeight();
  const totalsX = pageWidth - margin;
  
  // Totals Section
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  
  doc.text('Sous-total', totalsX - 45, finalY + 15);
  doc.text(`${subtotal.toFixed(2)} €`, totalsX, finalY + 15, { align: 'right' });

  let currentY = finalY + 25;
  if (data.hasVat) {
    doc.text(`TVA (${data.vatPercentage}%)`, totalsX - 45, currentY);
    doc.text(`${vatAmount.toFixed(2)} €`, totalsX, currentY, { align: 'right' });
    currentY += 10;
  }

  doc.setDrawColor(203, 213, 225);
  doc.line(totalsX - 50, currentY - 3, totalsX, currentY - 3);

  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL', totalsX - 60, currentY + 7);
  doc.text(`${total.toFixed(2)} €`, totalsX, currentY + 7, { align: 'right' });

  // Handle Page Overflow for Legal Section
  const footerHeight = 20;
  const paymentInfoHeight = 65;
  const bottomSpace = footerHeight + paymentInfoHeight;

  if (currentY > pageHeight - bottomSpace - 20) {
    doc.addPage();
  }

  const legalY = pageHeight - bottomSpace;
  const colWidth = (pageWidth - margin * 2 - 10) / 2;

  // Background
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, legalY, pageWidth - margin * 2, paymentInfoHeight, 'F');

  // Left Column: Bank Details
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, legalY, colWidth, 18, 'F');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('COORDONNÉES BANCAIRES', margin + colWidth / 2, legalY + 12, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Titulaire: ${DEFAULT_EMITTER.name}`, margin + 5, legalY + 28);
  doc.text(`IBAN: ${DEFAULT_EMITTER.iban}`, margin + 5, legalY + 36);
  doc.text(`BIC: ${DEFAULT_EMITTER.bic}`, margin + 5, legalY + 44);

  // Right Column: Conditions
  const rightX = margin + colWidth + 10;
  doc.setFillColor(15, 23, 42);
  doc.rect(rightX, legalY, colWidth, 18, 'F');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('CONDITIONS DE PAIEMENT', rightX + colWidth / 2, legalY + 12, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text('Paiement: À réception de facture', rightX + 5, legalY + 28);
  doc.text('Pénalité de retard: 3 fois le taux légal (art. L. 441-6)', rightX + 5, legalY + 36);
  doc.text('Indemnité forfaitaire de recouvrement: 40 € (art. D. 441-5)', rightX + 5, legalY + 44);
  doc.text('Escompte: Néant', rightX + 5, legalY + 52);

  // Footer
  const drawFooter = (d: typeof doc) => {
    const fY = pageHeight - 12;
    d.setFontSize(7);
    d.setTextColor(148, 163, 184);
    d.setFont('helvetica', 'normal');
    d.text(`${DEFAULT_EMITTER.name} - ${DEFAULT_EMITTER.address} - ${DEFAULT_EMITTER.city} | SIRET: ${DEFAULT_EMITTER.siret} | TVA non applicable, art. 293 B du CGI`, pageWidth / 2, fY, { align: 'center' });
  };

  drawFooter(doc);

  doc.save(`facture-${data.number || Date.now().toString().slice(-8)}.pdf`);
};
