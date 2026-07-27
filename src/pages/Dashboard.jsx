import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import customerService from '../services/customerService';
import productService from '../services/productService';
import billService from '../services/billService';
import { formatCurrency } from '../utils/formatters';
import '../styles/Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState({
    customers: 0,
    products: 0,
    bills: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    async function load() {
      const [customers, products, bills] = await Promise.all([
        customerService.getAll(),
        productService.getAll(),
        billService.getAll(),
      ]);
      const totalRevenue = bills.reduce((sum, b) => sum + (b.grandTotal || 0), 0);
      setStats({
        customers: customers.length,
        products: products.length,
        bills: bills.length,
        totalRevenue,
      });
    }
    load();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Customers</div>
          <div className="stat-value">{stats.customers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats.products}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Bills</div>
          <div className="stat-value">{stats.bills}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value revenue">{formatCurrency(stats.totalRevenue)}</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '10px', fontSize: '14px' }}>Quick Links</h3>
        <ul className="quick-links">
          <li><Link to="/customers">&#8594; Manage Customers</Link></li>
          <li><Link to="/products">&#8594; Manage Products</Link></li>
          <li><Link to="/pricing">&#8594; Set Customer Pricing</Link></li>
          <li><Link to="/bills/create">&#8594; Create New Bill</Link></li>
          <li><Link to="/bills/history">&#8594; View Bill History</Link></li>
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;
