import api from './api';

const productService = {
  async getAll() {
    const res = await api.get('/Products');
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/Products/${id}`);
    return res.data;
  },

  async create(data) {
    const res = await api.post('/Products', {
      name: data.name,
      unit: data.unit,
      basePrice: parseFloat(data.basePrice) || 0,
      gstRate: parseFloat(data.gstRate) || 0,
      hsnCode: data.hsnCode || null,
      description: data.description || null,
    });
    return res.data;
  },

  async update(id, data) {
    const res = await api.put(`/Products/${id}`, {
      name: data.name,
      unit: data.unit,
      basePrice: parseFloat(data.basePrice) || 0,
      gstRate: parseFloat(data.gstRate) || 0,
      hsnCode: data.hsnCode || null,
      description: data.description || null,
    });
    return res.data;
  },

  async delete(id) {
    await api.delete(`/Products/${id}`);
    return { success: true };
  },
};

export default productService;