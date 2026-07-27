import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import customerService from '../services/customerService';
import productService from '../services/productService';
import pricingService from '../services/pricingService';
import billService from '../services/billService';
import { formatCurrency } from '../utils/formatters';
import '../styles/CreateBill.css';

function CreateBill() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerPrices, setCustomerPrices] = useState({});
  const [billItems, setBillItems] = useState([]);
  const [pickedProductId, setPickedProductId] = useState('');
  const [pickedQty, setPickedQty] = useState('');
  const [generating, setGenerating] = useState(false);
  const [savedBill, setSavedBill] = useState(null);

  useEffect(() => {
    Promise.all([customerService.getAll(), productService.getAll()]).then(([c, p]) => {
      setCustomers(c);
      setProducts(p);
    });
  }, []);

  const handleCustomerChange = async (customerId) => {
    setSavedBill(null);
    setBillItems([]);
    setPickedProductId('');
    setPickedQty('');
    if (!customerId) {
      setSelectedCustomer(null);
      setCustomerPrices({});
      return;
    }
    const customer = customers.find((c) => String(c.id) === customerId);
    setSelectedCustomer(customer);
    const pricingList = await pricingService.getByCustomer(parseInt(customerId));
    const map = {};
    pricingList.forEach((p) => { map[p.productId] = parseFloat(p.price) || 0; });
    setCustomerPrices(map);
  };

  const getEffectivePrice = (product) => {
    if (customerPrices[product.id] !== undefined) return customerPrices[product.id];
    return parseFloat(product.basePrice) || 0;
  };

  const handleAddItem = () => {
    if (!pickedProductId) { toast.warn('Please select a product'); return; }
    const qty = parseFloat(pickedQty);
    if (!qty || qty <= 0) { toast.warn('Please enter a valid quantity'); return; }
    if (billItems.some((i) => String(i.productId) === pickedProductId)) {
      toast.warn('Product already added. Edit quantity in the table.'); return;
    }
    const product = products.find((p) => String(p.id) === pickedProductId);
    if (!product) return;

    const price = getEffectivePrice(product);
    const subtotal = parseFloat((price * qty).toFixed(2));
    const gstAmount = parseFloat((subtotal * (product.gstRate / 100)).toFixed(2));

    setBillItems((prev) => [...prev, {
      productId: product.id,
      productName: product.name,
      unit: product.unit,
      quantity: qty,
      price,
      gstRate: product.gstRate,
      subtotal,
      gstAmount,
      total: parseFloat((subtotal + gstAmount).toFixed(2)),
    }]);
    setPickedProductId('');
    setPickedQty('');
  };

  const handleRemoveItem = (productId) => {
    setBillItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const handleQtyChange = (productId, newQty) => {
    const qty = parseFloat(newQty);
    if (!qty || qty <= 0) return;
    setBillItems((prev) => prev.map((item) => {
      if (item.productId !== productId) return item;
      const subtotal = parseFloat((item.price * qty).toFixed(2));
      const gstAmount = parseFloat((subtotal * (item.gstRate / 100)).toFixed(2));
      return { ...item, quantity: qty, subtotal, gstAmount, total: parseFloat((subtotal + gstAmount).toFixed(2)) };
    }));
  };

  const previewSubtotal = billItems.reduce((s, i) => s + i.subtotal, 0);
  const previewGst = billItems.reduce((s, i) => s + i.gstAmount, 0);
  const previewTotal = parseFloat((previewSubtotal + previewGst).toFixed(2));

  const handleGenerateBill = async () => {
    if (!selectedCustomer) { toast.warn('Please select a customer'); return; }
    if (billItems.length === 0) { toast.warn('Add at least one product'); return; }
    setGenerating(true);
    try {
      const bill = await billService.create(
        selectedCustomer.id,
        billItems.map((i) => ({ productId: i.productId, quantity: i.quantity }))
      );
      setSavedBill(bill);
      toast.success(`Bill ${bill.billNumber} generated!`);
    } catch {
      toast.error('Failed to generate bill. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleNewBill = () => {
    setSelectedCustomer(null);
    setCustomerPrices({});
    setBillItems([]);
    setPickedProductId('');
    setPickedQty('');
    setSavedBill(null);
  };

  if (savedBill) {
    return (
      <div>
        <div className="page-header">
          <h2>Create Bill</h2>
          <button className="btn btn-secondary" onClick={handleNewBill}>+ New Bill</button>
        </div>
        <div className="card bill-done">
          <p className="bill-done-title">Bill Generated Successfully</p>
          <table className="bill-summary-table">
            <tbody>
              <tr><td>Bill Number</td><td><strong>{savedBill.billNumber}</strong></td></tr>
              <tr><td>Customer</td><td>{savedBill.customerName}</td></tr>
              <tr><td>Items</td><td>{savedBill.billItems ? savedBill.billItems.length : 0}</td></tr>
              <tr><td>Subtotal</td><td>{formatCurrency(savedBill.subtotal)}</td></tr>
              <tr><td>GST Amount</td><td>{formatCurrency(savedBill.gstAmount)}</td></tr>
              <tr><td><strong>Grand Total</strong></td><td><strong>{formatCurrency(savedBill.grandTotal)}</strong></td></tr>
            </tbody>
          </table>
          <div style={{ marginTop: '16px' }}>
            <button
              className="btn btn-primary"
              onClick={async () => {
                try {
                  await billService.downloadPDF(savedBill.id);
                } catch {
                  toast.error('Failed to download PDF. Please try again.');
                }
              }}
            >
              Download PDF
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header"><h2>Create Bill</h2></div>

      <div className="card">
        <p className="step-label">Step 1 &mdash; Select Customer</p>
        <div className="form-group" style={{ maxWidth: '340px', marginBottom: 0 }}>
          <label>Customer</label>
          <select value={selectedCustomer ? selectedCustomer.id : ''} onChange={(e) => handleCustomerChange(e.target.value)}>
            <option value="">-- Select Customer --</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name} &mdash; {c.phone}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedCustomer && (
        <div className="card">
          <p className="step-label">Step 2 &mdash; Add Products</p>
          <div className="add-item-row">
            <div className="form-group" style={{ flex: 2, marginBottom: 0 }}>
              <label>Product</label>
              <select value={pickedProductId} onChange={(e) => setPickedProductId(e.target.value)}>
                <option value="">-- Select Product --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.unit}) &mdash; {formatCurrency(getEffectivePrice(p))} &mdash; GST {p.gstRate}%
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ width: '130px', marginBottom: 0 }}>
              <label>Quantity</label>
              <input type="number" min="0.01" step="0.01" value={pickedQty} onChange={(e) => setPickedQty(e.target.value)} placeholder="e.g. 2" />
            </div>
            <div className="add-btn-wrap">
              <button className="btn btn-primary" onClick={handleAddItem}>Add to Bill</button>
            </div>
          </div>
        </div>
      )}

      {billItems.length > 0 && (
        <div className="card">
          <p className="step-label">Step 3 &mdash; Review &amp; Generate</p>
          <table>
            <thead>
              <tr>
                <th>Product</th><th>Rate</th><th>GST%</th><th>Qty</th>
                <th>Subtotal</th><th>GST Amt</th><th>Total</th><th></th>
              </tr>
            </thead>
            <tbody>
              {billItems.map((item) => (
                <tr key={item.productId}>
                  <td>{item.productName} <span style={{ color: '#888', fontSize: '12px' }}>({item.unit})</span></td>
                  <td>{formatCurrency(item.price)}</td>
                  <td>{item.gstRate}%</td>
                  <td>
                    <input type="number" min="0.01" step="0.01" value={item.quantity}
                      onChange={(e) => handleQtyChange(item.productId, e.target.value)}
                      className="qty-input" />
                  </td>
                  <td>{formatCurrency(item.subtotal)}</td>
                  <td>{formatCurrency(item.gstAmount)}</td>
                  <td><strong>{formatCurrency(item.total)}</strong></td>
                  <td>
                    <button className="btn btn-danger" style={{ padding: '3px 8px', fontSize: '12px' }} onClick={() => handleRemoveItem(item.productId)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="bill-totals-wrap">
            <table className="totals-table">
              <tbody>
                <tr><td>Subtotal</td><td>{formatCurrency(previewSubtotal)}</td></tr>
                <tr><td>GST Amount</td><td>{formatCurrency(previewGst)}</td></tr>
                <tr className="grand-row"><td>Grand Total</td><td>{formatCurrency(previewTotal)}</td></tr>
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '16px' }}>
            <button className="btn btn-success" onClick={handleGenerateBill} disabled={generating} style={{ fontSize: '14px', padding: '9px 20px' }}>
              {generating ? 'Generating...' : 'Generate Bill'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateBill;