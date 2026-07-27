import api from './api';

const billService = {
  async getAll() {
    const res = await api.get('/Bills');
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/Bills/${id}`);
    return res.data;
  },

  async create(customerId, billItems) {
    const res = await api.post('/Bills', {
      customerId: parseInt(customerId),
      billDate: new Date().toISOString(),
      billItems: billItems.map((item) => ({
        productId: parseInt(item.productId),
        quantity: item.quantity,
      })),
    });
    return res.data; // BillDto with all calculated fields from backend
  },

  async downloadPDF(id) {
  const res = await api.get(`/Bills/${id}/pdf`, { responseType: 'blob' });
  const blob = new Blob([res.data], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bill-${id}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
},
};

export default billService;