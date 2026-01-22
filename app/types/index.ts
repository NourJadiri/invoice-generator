export interface EmitterInfo {
  name: string;
  address: string;
  city: string;
  siret: string;
  email: string;
  phone: string;
}

export interface ClientInfo {
  name: string;
  address: string;
  city: string;
  siret: string;
  email: string;
}

export interface InvoiceLine {
  id: string;
  description: string;
  price: number;
}

export interface InvoiceData {
  lines: InvoiceLine[];
  hasVat: boolean;
  vatPercentage: number;
  client: ClientInfo;
}

export const DEFAULT_EMITTER: EmitterInfo = {
  name: 'Mohamed-Nour Eljadiri',
  address: '34 Rue Antoine Charial',
  city: '69003 Lyon',
  siret: '932 108 723 00010',
  email: 'mednour.eljadiri@gmail.com',
  phone: '+33 7 49 49 43 03',
};

export type InvoiceDataChangeHandler = (data: InvoiceData) => void;
