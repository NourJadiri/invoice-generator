import { useState, useEffect, useCallback } from 'react';
import { InvoiceData, ClientInfo } from '../types';

const STORAGE_KEY = 'invoice-data';

const defaultClient: ClientInfo = {
  name: '',
  address: '',
  city: '',
  siret: '',
  email: '',
};

const defaultData: InvoiceData = {
  lines: [],
  hasVat: false,
  vatPercentage: 20,
  client: defaultClient,
};

export const useInvoiceStorage = () => {
  const [data, setData] = useState<InvoiceData>(() => {
    if (typeof window === 'undefined') {
      return defaultData;
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaultData,
          ...parsed,
          client: {
            ...defaultClient,
            ...(parsed.client || {}),
          },
        };
      }
    } catch {
      console.warn('Failed to load invoice data from localStorage');
    }
    return defaultData;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      console.warn('Failed to save invoice data to localStorage');
    }
  }, [data]);

  const clearData = useCallback(() => {
    setData(defaultData);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { data, setData, clearData };
};
