"use client";
import React, { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import Image from 'next/image';
import WishlistButton from './WishlistButton';
import { toast } from '@/lib/toast';
import { getGuestCartItemQuantity, setGuestCartItemQuantity } from '@/lib/guest-cart';
import { CART_UPDATED_EVENT } from '@/lib/cart-count';
import type { Product } from '@/types/product';
import Heading from '@/common/Heading';
import InnerBanner from '@/common/InnerBanner';
import { useAddItem } from '@/hooks/useAddItem';

function subscribeCartUpdates(onStoreChange: () => void) {
  window.addEventListener(CART_UPDATED_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(CART_UPDATED_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}
const TabButton = ({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) => (
  <button type="button" aria-pressed={active}
    onClick={onClick}
    // INCREASED FONT: text-base (16px) on mobile, text-lg (18px) on desktop
    className={`pb-3 text-sm md:text-base font-semibold transition-all relative flex-1 sm:flex-none text-center sm:text-left ${
      active 
        ? 'text-brandOrange' 
        : 'text-shop-muted hover:text-shop-ink'
    }`}
  >
    {label}
    {active && (
      <span className="absolute bottom-0 left-0 w-full h-1 bg-brandOrange rounded-full" />
    )}
  </button>
);

const AboutProduct = ({
  product: data,
  initialCartQty = null,
  children,
}: {
  product: Product;
  initialCartQty?: number | null;
  children: ReactNode;
}) => {
  const [selectedImage, setSelectedImage] = useState<string>(data.thumbnail);
  const [activeTab, setActiveTab] = useState('desc');
  const [savedQty, setSavedQty] = useState<number | null>(initialCartQty);
  const [editedQty, setEditedQty] = useState<number | null>(null);
  const { setItemQuantity, loading } = useAddItem();

  const guestCartQty = useSyncExternalStore(
    subscribeCartUpdates,
    () => (initialCartQty === null ? getGuestCartItemQuantity(data.id) : 0),
    () => 0
  );

  const currentCartQty = initialCartQty === null ? guestCartQty : (savedQty ?? 0);
  const qty = editedQty ?? (currentCartQty > 0 ? currentCartQty : 1);
  const maxQty = Math.min(99, Math.max(5, currentCartQty));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [data.id]);

  // Display the same converted/discounted price shown in category and cart screens.
  const originalInr = Math.floor(Number(data?.price || 0) * 85);
  const discountedInr = Math.floor(originalInr * (1 - Number(data?.discountPercentage || 0) / 100));
  const discountPrice = discountedInr.toLocaleString('en-IN');
  const originalPrice = originalInr.toLocaleString('en-IN');

  const addToCart = async () => {
    if (loading) return;
    const targetQty = Math.min(99, Math.max(1, qty));
    const wasInCart = currentCartQty > 0;

    try {
      if (initialCartQty !== null) {
        const result = await setItemQuantity(data.id, targetQty);
        if (result.ok) {
          setSavedQty(targetQty);
          setEditedQty(targetQty);
          toast.success(
            wasInCart
              ? `Cart updated to ${targetQty}`
              : `Added ${targetQty} to your cart`
          );
          return;
        }
        if (!result.unauthorized) {
          toast.error(result.message || "item could not added");
          return;
        }
      }

      setGuestCartItemQuantity(data, targetQty);
      setEditedQty(targetQty);
      toast.success(
        wasInCart
          ? `Cart updated to ${targetQty}`
          : `Added ${targetQty} to your cart`
      );
    } catch {
      toast.error("item could not added");
    }
  };

  return (
    <>
      <InnerBanner title={data.title} headingLevel={2} />

      <div className="kh-product-detail kh-page bg-shop-bg min-h-screen text-shop-ink pb-10">
        <div className="container mx-auto px-4 lg:px-8 py-5 md:py-8">
          
          {/* MAIN GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8">
            
            {/* --- LEFT: GALLERY --- */}
            <div className="lg:col-span-7 flex flex-col gap-4 md:gap-6">
               {/* Main Image View */}
               <div className="kh-gallery relative w-full aspect-[4/3] bg-shop-photo rounded-2xl md:rounded-3xl overflow-hidden border border-shop-line group">
                  {data?.discountPercentage > 0 && (
                    <div className="absolute top-3 left-3 md:top-4 md:left-4 kh-product-discount text-xs md:text-sm font-bold px-3 py-1 rounded-full z-10 shadow-lg">
                      {Math.round(data.discountPercentage)}% OFF
                    </div>
                  )}
                  <Image width={800} height={600} sizes="(max-width: 1024px) 100vw, 60vw"
                    src={selectedImage || data.thumbnail} 
                    alt={data?.title}
                    loading="eager"
                    className="w-full h-full object-contain p-4 md:p-8  transition-transform duration-500 group-hover:scale-105"
                  />
               </div>

               {/* Thumbnails */}
               {data?.images?.length > 1 && (
                 <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x">
                   {data.images.map((img, i) => (
                     <button 
                       key={i}
                       type="button" aria-label={`Show product image ${i + 1}`} aria-pressed={selectedImage === img} onClick={() => setSelectedImage(img)}
                       className={`kh-gallery-thumb snap-start flex-shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-xl border-2 overflow-hidden transition-all duration-200 ${
                         selectedImage === img 
                           ? 'border-shop-accent ring-2 ring-brandOrange/20' 
                           : 'border-shop-line bg-shop-photo hover:border-shop-accent'
                       }`}
                     >
                       <Image width={96} height={96} src={img} alt={`Product view ${i + 1}`} className="w-full h-full object-cover" />
                     </button>
                   ))}
                 </div>
               )}
            </div>

            {/* --- RIGHT: PRODUCT INFO (Sticky) --- */}
            <div className="lg:col-span-5 relative">
              <div className="kh-detail-panel sticky top-24 space-y-4 md:space-y-5">
                
                {/* Header */}
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span className="bg-shop-soft text-shop-accent px-3 py-1 rounded-lg text-sm font-bold uppercase tracking-wider">
                      {data?.brand}
                    </span>
                    <div className="flex text-shop-accent text-sm">
                       {[...Array(5)].map((_,i) => (
                         <i key={i} className={`fa-solid fa-star ${i < Math.round(data?.rating) ? '' : 'kh-rating-unfilled'}`}></i>
                       ))}
                    </div>
                    {/* Increased text size for review count */}
                    <span className="text-shop-muted text-sm font-medium">({data?.reviews?.length ?? 0} demo reviews)</span>
                  </div>
                  
                  {/* Title: Text-2xl on mobile, 4xl on desktop */}
                  <h1 className="text-2xl md:text-3xl font-bold text-shop-ink leading-tight">
                    {data?.title}
                  </h1>
                </div>

                {/* Price Block */}
                <div className="bg-shop-paper p-4 md:p-5 rounded-2xl flex items-center justify-between border border-shop-line">
                  <div>
                    <p className="text-sm md:text-base text-shop-muted mb-1">Price</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl md:text-2xl font-bold text-shop-ink">₹{discountPrice}</span>
                      <span className="text-lg md:text-xl text-shop-muted line-through">₹{originalPrice}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-shop-success font-bold text-xs md:text-sm bg-shop-success-bg px-3 py-1.5 rounded-full whitespace-nowrap">
                       {data?.availabilityStatus || (data?.stock > 0 ? "In Stock" : "Availability unknown")}
                    </span>
                  </div>
                </div>

                {/* Controls (Qty + Actions) */}
                <div className="space-y-2">
                  <div className="kh-product-actions flex flex-col sm:flex-row gap-4">
                     {/* Qty Selector */}
                     <div className="flex items-center bg-shop-paper rounded-xl px-2 md:px-4 h-14 w-full sm:w-auto border border-shop-line">
                        <button type="button" aria-label="Decrease quantity" disabled={qty <= 1 || loading} onClick={() => setEditedQty(Math.max(1, qty - 1))} className="text-shop-muted hover:text-shop-accent disabled:opacity-40 px-3 py-2 text-lg"><i className="fa-solid fa-minus"></i></button>
                        <span className="flex-1 text-center font-bold text-xl w-12" aria-live="polite" aria-label={`Selected quantity ${qty}`}>{qty}</span>
                        <button type="button" aria-label="Increase quantity" disabled={qty >= maxQty || loading} onClick={() => setEditedQty(Math.min(maxQty, qty + 1))} className="text-shop-muted hover:text-shop-accent disabled:opacity-40 px-3 py-2 text-lg"><i className="fa-solid fa-plus"></i></button>
                     </div>

                     <WishlistButton product={data} />
                     {/* Add To Cart */}
                     <button type="button" disabled={loading} aria-busy={loading} onClick={addToCart} className="kh-add-bag flex-1 bg-shop-action py-4 text-shop-on-action font-bold text-lg h-14 rounded-xl transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-60">
                      {loading ? "updating..." : <>
                       <i className="fa-solid fa-cart-shopping"></i>
                       Add to Cart</>}
                     </button>
                  </div>
                  {currentCartQty > 0 && (
                    <p className="text-sm text-shop-muted" role="status">
                      In your bag: <span className="font-semibold text-shop-ink">{currentCartQty}</span>
                    </p>
                  )}
                </div>

                {/* --- TABBED CONTENT SECTION --- */}
                <div className="pt-4 md:pt-6">
                  {/* Scrollable tabs container for mobile */}
                  <div className="flex gap-4 sm:gap-8 border-b border-shop-line mb-6 overflow-x-auto">
                    <TabButton label="Description" active={activeTab === 'desc'} onClick={() => setActiveTab('desc')} />
                    <TabButton label="Specifications" active={activeTab === 'specs'} onClick={() => setActiveTab('specs')} />
                    <TabButton label="Demo reviews" active={activeTab === 'reviews'} onClick={() => setActiveTab('reviews')} />
                  </div>

                  <div className="min-h-[120px]">
                    {/* Tab 1: Description - Base font size increased */}
                    {activeTab === 'desc' && (
                      <div className="animate-fade-in text-shop-ink leading-relaxed text-base md:text-lg">
                        {data?.description}
                        <ul className="mt-4 space-y-3 text-base">
                           
                           <li className="flex items-center gap-3"><i className="fa-solid fa-check text-shop-success"></i> {data?.warrantyInformation}</li>
                           <li className="flex items-center gap-3"><i className="fa-solid fa-check text-shop-success"></i> {data?.shippingInformation}</li>
                        </ul>
                      </div>
                    )}

                    {/* Tab 2: Specs - Base font size increased */}
                    {activeTab === 'specs' && (
                      <div className="animate-fade-in bg-shop-paper rounded-2xl overflow-hidden border border-shop-line">
                         {[
                           ['SKU', data?.sku],
                           ['Category', data?.category],
                           ['Availability', data?.availabilityStatus],
                           ['Dimensions', data?.dimensions ? `${data.dimensions.width}x${data.dimensions.height}x${data.dimensions.depth}` : 'N/A'],
                           ['Weight', data?.weight ? `${data.weight}kg` : 'N/A'],
                         ].map(([key, val], i) => (
                           <div key={i} className="flex justify-between px-4 md:px-6 py-4 border-b border-shop-line last:border-0 hover:bg-shop-soft text-base">
                             <span className="text-shop-muted font-medium">{key}</span>
                             <span className="text-shop-ink capitalize font-medium">{val}</span>
                           </div>
                         ))}
                      </div>
                    )}

                    {/* Tab 3: Reviews - Base font size increased */}
                    {activeTab === 'reviews' && (
                      <div className="animate-fade-in space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                         {data?.reviews?.map((review, i) => (
                           <div key={i} className="bg-shop-paper p-4 rounded-xl border border-shop-line">
                              <div className="flex justify-between items-start mb-2">
                                 <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-shop-soft text-shop-accent flex items-center justify-center font-bold text-sm">
                                      {review.reviewerName.charAt(0)}
                                    </div>
                                    <span className="font-semibold text-base text-shop-ink">{review.reviewerName}</span>
                                 </div>
                                 <div className="text-sm text-shop-accent">
                                   {[...Array(5)].map((_, r) => (
                                     <i key={r} className={`fa-solid fa-star ${r < review.rating ? '' : 'text-gray-300'}`}></i>
                                   ))}
                                 </div>
                              </div>
                              <p className="text-shop-ink text-base italic leading-relaxed">&ldquo;{review.comment}&rdquo;</p>
                              <span className="text-sm text-shop-muted mt-2 block">{new Date(review.date).toLocaleDateString("en-IN", { timeZone: "UTC" })}</span>
                           </div>
                         ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* RELATED ITEMS */}
          <div className="mt-16 md:mt-24 pt-8 md:pt-12 border-t border-shop-line">
            <Heading title="Similar Products" />
            <div className="mt-8 md:mt-10">
              {children}
            </div>
          </div>
          
        </div>
      </div>
    </>
  );
};

export default AboutProduct;