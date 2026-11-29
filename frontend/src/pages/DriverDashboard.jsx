import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import OrderCard from '../components/OrderCard';

export default function DriverDashboard() {
  const [available, setAvailable] = useState([]);
  const [mine, setMine] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [a, m] = await Promise.all([api.get('/orders/available'), api.get('/orders/driver')]);
      setAvailable(a.data.orders);
      setMine(m.data.orders);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  const act = async (url, body) => {
    setError('');
    try {
      await api.put(url, body);
      load();
    } catch (err) {
      setError(errMsg(err));
      load();
    }
  };

  const active = mine.find((o) => ['accepted', 'on_the_way'].includes(o.status));
  const history = mine.filter((o) => !['accepted', 'on_the_way'].includes(o.status));

  return (
    <div className="page grid-2">
      <section>
        <h2>Open orders</h2>
        {error && <div className="alert">{error}</div>}
        {available.length === 0 && <p className="muted">No open orders right now. This list refreshes every 10 seconds.</p>}
        {available.map((o) => (
          <OrderCard key={o._id} order={o} showCustomer>
            <button className="btn" disabled={!!active} onClick={() => act(`/orders/${o._id}/accept`)}>
              {active ? 'Finish current delivery first' : 'Accept order'}
            </button>
          </OrderCard>
        ))}
      </section>

      <section>
        <h2>Current delivery</h2>
        {!active && <p className="muted">You are free. Accept an order to start.</p>}
        {active && (
          <OrderCard order={active} showCustomer>
            {active.status === 'accepted' && (
              <button className="btn" onClick={() => act(`/orders/${active._id}/status`, { status: 'on_the_way' })}>Start trip</button>
            )}
            {active.status === 'on_the_way' && (
              <button className="btn" onClick={() => act(`/orders/${active._id}/status`, { status: 'delivered' })}>Mark delivered</button>
            )}
          </OrderCard>
        )}

        <h2>History</h2>
        {history.length === 0 && <p className="muted">No completed deliveries yet.</p>}
        {history.map((o) => <OrderCard key={o._id} order={o} showCustomer />)}
      </section>
    </div>
  );
}
