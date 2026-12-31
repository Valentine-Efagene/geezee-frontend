import { PlainLink } from "@/components/ui/plain-link";
import { deliveryLabel, isFulfilled, type Tracking } from "@/lib/delivery";
import { formatDay } from "@/lib/delivery-times";
import { formatLagosDateTime } from "@/lib/lagos-time";

/** Who has the parcel, and what has happened to it so far. */
export function OrderTracking({ tracking }: { tracking: Tracking | null }) {
  if (!tracking) return null;
  const { courier, deliveryCode, events } = tracking;

  return (
    <div className="mt-6 space-y-6 text-sm">
      {deliveryCode ? (
        <div>
          <p className="text-xs uppercase tracking-wide text-stone-500">
            Delivery code
          </p>
          <p className="mt-1 font-mono text-2xl tracking-[0.2em] text-stone-900">
            {deliveryCode}
          </p>
          <p className="mt-1 text-stone-600">
            Give this to the rider once you have your parcel.
          </p>
        </div>
      ) : tracking.status === "out_for_delivery" ? (
        <p className="text-stone-700">
          Your delivery code is in the email we sent you. Give it to the rider
          once you have your parcel.
        </p>
      ) : null}
      {courier?.riderName || courier?.riderPhone ? (
        <div>
          <p className="text-xs uppercase tracking-wide text-stone-500">Rider</p>
          <p className="mt-1 text-stone-800">
            {courier.riderName}
            {courier.riderName && courier.riderPhone ? " · " : ""}
            {courier.riderPhone ? (
              <PlainLink href={`tel:${courier.riderPhone}`} tone="emphasis" size="md">
                {courier.riderPhone}
              </PlainLink>
            ) : null}
          </p>
        </div>
      ) : null}
      {courier?.company || courier?.trackingNumber ? (
        <div>
          <p className="text-xs uppercase tracking-wide text-stone-500">
            Delivery company
          </p>
          <p className="mt-1 text-stone-800">
            {[courier.company, courier.trackingNumber].filter(Boolean).join(" · ")}
          </p>
        </div>
      ) : null}
      {isFulfilled(tracking) ? (
        <p className="text-stone-700">
          Need to send something back?{" "}
          <PlainLink href="/policies/returns" tone="default">
            See how returns work
          </PlainLink>
        </p>
      ) : null}
      <DeliveryHistory events={events} />
    </div>
  );
}

export function DeliveryHistory({ events }: { events: Tracking["events"] }) {
  return (
    <ol className="space-y-3 border-l border-stone-200 pl-4">
      {events.map((event) => (
        <li key={event.createdAt}>
          <p className="font-medium text-stone-900">
            {deliveryLabel(event.status)}
            {event.correction ? " (corrected)" : null}
          </p>
          {event.reason ? (
            <p className="break-words text-stone-700">Reason: {event.reason}</p>
          ) : null}
          {event.note ? (
            <p className="break-words text-stone-700">{event.note}</p>
          ) : null}
          {event.retryOn ? (
            <p className="text-stone-700">Next try: {formatDay(event.retryOn)}</p>
          ) : null}
          <p className="text-xs text-stone-500">
            {formatLagosDateTime(event.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  );
}
