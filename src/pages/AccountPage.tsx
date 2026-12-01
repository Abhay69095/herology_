import { Link } from 'react-router-dom';
import { PackageCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../config/brand';
import { GoogleChatConcierge } from '../components/GoogleChatConcierge';

export function AccountPage() {
  const { orders } = useStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#1E1918]/10 pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#790B13] uppercase">
          Collector Portal
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#1E1918] sm:text-5xl">
          Account &amp; Google Chat Concierge
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#5C524E]">
          Connect with HOROLOGY advisors through Google Chat and review your past timepiece acquisitions.
        </p>
      </div>

      <div className="mt-10 space-y-12">
        <GoogleChatConcierge />

        {/* Recent Orders */}
        <section>
          <h2 className="font-serif text-3xl font-medium text-[#1E1918]">
            Order Archive
          </h2>
          {orders.length === 0 ? (
            <div className="mt-5 border border-[#1E1918]/12 bg-[#FFF9F0] p-8 text-center">
              <PackageCheck className="mx-auto h-9 w-9 text-[#790B13]/60" />
              <p className="mt-3 font-serif text-xl text-[#1E1918]">No orders placed yet</p>
              <p className="mt-1 text-xs text-[#5C524E]">
                Completed orders will appear here with reference numbers and delivery details.
              </p>
              <Link
                to="/collections"
                className="mt-5 inline-block bg-[#790B13] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D]"
              >
                Browse Collections
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="border border-[#1E1918]/12 bg-[#FFF9F0] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E1918]/10 pb-3">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#790B13]">{order.id}</p>
                      <p className="text-xs text-[#5C524E]">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}{' '}
                        · {order.paymentMethod}
                      </p>
                    </div>
                    <span className="font-serif text-2xl font-semibold text-[#1E1918] tabular-nums">
                      {formatINR(order.totals.total)}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#5C524E]">
                    {order.items.map((it) => (
                      <span key={`${it.watchId}-${it.variantId}`}>
                        {it.quantity}× {it.name} ({it.variantName})
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
