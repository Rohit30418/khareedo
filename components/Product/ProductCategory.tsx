"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ProductList } from "@/types/product";
import ProductCard from "./ProductCard";
import Cardloader from "./Cardloader";
import InnerBanner from "../../common/InnerBanner";
import { useFetchApi } from "../../services/useFetchApi";
import { displayPrice, filterAndSort, pageNumbers, prettyCategory } from "../../utils/catalog";

const PAGE_SIZE = 9;
const formatINR = (value: number) => "₹" + Math.round(value).toLocaleString("en-IN");

const ProductCategory = ({ Category }: { Category: string }) => {
  const { data, isLoading, isError, refetch } = useFetchApi<ProductList>("products/category/" + encodeURIComponent(Category || ""));
  const products = useMemo(() => data?.products || [], [data]);
  const priceCeiling = useMemo(() => Math.max(1, ...products.map(displayPrice)), [products]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setMaxPrice(null);
    setMinRating(0);
    setSort("featured");
    setPage(1);
    setMobileFilterOpen(false);
  }, [Category]);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileFilterOpen(false); };
    document.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", close);
    };
  }, [mobileFilterOpen]);

  const activeMaxPrice = Math.min(maxPrice ?? priceCeiling, priceCeiling);
  const filtered = useMemo(() => filterAndSort(products, {
    maxPrice: activeMaxPrice,
    minRating,
    sort
  }), [products, activeMaxPrice, minRating, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasFilter = minRating !== 0 || activeMaxPrice < priceCeiling;
  const resetFilters = () => { setMaxPrice(null); setMinRating(0); setSort("featured"); setPage(1); };
  const updateMax = (next: number) => { setMaxPrice(next >= priceCeiling ? null : next); setPage(1); };
  const updateRating = (next: number) => { setMinRating(next); setPage(1); };
  const updateSort = (next: string) => { setSort(next); setPage(1); };

  const goToPage = (next: number) => {
    setPage(Math.max(1, Math.min(next, pages)));
    document.getElementById("kh-catalog-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const filterContent = (
    <>
      <div className="kh-filter-block">
        <div className="kh-filter-label-row">
          <h3>Price range</h3>
          <span>{formatINR(activeMaxPrice)}</span>
        </div>
        <input type="range" min="0" max={priceCeiling} step={Math.max(1, Math.floor(priceCeiling / 120))}
          value={activeMaxPrice} onChange={event => updateMax(Number(event.target.value))}
          aria-label="Maximum product price" disabled={!products.length} />
        <div className="kh-range-values"><span>₹0</span><span>{formatINR(priceCeiling)}</span></div>
      </div>
      <div className="kh-filter-block">
        <h3>Customer rating</h3>
        <div className="kh-rating-options" role="group" aria-label="Minimum rating">
          {[0, 4, 3, 2].map(value => (
            <button type="button" key={value} className={minRating === value ? "kh-filter-active" : ""}
              aria-pressed={minRating === value} onClick={() => updateRating(value)}>
              {value === 0 ? "All ratings" : <><i className="fa-solid fa-star" aria-hidden="true" /> {value}+ stars</>}
              {minRating === value && <i className="fa-solid fa-check" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
      <div className="kh-filter-note"><i className="fa-regular fa-circle-question" aria-hidden="true"/>
        <span>Ratings and prices are drawn from the demo product catalogue.</span></div>
    </>
  );

  return (
    <div className="kh-page kh-listing kh-premium-listing">
      <InnerBanner title={prettyCategory(Category)} />
      <div className="container mx-auto px-5 kh-listing-inner">
        <div className="kh-listing-heading" id="kh-catalog-results">
          <div>
            <p className="kh-kicker">THE COLLECTION / {prettyCategory(Category)}</p>
            <h2>Find something <em>worth keeping.</em></h2>
            <p>{isLoading ? "Preparing this collection…" : `${filtered.length} ${filtered.length === 1 ? "product" : "products"} in this collection`}</p>
          </div>
          <div className="kh-listing-tools">
            <button type="button" className="kh-pill kh-pill-outline kh-mobile-filter-button" onClick={() => setMobileFilterOpen(true)}>
              <i className="fa-solid fa-sliders" aria-hidden="true"/> Filters {hasFilter ? "•" : ""}
            </button>
            <label className="kh-sort-control"><span>Sort by</span>
              <select value={sort} onChange={event => updateSort(event.target.value)} aria-label="Sort products">
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
              <i className="fa-solid fa-chevron-down" aria-hidden="true"/>
            </label>
          </div>
        </div>

        <div className="kh-catalog-layout">
          <aside className="kh-filter-sidebar" aria-label="Product filters">
            <div className="kh-filter-card">
              <div className="kh-filter-head"><strong>Refine your picks</strong>
                {hasFilter && <button type="button" onClick={resetFilters}>Reset</button>}
              </div>
              {filterContent}
            </div>
            <div className="kh-filter-help">
              <i className="fa-solid fa-arrow-up-right-dots" aria-hidden="true"/>
              <strong>Explore at your pace.</strong>
              <span>Products, cart and payment are part of a demonstration experience.</span>
            </div>
          </aside>

          <section className="kh-catalog-main" aria-label={prettyCategory(Category) + " products"}>
            {hasFilter && (
              <div className="kh-active-filter-row">
                <span>Active filters</span>
                {minRating > 0 && <button onClick={() => updateRating(0)} type="button">{minRating}+ stars <i className="fa-solid fa-xmark" aria-hidden="true"/></button>}
                {activeMaxPrice < priceCeiling && <button onClick={() => updateMax(priceCeiling)} type="button">Under {formatINR(activeMaxPrice)} <i className="fa-solid fa-xmark" aria-hidden="true"/></button>}
                <button type="button" onClick={resetFilters} className="kh-reset-link">Clear all</button>
              </div>
            )}
            {isLoading ? (
              <div className="kh-product-grid" aria-label="Loading collection">
                {Array.from({length:6},(_,i)=><Cardloader key={i}/>)}
              </div>
            ) : isError ? (
              <div className="kh-listing-empty" role="alert">
                <i className="fa-solid fa-wifi" aria-hidden="true"/>
                <h3>We couldn't load this collection.</h3>
                <p>Please check your connection and try again.</p>
                <button className="kh-pill kh-pill-primary" type="button" onClick={() => refetch()}>Try again</button>
              </div>
            ) : visible.length ? (
              <>
                <div className="kh-catalog-count">Showing {((currentPage - 1) * PAGE_SIZE) + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</div>
                <div className="kh-product-grid">
                  {visible.map(item => <ProductCard key={item.id} item={item}/>)}
                </div>
              </>
            ) : (
              <div className="kh-listing-empty">
                <i className="fa-solid fa-box-open" aria-hidden="true"/>
                <h3>No matches in this collection</h3>
                <p>Try a different rating or increase your price range.</p>
                <button className="kh-pill kh-pill-primary" onClick={resetFilters} type="button">Reset filters</button>
                {!products.length && <Link className="kh-pill kh-pill-outline" href="/">Back to homepage</Link>}
              </div>
            )}

            {!isLoading && !isError && filtered.length > PAGE_SIZE && (
              <nav className="kh-pagination" aria-label="Product pages">
                <button type="button" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page">
                  <i className="fa-solid fa-arrow-left" aria-hidden="true"/>
                </button>
                {pageNumbers(currentPage, pages).map((item,i) => typeof item === "number" ?
                  <button type="button" key={item} className={item === currentPage ? "is-current" : ""}
                    aria-label={`Page ${item}`} aria-current={item === currentPage ? "page" : undefined}
                    onClick={() => goToPage(item)}>{item}</button>
                  : <span key={String(item)+i} aria-hidden="true">…</span>
                )}
                <button type="button" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === pages} aria-label="Next page">
                  <i className="fa-solid fa-arrow-right" aria-hidden="true"/>
                </button>
              </nav>
            )}
          </section>
        </div>
      </div>
      {mobileFilterOpen && (
        <div className="kh-sheet-backdrop" role="presentation" onMouseDown={event => {
          if (event.target === event.currentTarget) setMobileFilterOpen(false);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="kh-filter-sheet-title" className="kh-filter-sheet">
            <div className="kh-sheet-head"><h2 id="kh-filter-sheet-title">Refine collection</h2>
              <button type="button" aria-label="Close filters" onClick={() => setMobileFilterOpen(false)}><i className="fa-solid fa-xmark" aria-hidden="true"/></button></div>
            <div className="kh-sheet-body">{filterContent}</div>
            <div className="kh-sheet-footer">
              <button type="button" className="kh-pill kh-pill-outline" onClick={resetFilters}>Reset</button>
              <button type="button" className="kh-pill kh-pill-primary" onClick={() => setMobileFilterOpen(false)}>Show {filtered.length} products</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
export default ProductCategory;
