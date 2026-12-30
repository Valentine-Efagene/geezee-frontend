import { OrderItemPhoto } from "@/components/order-item-photo";
import { formatEstimate } from "@/lib/delivery-times";
import { formatNgn } from "@/lib/format";
import type { CustomerOrder } from "@/lib/orders";

/** What was bought, what it cost and where it is going. */
export function OrderDetails({ order }: { order: CustomerOrder }) {
  const destination = order.pickup ? order.pickupAddress : order.delivery?.line;
  return (
    <div className="space-y-6 text-sm">
      <div>
        <h2 className="text-xs uppercase tracking-wide text-stone-500">Items</h2>
        <ul className="mt-2 space-y-2">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between gap-4">
              <span className="flex min-w-0 gap-3 text-stone-800">
                <OrderItemPhoto url={item.imageUrl} />
                <span className="min-w-0">
                  {item.productName} · {item.variantLabel} × {item.quantity}
                </span>
              </span>
              <span className="shrink-0 font-medium tabular-nums text-stone-900">
                {formatNgn(item.unitPriceKobo * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-stone-200 pt-3 tabular-nums">
          <Amount label="Subtotal" value={formatNgn(order.subtotalKobo)} />
          <Amount
            label={order.pickup ? "Pickup" : "Delivery"}
            value={
              order.deliveryFeeKobo > 0 ? formatNgn(order.deliveryFeeKobo) : "Free"
            }
          />
          <div className="flex justify-between font-medium text-stone-900">
            <dt>Total</dt>
            <dd>{formatNgn(order.totalKobo)}</dd>
          </div>
        </dl>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2">
        {destination ? (
          <Detail label={order.pickup ? "Pick up from" : "Deliver to"}>
            {order.delivery?.recipientFirstName && !order.pickup ? (
              <span className="block">
                {order.delivery.recipientFirstName}{" "}
                {order.delivery.recipientLastName}
              </span>
            ) : null}
            <span className="whitespace-pre-line">{destination}</span>
          </Detail>
        ) : null}
        {order.deliveryEstimate ? (
          <Detail label="Expected delivery">
            {formatEstimate(order.deliveryEstimate)}
          </Detail>
        ) : null}
      </dl>
    </div>
  );
}

function Amount({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-stone-600">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-stone-500">{label}</dt>
      <dd className="mt-1 text-stone-800">{children}</dd>
    </div>
  );
}
