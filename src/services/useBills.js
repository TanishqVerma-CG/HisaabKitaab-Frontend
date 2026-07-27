import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import billService from '../services/billService';

function useBills() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBills = useCallback(async () => {
    setLoading(true);
    try {
      const data = await billService.getAll();
      setBills(data);
    } catch {
      toast.error('Failed to load bills');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBills();
  }, [loadBills]);

  const createBill = async (customerId, billItems) => {
    const bill = await billService.create(customerId, billItems);
    setBills((prev) => [...prev, bill]);
    return bill;
  };

  return { bills, loading, createBill, refetch: loadBills };
}

export default useBills;