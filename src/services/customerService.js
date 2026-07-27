import api from './api';

const customerService = {
  async getAll() {
    const res = await api.get('/Parties');
    return res.data.filter((p) => p.isCustomer);
  },

  async getById(id) {
    const res = await api.get(`/Parties/${id}`);
    return res.data;
  },

  async create(data) {
    const res = await api.post('/Parties', {
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      address: data.address || null,
      gstNumber: data.gstNumber || null,
      isCustomer: true,
      isSupplier: false,
    });
    return res.data;
  },

  async update(id, data) {
    const res = await api.put(`/Parties/${id}`, {
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      address: data.address || null,
      gstNumber: data.gstNumber || null,
      isCustomer: true,
      isSupplier: data.isSupplier || false,
    });
    return res.data;
  },

  async delete(id) {
    await api.delete(`/Parties/${id}`);
    return { success: true };
  },
};

export default customerService;