"use client";
import React, { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import WishlistButton from './WishlistButton';
import { toast } from '@/lib/toast';
import { addGuestCartItem } from '@/lib/guest-cart';
import type { Product } from '@/types/product';
import Heading from '@/common/Heading';
import InnerBanner from '@/common/InnerBanner';

const TabButton = ({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) => (
  <button type="button" aria-pressed={active}
    onClick={onClick}
    // INCREASED FONT: text-base (16px) on mobile, text-lg (18px) on desktop
    className={`pb-3 text-base md:text-lg font-semibold transition-all relative flex-1 sm:flex-none text-center sm:text-left ${
      active 
        ? 'text-brandOrange' 
        : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white'
    }`}
  >
    {label}
    {active && (
      <span className="absolute bottom-0 left-0 w-full h-1 bg-brandOrange rounded-full" />
    )}
  </button>
);

const AboutProduct = ({ product: data, children }: { product: Product; children: ReactNode }) => {
  const [selectedImage, setSelectedImage] = useState<string>(data.thumbnail);
  const [activeTab, setActiveTab] = useState('desc');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [data.id]);

  // Display the same converted/discounted price shown in category and cart screens.
  const originalInr = Math.floor(Number(data?.price || 0) * 85);
  const discountedInr = Math.floor(originalInr * (1 - Number(data?.discountPercentage || 0) / 100));
  const discountPrice = discountedInr.toLocaleString('en-IN');
  const originalPrice = originalInr.toLocaleString('en-IN');

  const addToCart = () => {
    if (!data) return;
    try { addGuestCartItem(data, qty); toast.success("Added to your cart"); }
    catch { toast.error("Could not save this cart in your browser"); }
  };

  return (
    <>
      <InnerBanner title={data.title} headingLevel={2} />

      <div className="kh-product-detail kh-page bg-white dark:bg-neutral-950 min-h-screen text-gray-800 dark:text-gray-200 pb-20">
        <div className="container mx-auto px-4 lg:px-8 py-8 md:py-12">
          
          {/* MAIN GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
            
            {/* --- LEFT: GALLERY --- */}
            <div className="lg:col-span-7 flex flex-col gap-4 md:gap-6">
               {/* Main Image View */}
               <div className="kh-gallery relative w-full aspect-[4/3] bg-gray-100 dark:bg-neutral-900 rounded-2xl md:rounded-3xl overflow-hidden border border-gray-200 dark:border-neutral-800 group">
                  {data?.discountPercentage > 0 && (
                    <div className="absolute top-3 left-3 md:top-4 md:left-4 bg-red-500 text-white text-xs md:text-sm font-bold px-3 py-1 rounded-full z-10 shadow-lg">
                      {Math.round(data.discountPercentage)}% OFF
                    </div>
                  )}
                  <Image width={800} height={600} sizes="(max-width: 1024px) 100vw, 60vw"
                    src={selectedImage || data.thumbnail} 
                    alt={data?.title} 
                    className="w-full h-full object-contain p-4 md:p-8 mix-blend-multiply dark:mix-blend-normal transition-transform duration-500 group-hover:scale-105"
                  />
               </div>

               {/* Thumbnails */}
               {data?.images?.length > 1 && (
                 <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x">
                   {data.images.map((img, i) => (
                     <button 
                       key={i}
                       type="button" aria-label={`Show product image ${i + 1}`} aria-pressed={selectedImage === img} onClick={() => setSelectedImage(img)}
                       className={`snap-start flex-shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-xl border-2 overflow-hidden transition-all duration-200 ${
                         selectedImage === img 
                           ? 'border-brandOrange ring-2 ring-brandOrange/20' 
                           : 'border-transparent bg-gray-100 dark:bg-neutral-900 opacity-60 hover:opacity-100'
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
              <div className="kh-detail-panel sticky top-24 space-y-6 md:space-y-8">
                
                {/* Header */}
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span className="bg-brandOrange/10 text-brandOrange px-3 py-1 rounded-lg text-sm font-bold uppercase tracking-wider">
                      {data?.brand}
                    </span>
                    <div className="flex text-yellow-400 text-sm">
                       {[...Array(5)].map((_,i) => (
                         <i key={i} className={`fa-solid fa-star ${i < Math.round(data?.rating) ? '' : 'text-gray-300 dark:text-gray-700'}`}></i>
                       ))}
                    </div>
                    {/* Increased text size for review count */}
                    <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">({data?.reviews?.length ?? 0} demo reviews)</span>
                  </div>
                  
                  {/* Title: Text-2xl on mobile, 4xl on desktop */}
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white leading-tight">
                    {data?.title}
                  </h1>
                </div>

                {/* Price Block */}
                <div className="bg-gray-50 dark:bg-neutral-900 p-4 md:p-5 rounded-2xl flex items-center justify-between border border-gray-100 dark:border-neutral-800">
                  <div>
                    <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 mb-1">Total Price</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">₹{discountPrice}</span>
                      <span className="text-lg md:text-xl text-gray-400 line-through decoration-red-500 decoration-2">₹{originalPrice}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-green-600 font-bold text-xs md:text-sm bg-green-100 dark:bg-green-900/30 px-3 py-1.5 rounded-full whitespace-nowrap">
                       {data?.availabilityStatus || (data?.stock > 0 ? "In Stock" : "Availability unknown")}
                    </span>
                  </div>
                </div>

                {/* Controls (Qty + Actions) */}
                <div className="kh-product-actions flex flex-col sm:flex-row gap-4">
                   {/* Qty Selector */}
                   <div className="flex items-center bg-gray-100 dark:bg-neutral-900 rounded-xl px-2 md:px-4 h-14 w-full sm:w-auto border border-gray-200 dark:border-neutral-800">
                      <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))} className="text-gray-500 hover:text-brandOrange px-3 py-2 text-lg"><i className="fa-solid fa-minus"></i></button>
                      <span className="flex-1 text-center font-bold text-xl w-12">{qty}</span>
                      <button type="button" aria-label="Increase quantity" disabled={qty >= 5} onClick={() => setQty(q => Math.min(5, q + 1))} className="text-gray-500 hover:text-brandOrange px-3 py-2 text-lg"><i className="fa-solid fa-plus"></i></button>
                   </div>

                   <WishlistButton product={data} />
                   {/* Add To Cart */}
                   <button type="button" onClick={addToCart} className="kh-add-bag flex-1 bg-brandOrange py-4 hover:opacity-90 text-white font-bold text-lg h-14 rounded-xl  transition-all transform active:scale-[0.98] flex items-center justify-center gap-2">
                     <i className="fa-solid fa-cart-shopping"></i>
                     Add to Cart
                   </button>
                   

                </div>

                {/* --- TABBED CONTENT SECTION --- */}
                <div className="pt-4 md:pt-6">
                  {/* Scrollable tabs container for mobile */}
                  <div className="flex gap-4 sm:gap-8 border-b border-gray-200 dark:border-neutral-800 mb-6 overflow-x-auto">
                    <TabButton label="Description" active={activeTab === 'desc'} onClick={() => setActiveTab('desc')} />
                    <TabButton label="Specifications" active={activeTab === 'specs'} onClick={() => setActiveTab('specs')} />
                    <TabButton label="Demo reviews" active={activeTab === 'reviews'} onClick={() => setActiveTab('reviews')} />
                  </div>

                  <div className="min-h-[200px]">
                    {/* Tab 1: Description - Base font size increased */}
                    {activeTab === 'desc' && (
                      <div className="animate-fade-in text-gray-700 dark:text-gray-300 leading-relaxed text-base md:text-lg">
                        {data?.description}
                        <ul className="mt-4 space-y-3 text-base">
                           
                           <li className="flex items-center gap-3"><i className="fa-solid fa-check text-green-500"></i> {data?.warrantyInformation}</li>
                           <li className="flex items-center gap-3"><i className="fa-solid fa-check text-green-500"></i> {data?.shippingInformation}</li>
                        </ul>
                      </div>
                    )}

                    {/* Tab 2: Specs - Base font size increased */}
                    {activeTab === 'specs' && (
                      <div className="animate-fade-in bg-gray-50 dark:bg-neutral-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-neutral-800">
                         {[
                           ['SKU', data?.sku],
                           ['Category', data?.category],
                           ['Availability', data?.availabilityStatus],
                           ['Dimensions', data?.dimensions ? `${data.dimensions.width}x${data.dimensions.height}x${data.dimensions.depth}` : 'N/A'],
                           ['Weight', data?.weight ? `${data.weight}kg` : 'N/A'],
                         ].map(([key, val], i) => (
                           <div key={i} className="flex justify-between px-4 md:px-6 py-4 border-b border-gray-200 dark:border-neutral-800 last:border-0 hover:bg-gray-100 dark:hover:bg-neutral-800 text-base">
                             <span className="text-gray-500 font-medium">{key}</span>
                             <span className="text-gray-900 dark:text-white capitalize font-medium">{val}</span>
                           </div>
                         ))}
                      </div>
                    )}

                    {/* Tab 3: Reviews - Base font size increased */}
                    {activeTab === 'reviews' && (
                      <div className="animate-fade-in space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                         {data?.reviews?.map((review, i) => (
                           <div key={i} className="bg-gray-50 dark:bg-neutral-900 p-4 rounded-xl border border-gray-100 dark:border-neutral-800">
                              <div className="flex justify-between items-start mb-2">
                                 <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-neutral-800 text-brandOrange flex items-center justify-center font-bold text-sm">
                                      {review.reviewerName.charAt(0)}
                                    </div>
                                    <span className="font-semibold text-base text-gray-900 dark:text-white">{review.reviewerName}</span>
                                 </div>
                                 <div className="text-sm text-yellow-400">
                                   {[...Array(5)].map((_, r) => (
                                     <i key={r} className={`fa-solid fa-star ${r < review.rating ? '' : 'text-gray-300'}`}></i>
                                   ))}
                                 </div>
                              </div>
                              <p className="text-gray-700 dark:text-gray-300 text-base italic leading-relaxed">"{review.comment}"</p>
                              <span className="text-sm text-gray-400 mt-2 block">{new Date(review.date).toLocaleDateString("en-IN", { timeZone: "UTC" })}</span>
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
          <div className="mt-16 md:mt-24 pt-8 md:pt-12 border-t border-gray-200 dark:border-neutral-800">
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