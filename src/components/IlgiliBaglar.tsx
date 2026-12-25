import Link from "next/link";

export type IlgiliBag = { href: string; ad: string; ek: string };

/** Veriden kurallı "ilgili" bağlantılar: yorum yok, yalnız ad ve bir satır veri (sayılar, dönem) */
export function IlgiliBaglar({ baslik, aciklama, baglar }: { baslik: string; aciklama: string; baglar: IlgiliBag[] }) {
  if (!baglar.length) return null;
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">{baslik}</h2>
      <p className="mt-1 text-sm text-soluk">{aciklama}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {baglar.map((b) => (
          <li key={b.href}>
            <Link prefetch={false} href={b.href} className="yuzey flex min-h-11 flex-col justify-center px-4 py-2.5 hover:border-petrol">
              <span className="font-semibold text-petrol">{b.ad}</span>
              <span className="text-sm text-soluk">{b.ek}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
