import useBills from '../hooks/useBills';
import billService from '../services/billService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import '../styles/BillHistory.css';
import { toast } from 'react-toastify';

function BillHistory() {
  const { bills, loading } = useBills();

  if (loading) return <p style={{ padding: '8px' }}>Loading...</p>;

  const sorted = [...bills].reverse();

  return (
    <div>
      <div className="page-header">
        <h2>Bill History</h2>
        <span style={{ fontSize: '13px', color: '#666' }}>{bills.length} bill(s) total</span>
      </div>

      <div className="card">
        {sorted.length === 0 ? (
          <p style={{ color: '#666' }}>No bills yet. Create a bill first.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Bill No</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Subtotal</th>
                <th>GST</th>
                <th>Grand Total</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((bill, i) => (
                <tr key={bill.id}>
                  <td>{i + 1}</td>
                  <td>{bill.billNumber}</td>
                  <td>{bill.customerName}</td>
                  <td>{bill.billItems ? bill.billItems.length : 0}</td>
                  <td>{formatCurrency(bill.subtotal)}</td>
                  <td>{formatCurrency(bill.gstAmount)}</td>
                  <td><strong>{formatCurrency(bill.grandTotal)}</strong></td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>
                    {formatDateTime(bill.billDate)}
                  </td>
                  <td>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '4px 10px', fontSize: '12px' }}
                      onClick={async () => {
  try {
    await billService.downloadPDF(bill.id);
  } catch {
    toast.error('Failed to download PDF. Please try again.');
  }
}}
                    >
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default BillHistory;