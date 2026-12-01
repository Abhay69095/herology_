import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { WATCHES } from '../data/watches';
import { formatINR } from '../config/brand';
import { getItemUnitPrice } from '../utils/catalog';
import { useStore } from '../context/StoreContext';
import { WatchCard } from '../components/WatchCard';
import { Watch3DCanvas } from '../components/Watch3DCanvas';

export function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();

  const watch = WATCHES.find((w) => w.slug === slug) || WATCHES[0];
  const [activeImage, setActiveImage] = useState(watch.primaryImage);
  const [stageMode, setStageMode] = useState<'gallery' | '3d'>('gallery');
  const [selectedVariantId, setSelectedVariantId] = useState(watch.variants[0].id);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setActiveImage(watch.primaryImage);
    setSelectedVariantId(watch.variants[0].id);
    setQuantity(1);
    setStageMode('gallery');
    window.scrollTo(0, 0);
  }, [watch]);

  const activeVariant =
    watch.variants.find((v) => v.id === selectedVariantId) || watch.variants[0];
  const unitPrice = getItemUnitPrice(watch, activeVariant.id);
  const wishlisted = isInWishlist(watch.id);
  const related = WATCHES.filter((w) => w.id !== watch.id).slice(0, 3);

  const handleBuyNow = () => {
    addToCart(watch.id, activeVariant.id, quantity, false);
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#5C524E]">
        <Link to="/" className="hover:text-[#790B13]">
          Home
        </Link>
        <span>/</span>
        <Link to="/collections" className="hover:text-[#790B13]">
          Collections
        </Link>
        <span>/</span>
        <span className="text-[#1E1918] font-medium">{watch.name}</span>
      </nav>

      {/* Main Contiguous PDP Layout */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Gallery + Interactive 3D Stage */}
        <div className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="inline-flex border border-[#1E1918]/15 bg-[#FFF9F0]">
              <button
                type="button"
                onClick={() => setStageMode('gallery')}
                className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
                  stageMode === 'gallery'
                    ? 'bg-[#790B13] text-[#FFF0DC]'
                    : 'text-[#1E1918] hover:text-[#790B13]'
                }`}
              >
                Studio Gallery
              </button>
              <button
                type="button"
                onClick={() => setStageMode('3d')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
                  stageMode === '3d'
                    ? 'bg-[#790B13] text-[#FFF0DC]'
                    : 'text-[#1E1918] hover:text-[#790B13]'
                }`}
              >
                <Box className="h-3.5 w-3.5" />
                <span>3D Interactive View</span>
              </button>
            </div>
            <span className="font-mono text-xs text-[#5C524E]">{watch.reference}</span>
          </div>

          {stageMode === 'gallery' ? (
            <>
              <div className="aspect-[4/3] w-full overflow-hidden border border-[#1E1918]/10 bg-[#F5E8D5]">
                <img
                  src={activeImage}
                  alt={watch.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4">
                {watch.gallery.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`aspect-[4/3] overflow-hidden border transition-colors ${
                      activeImage === img
                        ? 'border-[#790B13] ring-1 ring-[#790B13]'
                        : 'border-[#1E1918]/12 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${watch.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="border border-[#1E1918]/12">
              <Watch3DCanvas
                initialFinish={activeVariant.finishPreset}
                watchTitle={watch.name}
                compact
              />
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 border border-[#1E1918]/12 bg-[#FFF9F0] p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#790B13] uppercase">
              <span>{watch.collection} Collection</span>
              <span aria-hidden="true">·</span>
              <span>{watch.gender}</span>
              <span aria-hidden="true">·</span>
              <span>{watch.availability}</span>
            </div>

            <h1 className="mt-2 font-serif text-4xl font-medium text-[#1E1918]">{watch.name}</h1>

            <div className="mt-3 flex items-center justify-between border-b border-[#1E1918]/10 pb-4">
              <span className="text-2xl font-semibold text-[#1E1918] tabular-nums">
                {formatINR(unitPrice)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#5C524E] tabular-nums">
                <Star className="h-4 w-4 fill-[#B5945B] text-[#B5945B]" />
                <strong className="text-[#1E1918]">{watch.rating.toFixed(1)}</strong> ({watch.reviewCount} reviews)
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#5C524E]">{watch.description}</p>

            {/* Variants */}
            <div className="mt-6">
              <p className="text-xs font-semibold tracking-wider text-[#1E1918] uppercase">
                Select Dial &amp; Strap
              </p>
              <div className="mt-2.5 space-y-2">
                {watch.variants.map((variant) => {
                  const active = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`flex w-full items-center justify-between border px-3.5 py-2.5 text-left text-xs transition-colors ${
                        active
                          ? 'border-[#790B13] bg-[#FFF0DC] font-semibold text-[#1E1918]'
                          : 'border-[#1E1918]/15 bg-white text-[#5C524E] hover:border-[#790B13]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className="h-4 w-4 rounded-full border border-black/20"
                          style={{ backgroundColor: variant.swatchHex }}
                        />
                        <span>{variant.name}</span>
                      </span>
                      {variant.priceDelta > 0 && (
                        <span className="tabular-nums text-[#790B13]">
                          +{formatINR(variant.priceDelta)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Action Buttons */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#1E1918]/20 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-11 w-11 items-center justify-center text-[#1E1918] hover:bg-[#FFF0DC]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="flex h-11 w-11 items-center justify-center text-[#1E1918] hover:bg-[#FFF0DC]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(watch.id, activeVariant.id, quantity, true)}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 bg-[#790B13] px-6 text-xs font-semibold tracking-[0.16em] text-[#FFF0DC] uppercase transition-colors hover:bg-[#5A070D]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(watch.id)}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className="flex h-11 w-11 items-center justify-center border border-[#1E1918]/20 bg-white text-[#1E1918] hover:border-[#790B13] hover:text-[#790B13]"
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#790B13] text-[#790B13]' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full border border-[#790B13] bg-[#FFF0DC] py-3 text-xs font-semibold tracking-[0.16em] text-[#790B13] uppercase transition-colors hover:bg-[#790B13] hover:text-[#FFF0DC]"
              >
                Buy Now
              </button>
            </div>

            {/* Delivery & Authenticity Info */}
            <div className="mt-6 space-y-2.5 border-t border-[#1E1918]/10 pt-5 text-xs text-[#5C524E]">
              <div className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 shrink-0 text-[#790B13]" />
                <span>Complimentary insured courier delivery within 2–4 business days.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#790B13]" />
                <span>5-year international movement warranty &amp; archival certificate included.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#790B13]" />
                <span>30-day complimentary strap sizing and private salon adjustment.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Reviews */}
      <div className="mt-20 grid gap-12 border-t border-[#1E1918]/10 pt-14 lg:grid-cols-12">
        {/* Technical Specifications */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#790B13] uppercase">
            Technical Architecture
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#1E1918]">
            Specifications &amp; Materials
          </h2>

          <dl className="mt-6 divide-y divide-[#1E1918]/10 border-y border-[#1E1918]/10 text-sm">
            {[
              ['Calibre', watch.specs.calibre],
              ['Movement', watch.specs.movement],
              ['Power Reserve', watch.specs.powerReserve],
              ['Case Diameter', watch.specs.caseDiameter],
              ['Case Thickness', watch.specs.caseThickness],
              ['Case Material', watch.specs.caseMaterial],
              ['Crystal', watch.specs.crystal],
              ['Water Resistance', watch.specs.waterResistance],
              ['Strap & Buckle', watch.specs.strapWidth],
            ].map(([label, val]) => (
              <div key={label} className="grid grid-cols-3 gap-4 py-3.5">
                <dt className="text-xs font-semibold tracking-wider text-[#5C524E] uppercase">
                  {label}
                </dt>
                <dd className="col-span-2 text-sm text-[#1E1918]">{val}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Client Reviews */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#790B13] uppercase">
            Verified Collectors
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#1E1918]">
            Client Impressions
          </h2>

          <div className="mt-6 space-y-6">
            {watch.reviews.map((rev) => (
              <div key={rev.id} className="border border-[#1E1918]/10 bg-[#FFF9F0] p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[#B5945B]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-xs text-[#5C524E]">{rev.date}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#1E1918]">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <p className="mt-3 text-xs font-medium text-[#5C524E]">
                  {rev.author} · {rev.location}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Timepieces */}
      <section className="mt-20 border-t border-[#1E1918]/10 pt-14">
        <h2 className="font-serif text-3xl font-medium text-[#1E1918]">
          Companion Timepieces
        </h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <WatchCard key={item.id} watch={item} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
