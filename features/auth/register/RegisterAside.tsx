import Link from "@/components/ui/StoreLink";

const benefits = [
  {
    icon: "fa-regular fa-heart",
    title: "Save your favourites",
    description: "Keep your favourite products in one place.",
  },
  {
    icon: "fa-solid fa-bag-shopping",
    title: "Your shopping bag",
    description: "Continue shopping whenever you want.",
  },
  {
    icon: "fa-solid fa-box",
    title: "Manage your orders",
    description: "Access your purchase and order history.",
  },
];

export function RegisterAside() {
  return (
    <aside className="rounded-2xl border border-[var(--kh-line)] bg-[var(--kh-soft)] p-6 sm:p-8 lg:sticky lg:top-32 lg:p-10">
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--kh-accent)]">
        Khareedo / Account
      </span>

      <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight lg:text-5xl">
        Make shopping more personal.
      </h1>

      <p className="mt-4 text-sm leading-relaxed text-[var(--kh-muted)]">
        Discover products you love and enjoy a shopping experience built around you.
      </p>

      <div className="mt-8 hidden flex-col gap-6 border-t border-[var(--kh-line)] pt-8 lg:flex">
        {benefits.map((benefit) => (
          <div key={benefit.title} className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--kh-line)] bg-[var(--kh-paper)] text-[var(--kh-accent)]">
              <i className={benefit.icon} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-semibold">{benefit.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--kh-muted)]">
                {benefit.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <Link
        href="/products"
        className="mt-6 inline-flex items-center gap-3 text-sm font-semibold text-[var(--kh-accent)] hover:underline"
      >
        Continue shopping
        <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
      </Link>
    </aside>
  );
}
