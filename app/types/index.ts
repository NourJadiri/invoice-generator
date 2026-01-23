export interface EmitterInfo {
  name: string;
  address: string;
  city: string;
  siret: string;
  email: string;
  phone: string;
  iban: string;
  bic: string;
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
  id?: string;
  number?: string;
  issueDate?: string;
  lines: InvoiceLine[];
  hasVat: boolean;
  vatPercentage: number;
  client: ClientInfo;
  serviceDate?: string;
}

export const DEFAULT_EMITTER: EmitterInfo = {
  name: 'Mohamed-Nour Eljadiri EI',
  address: '34 Rue Antoine Charial',
  city: '69003 Lyon',
  siret: '932 108 723 00010',
  email: 'mednour.eljadiri@gmail.com',
  phone: '+33 7 49 49 43 03',
  iban: 'FR10 3000 2010 6900 0008 2075 U91',
  bic: 'CRLYFRPP',
};

export type InvoiceDataChangeHandler = (data: InvoiceData) => void;
