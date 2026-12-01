"use client";
import { useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function SearchForm({ query }: { query: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("q") ?? "").trim().slice(0,100);
    startTransition(() => router.push(value ? "/search?q=" + encodeURIComponent(value) : "/search"));
  }
  return <form action="/search" method="get" onSubmit={search} className="flex flex-wrap items-center gap-3 mb-6">
    {pending && <span hidden className="kh-navigation-pending" aria-hidden="true"/>}
    <input key={query} name="q" defaultValue={query} maxLength={100} type="search" aria-label="Search products" placeholder="Find a product" className="kh-search-field border rounded-lg p-3 flex-1 min-w-0"/>
    <button className="kh-pill kh-pill-primary" type="submit">{pending ? "Searching…" : "Search"}</button>
  </form>;
}
