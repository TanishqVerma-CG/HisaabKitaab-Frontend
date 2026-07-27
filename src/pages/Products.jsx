import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import useProducts from '../hooks/useProducts';
import { formatCurrency } from '../utils/formatters';
import '../styles/Products.css';


const UNITS = ['piece', 'box', 'dozen', 'packet', 'set'];
const GST_RATES = ['0', '5', '12', '18', '28'];

function Products() {
  const { products, loading, addProduct, updateProduct, deleteProduct } = useProducts();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const openAdd = () => {
    setEditing(null);
    reset({ name: '', unit: 'piece', basePrice: '', gstRate: '0', hsnCode: '' });
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    reset({
      name: product.name,
      unit: product.unit,
      basePrice: product.basePrice,
      gstRate: String(product.gstRate),
      hsnCode: product.hsnCode || '',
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
        await updateProduct(editing.id, data);
        toast.success('Product updated successfully');
      } else {
        await addProduct(data);
        toast.success('Product added successfully');
      }
      closeModal();
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete product "${name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(id);
      toast.success('Product deleted');
    } catch {
      toast.error('Failed to delete product');
    }
  };

  if (loading) return <p style={{ padding: '8px' }}>Loading...</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Products</h2>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Product</button>
      </div>

      <div className="card">
        {products.length === 0 ? (
          <p style={{ color: '#666' }}>No products yet. Click "Add Product" to get started.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Product Name</th>
                <th>Unit</th>
                <th>Base Price</th>
                <th>GST Rate</th>
                <th>HSN Code</th>
                <th>Actions</th>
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
                  <td>{p.hsnCode || '-'}</td>
                  <td className="action-cell">
                    <button className="btn btn-secondary" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn btn-danger" onClick={() => handleDelete(p.id, p.name)}>Delete</button>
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
            <h3>{editing ? 'Edit Product' : 'Add New Product'}</h3>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="form-group">
                <label>Product Name *</label>
                <input {...register('name', { required: 'Product name is required' })} placeholder="e.g. Taps, Washbasins, sinks..." />
                {errors.name && <span className="error-text">{errors.name.message}</span>}
              </div>

              <div className="form-group">
                <label>Unit *</label>
                <select {...register('unit', { required: true })}>
                  {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Base Price (&#8377;) *</label>
                <input
                  type="number" min="0" step="0.01"
                  {...register('basePrice', {
                    required: 'Price is required',
                    min: { value: 0, message: 'Price must be 0 or more' },
                  })}
                  placeholder="0.00"
                />
                {errors.basePrice && <span className="error-text">{errors.basePrice.message}</span>}
              </div>

              <div className="form-group">
                <label>GST Rate *</label>
                <select {...register('gstRate', { required: true })}>
                  {GST_RATES.map((r) => <option key={r} value={r}>{r}%</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>HSN Code</label>
                <input {...register('hsnCode')} placeholder="e.g. 1006" />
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

export default Products;