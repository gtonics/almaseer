'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePath } from '@/lib/use-path';

/** The two forms a page may hold. The bar leads to it, and steps aside while it is on screen. */
const forms = ['claim-form', 'inquiry-form'];

/** Call and Inquire within reach of the thumb. Phones only, once the opening has scrolled away. */
export function ContactBar({ label, call, inquire, report, whatsappLabel, phone, whatsapp, contact }: {
  label: string; call: string; inquire: string; report: string; whatsappLabel: string; phone: string; whatsapp: string; contact: string;
}) {
  const path = usePath();
  const [past, setPast] = useState(false);
  const [atForm, setAtForm] = useState(false);
  const [form, setForm] = useState('');

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const el = forms.map((id) => document.getElementById(id)).find((x) => x !== null);
    const seen = new Map<Element, boolean>();
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      setAtForm([...seen.values()].some(Boolean));
    });
    [el, document.querySelector('footer')].forEach((x) => x && watch.observe(x));
    // The page has just changed, so its form is only known now.
    const frame = requestAnimationFrame(() => setForm(el?.id ?? ''));
    return () => { window.removeEventListener('scroll', onScroll); watch.disconnect(); cancelAnimationFrame(frame); };
  }, [path]);

  const shown = past && !atForm;
  const item = 'flex min-h-14 flex-1 items-center justify-center px-3 font-semibold';
  return (
    <nav aria-label={label} inert={!shown} className={`fixed inset-x-0 bottom-0 z-40 flex pb-[env(safe-area-inset-bottom)] text-white transition-transform duration-300 md:hidden ${shown ? 'bg-midnight' : 'translate-y-full bg-midnight'}`}>
      <a href={`tel:${phone.replace(/\s/g, '')}`} className={item}>{call}</a>
      {whatsapp && <a href={`https://wa.me/${whatsapp}`} rel="noopener" className={`${item} border-s border-white/20`}>{whatsappLabel}</a>}
      <Link href={form ? `#${form}` : contact} className={`${item} bg-lime text-midnight`}>{form === 'claim-form' ? report : inquire}</Link>
    </nav>
  );
}
