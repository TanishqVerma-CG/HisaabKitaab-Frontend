import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import productService from '../services/productService';

function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productService.getAll();
      setProducts(data);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const addProduct = async (data) => {
    const item = await productService.create(data);
    setProducts((prev) => [...prev, item]);
    return item;
  };

  const updateProduct = async (id, data) => {
    const item = await productService.update(id, data);
    setProducts((prev) => prev.map((p) => (p.id === id ? item : p)));
    return item;
  };

  const deleteProduct = async (id) => {
    await productService.delete(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  return { products, loading, addProduct, updateProduct, deleteProduct, refetch: loadProducts };
}

export default useProducts;
