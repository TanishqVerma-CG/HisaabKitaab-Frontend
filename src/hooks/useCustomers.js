import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import customerService from '../services/customerService';

function useCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await customerService.getAll();
      setCustomers(data);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const addCustomer = async (data) => {
    const item = await customerService.create(data);
    setCustomers((prev) => [...prev, item]);
    return item;
  };

  const updateCustomer = async (id, data) => {
    const item = await customerService.update(id, data);
    setCustomers((prev) => prev.map((c) => (c.id === id ? item : c)));
    return item;
  };

  const deleteCustomer = async (id) => {
    await customerService.delete(id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  return { customers, loading, addCustomer, updateCustomer, deleteCustomer, refetch: loadCustomers };
}

export default useCustomers;
