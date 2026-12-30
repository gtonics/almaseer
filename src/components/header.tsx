'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LanguagePicker } from './language-picker';
import type { Dictionary } from '@/i18n';
import { languageLinks, type Locale } from '@/i18n/config';
import { usePath } from '@/lib/use-path';

type NavSector = { href: string; name: string; summary: string; branches: readonly NavItem[] };
type NavItem = { href: string; label: string };
type Menu = 'solutions' | 'who' | 'services' | 'governance' | 'company' | null;

type Props = {
  d: Pick<Dictionary, 'nav' | 'cta'>;
  home: string;
  contact: string;
  solutions: string;
  /** The pages under Who We Insure, Services and About. */
  who: NavItem[];
  services: NavItem[];
  governance: NavItem[];
  faqs: NavItem;
  company: NavItem[];
  sectors: NavSector[];
  phone: string;
  locale: Locale;
};

export function Header({ d, home, contact, solutions, who, services, governance, faqs, company, sectors, phone, locale }: Props) {
  const pathname = usePath();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);
  const [mobile, setMobile] = useState(false);
  const header = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close everything when the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenu(null);
    setMobile(false);
  }

  const closeOnEscape = useCallback((e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    setMenu((open) => { if (open) opener.current?.focus(); return null; });
    setMobile((open) => { if (open) mobileButton.current?.focus(); return false; });
  }, []);
  useEffect(() => {
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [closeOnEscape]);

  // While the mobile menu is open, the page behind it does not scroll or take focus.
  useEffect(() => {
    document.documentElement.style.overflow = mobile ? 'hidden' : '';
    const rest = [...document.querySelectorAll('main, footer')];
    rest.forEach((el) => el.toggleAttribute('inert', mobile));
    return () => {
      document.documentElement.style.overflow = '';
      rest.forEach((el) => el.removeAttribute('inert'));
    };
  }, [mobile]);

  const hover = (open: Menu) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMenu(open), open ? 90 : 220);
  };

  const light = solid || !!menu || mobile;
  const isActive = (href: string) => (href === home ? pathname === home : pathname.startsWith(href) || (href === solutions && pathname.includes(solutions)));
  const item = (active: boolean) =>
    `relative flex h-full items-center whitespace-nowrap px-2.5 min-[85rem]:px-3.5 text-base font-medium after:absolute after:inset-x-2.5 min-[85rem]:after:inset-x-3.5 after:bottom-0 after:h-[3px] after:origin-left after:transition-transform after:duration-300 rtl:after:origin-right hover:after:scale-x-100 ${light ? 'after:bg-blue' : 'after:bg-lime'} ${active ? 'after:scale-x-100' : 'after:scale-x-0'}`;
  const toggle = (id: Exclude<Menu, null>, label: string, active: boolean) => (
    <button type="button" aria-expanded={menu === id} aria-controls={`menu-${id}`} className={item(active)}
      onClick={(e) => { clearTimeout(timer.current); opener.current = e.currentTarget; setMenu(menu === id ? null : id); }}>
      {label}
      <svg aria-hidden="true" viewBox="0 0 12 8" className={`ms-2 w-2.5 transition-transform duration-300 ${menu === id ? 'rotate-180' : ''}`}><path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.75" /></svg>
    </button>
  );
  const single = (n: NavItem) => (
    <li className="h-full"><Link href={n.href} aria-current={isActive(n.href) ? 'page' : undefined} className={item(isActive(n.href))}>{n.label}</Link></li>
  );
  const group = (id: 'who' | 'services' | 'governance' | 'company', label: string, items: NavItem[]) => (
    <li className="relative h-full" onPointerEnter={hover(id)} onPointerLeave={hover(null)}>
      {toggle(id, label, items.some((n) => isActive(n.href)))}
      <ul id={`menu-${id}`} hidden={menu !== id} className="absolute start-0 top-full min-w-72 border-t border-mist bg-white py-3 text-ink shadow-[0_24px_40px_-24px_rgb(7_26_51/0.35)]">
        {items.map((n) => (
          <li key={n.href}><Link href={n.href} aria-current={isCurrent(n, items, isActive) ? 'page' : undefined} className="flex min-h-12 items-center px-6 text-[1.0625rem] font-semibold transition-colors hover:bg-offwhite hover:text-blue focus-visible:-outline-offset-3 aria-[current=page]:text-blue">{n.label}</Link></li>
        ))}
      </ul>
    </li>
  );

  return (
    <header
      ref={header}
      // Links to a section of the page you are on do not change the path, so close on the click itself.
      onClick={(e) => { if ((e.target as Element).closest('a')) { clearTimeout(timer.current); setMenu(null); setMobile(false); } }}
      onBlur={(e) => { if (!header.current?.contains(e.relatedTarget as Node)) setMenu(null); }}
      style={{ viewTransitionName: 'site-header' }}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow] duration-300 ${light ? 'bg-white text-ink shadow-[0_1px_0_var(--color-mist)]' : 'on-dark text-white before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-44 before:bg-linear-to-b before:from-midnight/90 before:via-midnight/65 before:via-40% before:to-transparent'}`}
    >
      <div className={`wrap flex items-center justify-between transition-[height] duration-300 ${solid ? 'h-18' : 'h-18 nav:h-22'}`}>
        <Link href={home} aria-label="Almaseer Insurance" className="relative block h-9 w-[8.9rem] shrink-0 nav:h-10 nav:w-[9.9rem]">
          <Image src="/logo.svg" alt="" fill unoptimized className={`transition-opacity duration-300 ${light ? '' : 'opacity-0'}`} />
          <Image src="/logo-white.svg" alt="" fill unoptimized className={`transition-opacity duration-300 ${light ? 'opacity-0' : ''}`} />
        </Link>

        <nav aria-label={d.nav.label} className="ms-auto hidden h-full items-center nav:flex">
          <ul className="flex h-full items-center">
            <li className="h-full" onPointerEnter={hover('solutions')} onPointerLeave={hover(null)}>
              {toggle('solutions', d.nav.solutions, isActive(solutions))}
              <div id="menu-solutions" hidden={menu !== 'solutions'} className="absolute inset-x-0 top-full border-t border-mist bg-white text-ink shadow-[0_24px_40px_-24px_rgb(7_26_51/0.35)]">
                <div className="wrap grid grid-cols-12 gap-10 py-11">
                  <div className="col-span-3 flex flex-col items-start gap-4 border-e border-mist pe-8">
                    <p className="text-2xl font-semibold leading-tight tracking-tight [font-stretch:112%]">{d.nav.solutions}</p>
                    {sectors[0]?.branches[0] && <TextNav href={sectors[0].branches[0].href}>{sectors[0].branches[0].label}</TextNav>}
                    <TextNav href={solutions}>{d.nav.allSolutions}</TextNav>
                    <TextNav href={`${solutions}#guide`}>{d.nav.findTeam}</TextNav>
                  </div>
                  <ul className="col-span-9 grid grid-cols-4 gap-x-8 gap-y-8">
                    {sectors.map((s) => (
                      <li key={s.href}>
                        <Link href={s.href} aria-current={isActive(s.href) ? 'page' : undefined} className="group block">
                          <span className="block text-[1.0625rem] font-semibold leading-snug transition-colors group-hover:text-blue group-aria-[current=page]:text-blue">{s.name}</span>
                          <span className="mt-1.5 block text-sm leading-relaxed text-slate">{s.summary}</span>
                        </Link>
                        {s.branches.length > 0 && (
                          <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5">
                            {s.branches.map((b) => <li key={b.href}><TextNav href={b.href}>{b.label}</TextNav></li>)}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
            {group('who', d.nav.who, who)}
            {group('services', d.nav.services, services)}
            {group('governance', d.nav.governance, governance)}
            {group('company', d.nav.company, company)}
            {single(faqs)}
          </ul>
          <Link href={contact} aria-current={isActive(contact) ? 'page' : undefined} className={`ms-4 inline-flex min-h-11 items-center whitespace-nowrap px-5 text-[0.9375rem] font-semibold transition-colors ${light ? 'bg-blue text-white hover:bg-blue-deep' : 'bg-white text-midnight hover:bg-lime'}`}>{d.nav.contact}</Link>
        </nav>

        <LanguagePicker languages={languageLinks(locale, pathname)} current={locale} label={d.nav.language} light={light} className="max-nav:ms-auto nav:-me-2.5 nav:ms-2"
          onOpen={() => { clearTimeout(timer.current); setMenu(null); setMobile(false); }} />

        <button ref={mobileButton} type="button" aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile(!mobile)} className="-me-3 ms-1 flex size-12 items-center justify-center nav:hidden">
          <span className="sr-only">{mobile ? d.nav.close : d.nav.open}</span>
          <span aria-hidden="true" className="relative block h-3.5 w-6">
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-current transition-transform duration-300 ${mobile ? 'translate-y-1.5 rotate-45' : ''}`} />
            <span className={`absolute inset-x-0 bottom-0 h-0.5 bg-current transition-transform duration-300 ${mobile ? '-translate-y-1.5 -rotate-45' : ''}`} />
          </span>
        </button>
      </div>

      <div id="mobile-menu" hidden={!mobile} className="h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-mist bg-white nav:hidden">
        <nav aria-label={d.nav.label} className="wrap flex min-h-full flex-col pb-10 pt-3">
          <ul className="text-xl font-semibold">
            <MobileGroup label={d.nav.solutions} open={isActive(solutions)}>
                <ul className="pb-4 text-base font-medium">
                  <li><Link href={solutions} className="flex min-h-11 items-center text-blue">{d.nav.allSolutions}</Link></li>
                  {sectors.map((s) => <li key={s.href}><Link href={s.href} aria-current={isActive(s.href) ? 'page' : undefined} className="flex min-h-11 items-center aria-[current=page]:text-blue">{s.name}</Link>
                    {s.branches.length > 0 && <ul className="border-s-2 border-mist ps-4 font-normal">{s.branches.map((b) => <li key={b.href}><Link href={b.href} className="flex min-h-11 items-center">{b.label}</Link></li>)}</ul>}
                  </li>)}
                </ul>
            </MobileGroup>
            <MobileGroup label={d.nav.who} open={who.some((n) => isActive(n.href))}><MobileList items={who} isActive={isActive} /></MobileGroup>
            <MobileGroup label={d.nav.services} open={services.some((n) => isActive(n.href))}><MobileList items={services} isActive={isActive} /></MobileGroup>
            <MobileGroup label={d.nav.governance} open={governance.some((n) => isActive(n.href))}><MobileList items={governance} isActive={isActive} /></MobileGroup>
            <MobileGroup label={d.nav.company} open={company.some((n) => isActive(n.href))}><MobileList items={company} isActive={isActive} /></MobileGroup>
            <MobileLink item={faqs} isActive={isActive} />
          </ul>
          <div className="mt-auto grid gap-3 pt-8">
            <Link href={contact} className="flex min-h-13 items-center justify-center bg-blue font-semibold text-white">{d.nav.contact}</Link>
            <a href={`tel:${phone.replace(/\s/g, '')}`} dir="ltr" className="flex min-h-13 items-center justify-center border border-ink/30 font-semibold">{phone}</a>
          </div>
        </nav>
      </div>
    </header>
  );
}

/** An overview shares the start of its address with the pages under it, so only the closest match is marked. */
const isCurrent = (n: NavItem, items: NavItem[], isActive: (href: string) => boolean) =>
  isActive(n.href) && !items.some((x) => x.href.length > n.href.length && isActive(x.href));

function TextNav({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="link-line text-[0.9375rem] font-semibold text-blue">{children}</Link>;
}

function MobileGroup({ label, open, children }: { label: string; open: boolean; children: React.ReactNode }) {
  return (
    <li className="border-b border-mist">
      <details className="group" open={open || undefined}>
        <summary className="flex min-h-14 items-center justify-between">
          {label}
          <svg aria-hidden="true" viewBox="0 0 12 8" className="w-3.5 transition-transform group-open:rotate-180"><path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
        </summary>
        {children}
      </details>
    </li>
  );
}

function MobileLink({ item, isActive }: { item: NavItem; isActive: (href: string) => boolean }) {
  return <li className="border-b border-mist"><Link href={item.href} aria-current={isActive(item.href) ? 'page' : undefined} className="flex min-h-14 items-center aria-[current=page]:text-blue">{item.label}</Link></li>;
}

function MobileList({ items, isActive }: { items: NavItem[]; isActive: (href: string) => boolean }) {
  return (
    <ul className="pb-4 text-base font-medium">
      {items.map((n) => <li key={n.href}><Link href={n.href} aria-current={isCurrent(n, items, isActive) ? 'page' : undefined} className="flex min-h-11 items-center aria-[current=page]:text-blue">{n.label}</Link></li>)}
    </ul>
  );
}
