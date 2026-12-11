import React, { useState } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  Edit3,
  Trash2,
  LogOut,
  TrendingUp,
  Package,
  AlertTriangle,
  IndianRupee,
  Sun,
  Moon,
  Check,
  X,
  Users,
  UserPlus
} from 'lucide-react';
import { CATEGORIES } from '../data/mockData';

export default function AdminDashboard({
  user,
  products,
  orders,
  users = [],
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  darkMode,
  onToggleDarkMode,
  onLogout
}) {
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics' | 'inventory' | 'orders'
  const [editingProduct, setEditingProduct] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);

  // user CRUD state
  const [editingUser, setEditingUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [userError, setUserError] = useState('');
  const [userForm, setUserForm] = useState({ name: '', email: '', phone: '', password: '' });

  const [formState, setFormState] = useState({
    name: '',
    brand: 'Fashion Store Studio',
    category: 'Sarees',
    price: '',
    originalPrice: '',
    stock: '',
    deliveryDays: 2,
    material: 'Premium Silk / Cotton Blend',
    sizes: 'S, M, L, XL',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    description: ''
  });

  const isCancelled = (o) => o.status.includes('Cancelled');
  const totalRevenue = orders.filter((o) => !isCancelled(o)).reduce((sum, o) => sum + o.total, 0);
  const outOfStockCount = products.filter((p) => p.stock === 0).length;
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const totalWeeklySold = products.reduce((sum, p) => sum + (p.soldWeekly || 0), 0);
  const totalMonthlySold = products.reduce((sum, p) => sum + (p.soldMonthly || 0), 0);

  const categoryStats = CATEGORIES.filter((c) => c !== 'All').map((cat) => {
    const catProducts = products.filter((p) => p.category === cat);
    const stockLeft = catProducts.reduce((s, p) => s + p.stock, 0);
    const weeklySold = catProducts.reduce((s, p) => s + (p.soldWeekly || 0), 0);
    const monthlySold = catProducts.reduce((s, p) => s + (p.soldMonthly || 0), 0);
    return { category: cat, count: catProducts.length, stockLeft, weeklySold, monthlySold };
  });

  const openCreateForm = () => {
    setEditingProduct(null);
    setFormState({
      name: '',
      brand: 'Fashion Store Studio',
      category: 'Sarees',
      price: '',
      originalPrice: '',
      stock: 15,
      deliveryDays: 2,
      material: 'Premium Fabric',
      sizes: 'S, M, L, XL',
      image: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80',
      description: 'Crafted for comfort and timeless festive elegance.'
    });
    setShowFormModal(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);
    setFormState({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice,
      stock: product.stock,
      deliveryDays: product.deliveryDays,
      material: product.material,
      sizes: product.sizes.join(', '),
      image: product.image,
      description: product.description
    });
    setShowFormModal(true);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const payload = {
      id: editingProduct ? editingProduct.id : `FS-${Math.floor(200 + Math.random() * 800)}`,
      name: formState.name,
      brand: formState.brand,
      category: formState.category,
      price: Number(formState.price),
      originalPrice: Number(formState.originalPrice) || Number(formState.price) + 700,
      rating: editingProduct ? editingProduct.rating : 4.7,
      reviewsCount: editingProduct ? editingProduct.reviewsCount : 42,
      sizes: formState.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      stock: Number(formState.stock),
      deliveryDays: Number(formState.deliveryDays),
      soldWeekly: editingProduct ? editingProduct.soldWeekly : 5,
      soldMonthly: editingProduct ? editingProduct.soldMonthly : 18,
      material: formState.material,
      description: formState.description,
      image: formState.image
    };

    if (editingProduct) {
      onUpdateProduct(payload);
    } else {
      onAddProduct(payload);
    }
    setShowFormModal(false);
  };

  const openCreateUser = () => {
    setEditingUser(null);
    setUserError('');
    setUserForm({ name: '', email: '', phone: '', password: '' });
    setShowUserModal(true);
  };

  const openEditUser = (u) => {
    setEditingUser(u);
    setUserError('');
    setUserForm({ name: u.name, email: u.email, phone: u.phone || '', password: u.password });
    setShowUserModal(true);
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    const email = userForm.email.trim().toLowerCase();
    if (userForm.password.length < 4) {
      setUserError('Password must be at least 4 characters.');
      return;
    }
    if (!editingUser && users.some((u) => u.email.toLowerCase() === email)) {
      setUserError('A user with this email already exists.');
      return;
    }
    if (editingUser) {
      onUpdateUser({
        id: editingUser.id,
        name: userForm.name.trim(),
        phone: userForm.phone.trim(),
        password: userForm.password
      });
    } else {
      onAddUser({
        name: userForm.name.trim(),
        email,
        phone: userForm.phone.trim(),
        password: userForm.password
      });
    }
    setShowUserModal(false);
  };

  const findProduct = (item) => products.find((p) => p.id === item.productId || p.name === item.name);

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-brand">
          <LayoutDashboard size={22} />
          <div>
            <h2>Fashion Store — Admin Command Center</h2>
            <span>Signed in as {user.name}</span>
          </div>
        </div>

        <div className="admin-nav-tabs">
          <button
            type="button"
            className={activeTab === 'analytics' ? 'active' : ''}
            onClick={() => setActiveTab('analytics')}
          >
            Sales & Stock Analytics
          </button>
          <button
            type="button"
            className={activeTab === 'inventory' ? 'active' : ''}
            onClick={() => setActiveTab('inventory')}
          >
            CRUD Product Manager ({products.length})
          </button>
          <button
            type="button"
            className={activeTab === 'orders' ? 'active' : ''}
            onClick={() => setActiveTab('orders')}
          >
            Customer Orders ({orders.length})
          </button>
          <button
            type="button"
            className={activeTab === 'users' ? 'active' : ''}
            onClick={() => setActiveTab('users')}
          >
            User Manager ({users.length})
          </button>
        </div>

        <div className="admin-top-actions">
          <button type="button" className="nav-icon-btn" onClick={onToggleDarkMode}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button type="button" className="logout-btn" onClick={onLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      <main className="admin-main">
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon pink">
              <IndianRupee size={22} />
            </div>
            <div>
              <span>Total Store Revenue</span>
              <h3>₹{totalRevenue.toLocaleString('en-IN')}</h3>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon purple">
              <TrendingUp size={22} />
            </div>
            <div>
              <span>Weekly / Monthly Sold</span>
              <h3>
                {totalWeeklySold} / {totalMonthlySold} units
              </h3>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon blue">
              <Package size={22} />
            </div>
            <div>
              <span>Total Orders Processed</span>
              <h3>{orders.length} Orders</h3>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon amber">
              <AlertTriangle size={22} />
            </div>
            <div>
              <span>Out of Stock / Low Stock</span>
              <h3>
                {outOfStockCount} Out • {lowStockCount} Low
              </h3>
            </div>
          </div>
        </div>

        {activeTab === 'analytics' && (
          <div className="admin-panel-card animate-fade">
            <div className="panel-header">
              <h3>Category-Wise Inventory, Weekly & Monthly Sales Breakdown</h3>
              <button type="button" className="btn-primary-gradient" onClick={openCreateForm}>
                <PlusCircle size={17} /> Add New Item
              </button>
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Listed Styles</th>
                    <th>Available Stock</th>
                    <th>Sold This Week</th>
                    <th>Sold This Month</th>
                    <th>Restock Alert</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryStats.map((row) => (
                    <tr key={row.category}>
                      <td>
                        <strong>{row.category}</strong>
                      </td>
                      <td>{row.count} items</td>
                      <td>{row.stockLeft} units</td>
                      <td>{row.weeklySold} sold</td>
                      <td>{row.monthlySold} sold</td>
                      <td>
                        {row.stockLeft <= 5 ? (
                          <span className="status-badge danger">Material Restock Needed</span>
                        ) : (
                          <span className="status-badge ok">Healthy Stock</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="admin-panel-card animate-fade">
            <div className="panel-header">
              <h3>Product Catalog — Create, Read, Update & Delete (CRUD)</h3>
              <button type="button" className="btn-primary-gradient" onClick={openCreateForm}>
                <PlusCircle size={17} /> Create New Product
              </button>
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Product & ID</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Weekly / Monthly</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        <img src={prod.image} alt={prod.name} className="table-thumb" />
                      </td>
                      <td>
                        <strong>{prod.name}</strong>
                        <div className="sub-id">{prod.id} • {prod.brand}</div>
                      </td>
                      <td>{prod.category}</td>
                      <td>₹{prod.price.toLocaleString('en-IN')}</td>
                      <td>
                        <span className={`status-badge ${prod.stock === 0 ? 'danger' : prod.stock <= 5 ? 'warn' : 'ok'}`}>
                          {prod.stock === 0 ? 'Out of Stock' : `${prod.stock} in stock`}
                        </span>
                      </td>
                      <td>
                        {prod.soldWeekly} / {prod.soldMonthly}
                      </td>
                      <td>
                        <div className="crud-btns">
                          <button
                            type="button"
                            className="crud-edit"
                            onClick={() => openEditForm(prod)}
                            title="Update Product"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            className="crud-del"
                            onClick={() => onDeleteProduct(prod.id)}
                            title="Delete Product"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="admin-panel-card animate-fade">
            <div className="panel-header">
              <h3>Customer Orders — Product & Buyer Details</h3>
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>User Details</th>
                    <th>Product Details</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Delivery Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id} className={isCancelled(ord) ? 'row-cancelled' : ''}>
                      <td>
                        <strong>{ord.id}</strong>
                        <div className="sub-id">{ord.orderDate}</div>
                        {ord.source && <span className="source-pill">{ord.source}</span>}
                      </td>
                      <td>
                        <strong>{ord.customerName}</strong>
                        <div className="sub-id">Account: {ord.userEmail || ord.customerEmail}</div>
                        {ord.customerPhone && <div className="sub-id">Phone: {ord.customerPhone}</div>}
                        <div className="sub-id">{ord.address}</div>
                      </td>
                      <td>
                        {ord.items.map((i, idx) => {
                          const prod = findProduct(i);
                          const img = i.image || (prod && prod.image);
                          return (
                            <div key={idx} className="order-product-row">
                              {img && <img src={img} alt={i.name} className="table-thumb" />}
                              <div>
                                <strong>{i.name}</strong>
                                <div className="sub-id">
                                  {i.productId || (prod && prod.id) || '—'} • {i.category || (prod && prod.category) || ''}
                                </div>
                                <div className="sub-id">
                                  Size {i.size} • Qty {i.qty} • ₹{(i.price || 0).toLocaleString('en-IN')} each
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </td>
                      <td>
                        <strong>₹{ord.total.toLocaleString('en-IN')}</strong>
                      </td>
                      <td>{ord.paymentMethod}</td>
                      <td>
                        {isCancelled(ord) ? (
                          <div>
                            <span className="status-badge danger">Cancelled by Customer</span>
                            {ord.cancelReason && <div className="sub-id">Reason: {ord.cancelReason}</div>}
                            {ord.cancelledAt && <div className="sub-id">{ord.cancelledAt}</div>}
                          </div>
                        ) : (
                          <select
                            className="status-select"
                            value={ord.status}
                            onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value)}
                          >
                            <option value="Order Confirmed & Packed">Order Confirmed & Packed</option>
                            <option value="Shipped from Boutique">Shipped from Boutique</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="admin-panel-card animate-fade">
            <div className="panel-header">
              <h3>
                <Users size={18} /> User Manager — Create, Read, Update & Delete (CRUD)
              </h3>
              <button type="button" className="btn-primary-gradient" onClick={openCreateUser}>
                <UserPlus size={17} /> Add New User
              </button>
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Contact</th>
                    <th>Joined</th>
                    <th>Orders</th>
                    <th>Total Spent</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={6}>No users yet. Click “Add New User”.</td>
                    </tr>
                  )}
                  {users.map((u) => {
                    const userOrders = orders.filter((o) => (o.userEmail || o.customerEmail) === u.email);
                    const spent = userOrders.filter((o) => !isCancelled(o)).reduce((sum, o) => sum + o.total, 0);
                    return (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.name}</strong>
                          <div className="sub-id">{u.id}</div>
                        </td>
                        <td>
                          <div>{u.email}</div>
                          <div className="sub-id">{u.phone || 'No phone added'}</div>
                        </td>
                        <td>{u.joined}</td>
                        <td>{userOrders.length}</td>
                        <td>₹{spent.toLocaleString('en-IN')}</td>
                        <td>
                          <div className="crud-btns">
                            <button
                              type="button"
                              className="crud-edit"
                              onClick={() => openEditUser(u)}
                              title="Update User"
                            >
                              <Edit3 size={15} />
                            </button>
                            {confirmDeleteId === u.id ? (
                              <>
                                <button
                                  type="button"
                                  className="crud-del confirm"
                                  onClick={() => {
                                    onDeleteUser(u.id);
                                    setConfirmDeleteId(null);
                                  }}
                                >
                                  Confirm
                                </button>
                                <button type="button" className="crud-edit" onClick={() => setConfirmDeleteId(null)}>
                                  <X size={15} />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className="crud-del"
                                onClick={() => setConfirmDeleteId(u.id)}
                                title="Delete User"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {showFormModal && (
        <div className="modal-backdrop" onClick={() => setShowFormModal(false)}>
          <div className="modal-card admin-crud-modal animate-pop" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close-btn" onClick={() => setShowFormModal(false)}>
              <X size={20} />
            </button>
            <h3>{editingProduct ? `Update Product (${editingProduct.id})` : 'Add New Fashion Item'}</h3>

            <form onSubmit={handleSaveProduct} className="crud-form">
              <div className="form-2col">
                <div className="input-group">
                  <label>Item Title *</label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Category *</label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-3col">
                <div className="input-group">
                  <label>Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formState.price}
                    onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Original MRP (₹)</label>
                  <input
                    type="number"
                    value={formState.originalPrice}
                    onChange={(e) => setFormState({ ...formState, originalPrice: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    value={formState.stock}
                    onChange={(e) => setFormState({ ...formState, stock: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-2col">
                <div className="input-group">
                  <label>Available Sizes (comma separated)</label>
                  <input
                    type="text"
                    value={formState.sizes}
                    onChange={(e) => setFormState({ ...formState, sizes: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Delivery Days</label>
                  <input
                    type="number"
                    value={formState.deliveryDays}
                    onChange={(e) => setFormState({ ...formState, deliveryDays: e.target.value })}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Product Image URL *</label>
                <input
                  type="url"
                  required
                  value={formState.image}
                  onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label>Description</label>
                <input
                  type="text"
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                />
              </div>

              <button type="submit" className="btn-primary-gradient full-width">
                <Check size={17} /> {editingProduct ? 'Save Changes' : 'Publish to Store'}
              </button>
            </form>
          </div>
        </div>
      )}

      {showUserModal && (
        <div className="modal-backdrop" onClick={() => setShowUserModal(false)}>
          <div className="modal-card admin-crud-modal animate-pop" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close-btn" onClick={() => setShowUserModal(false)}>
              <X size={20} />
            </button>
            <h3>{editingUser ? `Update User (${editingUser.id})` : 'Add New User'}</h3>

            {userError && <div className="auth-alert error">{userError}</div>}

            <form onSubmit={handleSaveUser} className="crud-form">
              <div className="form-2col">
                <div className="input-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={userForm.name}
                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={userForm.phone}
                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-2col">
                <div className="input-group">
                  <label>Email *{editingUser ? ' (cannot be changed)' : ''}</label>
                  <input
                    type="email"
                    required
                    disabled={Boolean(editingUser)}
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Password *</label>
                  <input
                    type="text"
                    required
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary-gradient full-width">
                <Check size={17} /> {editingUser ? 'Save Changes' : 'Create User'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
