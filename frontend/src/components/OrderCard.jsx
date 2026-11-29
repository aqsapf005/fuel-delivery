import StatusBadge from './StatusBadge';

const money = (n) => `Rs ${Number(n).toLocaleString()}`;

// Shared card used by all three dashboards. "children" is where action buttons go.
export default function OrderCard({ order, showCustomer, showDriver, children }) {
  return (
    <div className="order">
      <div className="order-top">
        <strong>{order.litres} L {order.fuelType?.name}</strong>
        <StatusBadge status={order.status} />
      </div>
      <p className="muted">{order.address}</p>
      <p className="muted">
        {money(order.pricePerLitre)}/L + {money(order.deliveryCharge)} delivery = <strong>{money(order.totalPrice)}</strong>
      </p>
      {showCustomer && order.customer && <p className="muted">Customer: {order.customer.name} ({order.customer.phone})</p>}
      {showDriver && <p className="muted">Driver: {order.driver ? `${order.driver.name} (${order.driver.phone})` : 'Not assigned yet'}</p>}
      <p className="muted small">{new Date(order.createdAt).toLocaleString()}</p>
      {children && <div className="actions">{children}</div>}
    </div>
  );
}
