import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import useCustomers from '../hooks/useCustomers';
import '../styles/Customers.css';

function Customers() {
  const { customers, loading, addCustomer, updateCustomer, deleteCustomer } = useCustomers();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const openAdd = () => {
    setEditing(null);
    reset({ name: '', phone: '', email: '', address: '', gstNumber: '' });
    setShowModal(true);
  };

  const openEdit = (customer) => {
    setEditing(customer);
    reset({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || '',
      address: customer.address || '',
      gstNumber: customer.gstNumber || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    reset();
  };

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await updateCustomer(editing.id, data);
        toast.success('Customer updated successfully');
      } else {
        await addCustomer(data);
        toast.success('Customer added successfully');
      }
      closeModal();
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete customer "${name}"? This cannot be undone.`)) return;
    try {
      await deleteCustomer(id);
      toast.success('Customer deleted');
    } catch {
      toast.error('Failed to delete customer');
    }
  };

  if (loading) return <p style={{ padding: '8px' }}>Loading...</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Customers</h2>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Customer</button>
      </div>

      <div className="card">
        {customers.length === 0 ? (
          <p style={{ color: '#666' }}>No customers yet. Click "Add Customer" to get started.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>GST Number</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c, i) => (
                <tr key={c.id}>
                  <td>{i + 1}</td>
                  <td>{c.name}</td>
                  <td>{c.phone}</td>
                  <td>{c.email || '-'}</td>
                  <td>{c.gstNumber || '-'}</td>
                  <td>{c.address || '-'}</td>
                  <td className="action-cell">
                    <button className="btn btn-secondary" onClick={() => openEdit(c)}>Edit</button>
                    <button className="btn btn-danger" onClick={() => handleDelete(c.id, c.name)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Edit Customer' : 'Add New Customer'}</h3>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="form-group">
                <label>Full Name *</label>
                <input {...register('name', { required: 'Name is required' })} placeholder="e.g. Ramesh Gupta" />
                {errors.name && <span className="error-text">{errors.name.message}</span>}
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input {...register('phone', {
                  required: 'Phone is required',
                  pattern: { value: /^[0-9+\-\s]{7,15}$/, message: 'Enter a valid phone number' },
                })} placeholder="e.g. 9876543210" />
                {errors.phone && <span className="error-text">{errors.phone.message}</span>}
              </div>
              <div className="form-group">
                <label>Email</label>
                <input {...register('email', {
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
                })} type="email" placeholder="e.g. ramesh@example.com" />
                {errors.email && <span className="error-text">{errors.email.message}</span>}
              </div>
              <div className="form-group">
                <label>GST Number</label>
                <input {...register('gstNumber')} placeholder="e.g. 27AAPFU0939F1ZV" />
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea {...register('address')} rows={3} placeholder="Shop address or area" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customers;