import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import customerService from '../services/customerService';
import productService from '../services/productService';
import pricingService from '../services/pricingService';
import { formatCurrency } from '../utils/formatters';
import '../styles/CustomerPricing.css';

function CustomerPricing() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [prices, setPrices] = useState({});         // { productId: price }
  const [existingPrices, setExistingPrices] = useState([]); // raw from API (has id)
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([customerService.getAll(), productService.getAll()]).then(([c, p]) => {
      setCustomers(c);
      setProducts(p);
    });
  }, []);

  const handleCustomerChange = async (customerId) => {
    setSelectedCustomerId(customerId);
    setPrices({});
    setExistingPrices([]);
    if (!customerId) return;

    setLoadingPrices(true);
    try {
      const pricingList = await pricingService.getByCustomer(parseInt(customerId));
      setExistingPrices(pricingList);

      const map = {};
      pricingList.forEach((p) => { map[p.productId] = p.price; });
      // Fill missing with base price
      products.forEach((p) => {
        if (map[p.id] === undefined) map[p.id] = p.basePrice;
      });
      setPrices(map);
    } catch {
      toast.error('Failed to load pricing');
    } finally {
      setLoadingPrices(false);
    }
  };

  const handleSave = async () => {
    if (!selectedCustomerId) {
      toast.warn('Please select a customer first');
      return;
    }
    setSaving(true);
    try {
      const priceList = Object.entries(prices).map(([productId, price]) => ({
        productId: parseInt(productId),
        price: parseFloat(price) || 0,
      }));
      await pricingService.savePrices(parseInt(selectedCustomerId), priceList, existingPrices);
      // Refresh existing prices after save
      const updated = await pricingService.getByCustomer(parseInt(selectedCustomerId));
      setExistingPrices(updated);
      toast.success('Prices saved successfully');
    } catch {
      toast.error('Failed to save prices');
    } finally {
      setSaving(false);
    }
  };

  const selectedCustomer = customers.find((c) => String(c.id) === selectedCustomerId);

  return (
    <div>
      <div className="page-header">
        <h2>Customer Product Pricing</h2>
      </div>

      <div className="card">
        <div className="form-group" style={{ maxWidth: '320px' }}>
          <label>Select Customer</label>
          <select value={selectedCustomerId} onChange={(e) => handleCustomerChange(e.target.value)}>
            <option value="">-- Select a Customer --</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
            ))}
          </select>
        </div>
      </div>

      {selectedCustomerId && (
        <div className="card">
          <div className="pricing-header">
            <span>Setting prices for: <strong>{selectedCustomer ? selectedCustomer.name : ''}</strong></span>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving || products.length === 0}>
              {saving ? 'Saving...' : 'Save All Prices'}
            </button>
          </div>

          {loadingPrices ? (
            <p style={{ marginTop: '12px', color: '#666' }}>Loading prices...</p>
          ) : products.length === 0 ? (
            <p style={{ marginTop: '12px', color: '#666' }}>No products found. Add products first.</p>
          ) : (
            <table style={{ marginTop: '12px' }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Unit</th>
                  <th>Base Price</th>
                  <th>GST</th>
                  <th>Customer Price (&#8377;)</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={p.id}>
                    <td>{i + 1}</td>
                    <td>{p.name}</td>
                    <td>{p.unit}</td>
                    <td>{formatCurrency(p.basePrice)}</td>
                    <td>{p.gstRate}%</td>
                    <td>
                      <input
                        type="number" min="0" step="0.01"
                        value={prices[p.id] !== undefined ? prices[p.id] : p.basePrice}
                        onChange={(e) => setPrices((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        className="price-input"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

export default CustomerPricing;