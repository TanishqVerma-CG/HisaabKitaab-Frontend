import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import './Layout.css';

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const close = () => setSidebarOpen(false);

  return (
    <div className="app-container">

      {/* mobile top bar */}
      <div className="mobile-topbar">
        <button className="hamburger" onClick={() => setSidebarOpen(o => !o)}>&#9776;</button>
        <span className="mobile-brand">HisaabKitaab</span>
      </div>

      {/* dim overlay behind sidebar on mobile */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={close} />}

      <aside className={`sidebar${sidebarOpen ? ' sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-title">HisaabKitaab</div>
          <div className="brand-sub">Shop Billing System</div>
        </div>
        <nav className="sidebar-nav">
          <NavLink to="/" end onClick={close}>Dashboard</NavLink>
          <NavLink to="/customers" onClick={close}>Customers</NavLink>
          <NavLink to="/products" onClick={close}>Products</NavLink>
          <NavLink to="/pricing" onClick={close}>Customer Pricing</NavLink>
          <NavLink to="/bills/create" onClick={close}>Create Bill</NavLink>
          <NavLink to="/bills/history" onClick={close}>Bill History</NavLink>
        </nav>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
