import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import OrderCard from '../components/OrderCard';

export default function AdminDashboard() {
  const [tab, setTab] = useState('orders');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [fuels, setFuels] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [newFuel, setNewFuel] = useState({ name: '', pricePerLitre: '' });
  const [prices, setPrices] = useState({});
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      const [s, o, u, f] = await Promise.all([
        api.get('/users/stats'),
        api.get('/orders', { params: statusFilter ? { status: statusFilter } : {} }),
        api.get('/users'),
        api.get('/fuels'),
      ]);
      setStats(s.data.stats);
      setOrders(o.data.orders);
      setUsers(u.data.users);
      setFuels(f.data.fuels);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  useEffect(() => { loadAll(); }, [statusFilter]);

  const run = async (fn) => {
    setError('');
    try {
      await fn();
      loadAll();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const addFuel = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post('/fuels', { name: newFuel.name, pricePerLitre: Number(newFuel.pricePerLitre) });
      setNewFuel({ name: '', pricePerLitre: '' });
    });
  };

  return (
    <div className="page">
      {stats && (
        <div className="stats">
          <div><strong>{stats.orders}</strong><span>Orders</span></div>
          <div><strong>{stats.delivered}</strong><span>Delivered</span></div>
          <div><strong>{stats.customers}</strong><span>Customers</span></div>
          <div><strong>{stats.drivers}</strong><span>Drivers</span></div>
          <div><strong>Rs {stats.revenue.toLocaleString()}</strong><span>Revenue</span></div>
        </div>
      )}

      <div className="tabs">
        {['orders', 'fuels', 'users'].map((t) => (
          <button key={t} className={tab === t ? 'tab active' : 'tab'} onClick={() => setTab(t)}>
            {t === 'orders' ? 'All orders' : t === 'fuels' ? 'Fuel prices' : 'Users'}
          </button>
        ))}
      </div>
      {error && <div className="alert">{error}</div>}

      {tab === 'orders' && (
        <section>
          <label className="inline">Filter
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="on_the_way">On the way</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          {orders.length === 0 && <p className="muted">No orders match this filter.</p>}
          <div className="cards">
            {orders.map((o) => <OrderCard key={o._id} order={o} showCustomer showDriver />)}
          </div>
        </section>
      )}

      {tab === 'fuels' && (
        <section className="grid-2">
          <div className="panel">
            <h3>Add fuel type</h3>
            <form onSubmit={addFuel}>
              <label>Name<input value={newFuel.name} onChange={(e) => setNewFuel({ ...newFuel, name: e.target.value })} required /></label>
              <label>Price per litre (Rs)<input type="number" min="1" value={newFuel.pricePerLitre} onChange={(e) => setNewFuel({ ...newFuel, pricePerLitre: e.target.value })} required /></label>
              <button className="btn">Add fuel</button>
            </form>
          </div>
          <div>
            {fuels.map((f) => (
              <div className="order" key={f._id}>
                <div className="order-top">
                  <strong>{f.name}</strong>
                  <span className="muted">{f.isActive ? 'Active' : 'Hidden'}</span>
                </div>
                <div className="row">
                  <input type="number" min="1" value={prices[f._id] ?? f.pricePerLitre} onChange={(e) => setPrices({ ...prices, [f._id]: e.target.value })} />
                  <button className="btn" onClick={() => run(() => api.put(`/fuels/${f._id}`, { pricePerLitre: Number(prices[f._id] ?? f.pricePerLitre) }))}>Save price</button>
                  <button className="btn btn-ghost" onClick={() => run(() => api.put(`/fuels/${f._id}`, { isActive: !f.isActive }))}>{f.isActive ? 'Hide' : 'Show'}</button>
                  <button className="btn btn-danger" onClick={() => window.confirm(`Delete ${f.name}?`) && run(() => api.delete(`/fuels/${f._id}`))}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'users' && (
        <section>
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.email}</td><td>{u.phone}</td><td>{u.role}</td>
                  <td>
                    {u.role !== 'admin' && (
                      <button className="btn btn-danger" onClick={() => window.confirm(`Delete ${u.name}?`) && run(() => api.delete(`/users/${u._id}`))}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
