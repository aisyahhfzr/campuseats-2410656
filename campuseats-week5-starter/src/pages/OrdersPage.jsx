import { Link } from "react-router"
import { useMyOrders } from "../hooks/useMyOrders.js"
import { Loading, ErrorMessage } from "../components/Status.jsx"
import OrderStatus from "../components/OrderStatus.jsx"
import OrderActions from "../components/OrderActions.jsx"

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()
  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} />

  if (orders.length === 0) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="muted">
          No orders yet. <Link to="/">Browse vendors</Link>
        </p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My orders</h2>

      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <p className="cart-name">
              {order.vendorName} · pickup {order.pickupTime}
            </p>
            <p className="muted">
              {(order.items ?? []).map((i) => `${i.qty}× ${i.name}`).join(", ")}
            </p>
            <p className="price">RM {Number(order.total ?? 0).toFixed(2)}</p>
            <OrderStatus status={order.status} />
            {order.status === "Received" && <OrderActions order={order} />}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default OrdersPage
