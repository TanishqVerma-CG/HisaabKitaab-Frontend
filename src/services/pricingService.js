import api from './api';

const pricingService = {
  async getByCustomer(customerId) {
    const res = await api.get(`/CustomerProductPrices/customer/${customerId}`);
    return res.data; // [{ id, customerId, productId, productName, price }]
  },

  async savePrices(customerId, prices, existingPrices) {
    // prices:         [{ productId, price }]
    // existingPrices: [{ id, productId, price }] — from getByCustomer
    const existingMap = {};
    existingPrices.forEach((p) => {
      existingMap[p.productId] = p;
    });

    const ops = prices.map((p) => {
      const existing = existingMap[p.productId];
      if (existing) {
        return api.put(`/CustomerProductPrices/${existing.id}`, {
          price: parseFloat(p.price) || 0,
        });
      } else {
        return api.post('/CustomerProductPrices', {
          customerId: parseInt(customerId),
          productId: parseInt(p.productId),
          price: parseFloat(p.price) || 0,
        });
      }
    });

    await Promise.all(ops);
    return { success: true };
  },
};

export default pricingService;