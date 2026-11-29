import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import OrderCard from '../components/OrderCard';

const DELIVERY_CHARGE = 200; // display only, the server calculates the real total

export default function CustomerDashboard() {
  const [fuels, setFuels] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ fuelType: '', litres: 10, address: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [f, o] = await Promise.all([api.get('/fuels'), api.get('/orders/my')]);
      setFuels(f.data.fuels);
      setOrders(o.data.orders);
      setForm((prev) => ({ ...prev, fuelType: prev.fuelType || f.data.fuels[0]?._id || '' }));
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Auto-refresh so the customer sees tracking updates
  useEffect(() => {
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  const selected = fuels.find((f) => f._id === form.fuelType);
  const estimate = selected ? selected.pricePerLitre * Number(form.litres || 0) + DELIVERY_CHARGE : 0;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const placeOrder = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    try {
      await api.post('/orders', { ...form, litres: Number(form.litres) });
      setMsg({ type: 'success', text: 'Order placed. A driver will accept it soon.' });
      setForm((p) => ({ ...p, address: '' }));
      load();
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    }
  };

  const cancel = async (id) => {
    try {
      await api.put(`/orders/${id}/cancel`);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    }
  };

  return (
    <div className="page grid-2">
      <section className="panel">
        <h2>Order fuel</h2>
        {msg.text && <div className={msg.type === 'error' ? 'alert' : 'success'}>{msg.text}</div>}
        <form onSubmit={placeOrder}>
          <label>Fuel
            <select name="fuelType" value={form.fuelType} onChange={handleChange} required>
              {fuels.map((f) => <option key={f._id} value={f._id}>{f.name} - Rs {f.pricePerLitre}/L</option>)}
            </select>
          </label>
          <label>Litres (5 to 100)
            <input name="litres" type="number" min="5" max="100" value={form.litres} onChange={handleChange} required />
          </label>
          <label>Delivery address
            <textarea name="address" rows="3" value={form.address} onChange={handleChange} required />
          </label>
          <p className="total">Estimated total: Rs {estimate.toLocaleString()}</p>
          <button className="btn" disabled={!fuels.length}>Place order</button>
        </form>
      </section>

      <section>
        <h2>My orders</h2>
        {loading && <p className="muted">Loading...</p>}
        {!loading && orders.length === 0 && <p className="muted">No orders yet. Place your first one on the left.</p>}
        {orders.map((o) => (
          <OrderCard key={o._id} order={o} showDriver>
            {['pending', 'accepted'].includes(o.status) && (
              <button className="btn btn-danger" onClick={() => cancel(o._id)}>Cancel order</button>
            )}
          </OrderCard>
        ))}
      </section>
    </div>
  );
}
