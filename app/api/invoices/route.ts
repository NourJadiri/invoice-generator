import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function GET() {
  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        client: true,
        lines: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(invoices);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientId, client: clientData, lines, hasVat, vatPercentage } = body;

    if (!clientId && !clientData) {
      return NextResponse.json({ error: 'Client information is required' }, { status: 400 });
    }

    const lineItems = lines.map((line: { description: string; price: number }) => ({
      description: line.description,
      price: line.price,
    }));

    const subtotal = lineItems.reduce((sum: number, line: { price: number }) => sum + line.price, 0);
    const vatAmount = hasVat ? subtotal * (vatPercentage / 100) : 0;
    const total = subtotal + vatAmount;

    const invoiceNumber = `INV-${Date.now().toString().slice(-8)}`;

    const invoice = await prisma.invoice.create({
      data: {
        number: invoiceNumber,
        subtotal,
        vatPercentage: hasVat ? vatPercentage : null,
        vatAmount: hasVat ? vatAmount : null,
        total,
        hasVat,
        client: clientId 
          ? { connect: { id: clientId } }
          : { 
              create: {
                name: clientData.name,
                address: clientData.address,
                city: clientData.city,
                siret: clientData.siret,
                email: clientData.email,
              }
            },
        lines: {
          create: lineItems,
        },
      },
      include: {
        client: true,
        lines: true,
      },
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error) {
    console.error('Error creating invoice:', error);
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 });
  }
}
