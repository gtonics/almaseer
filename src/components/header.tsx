'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dictionary } from '@/i18n';
import { usePath } from '@/lib/use-path';

type NavSector = { href: string; name: string; summary: string; branches: readonly NavItem[] };
type NavItem = { href: string; label: string };

type Language = { href: string; name: string; tag: string; dir: 'ltr' | 'rtl' };

type Props = {
  d: Pick<Dictionary, 'nav' | 'cta'>;
  home: string;
  contact: string;
  solutions: string;
  before: NavItem[];
  after: NavItem[];
  secondary: NavItem[];
  sectors: NavSector[];
  phone: string;
  languages: readonly Language[];
};

export function Header({ d, home, contact, solutions, before, after, secondary, sectors, phone, languages }: Props) {
  const pathname = usePath();
  const [solid, setSolid] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const header = useRef<HTMLElement>(null);
  const megaButton = useRef<HTMLButtonElement>(null);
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
    setMega(false);
    setMobile(false);
  }

  const closeOnEscape = useCallback((e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    setMega((open) => { if (open) megaButton.current?.focus(); return false; });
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

  const hover = (open: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMega(open), open ? 90 : 220);
  };

  const light = solid || mega || mobile;
  const isActive = (href: string) => (href === home ? pathname === home : pathname.startsWith(href));
  const item = (href: string) =>
    `relative flex h-full items-center whitespace-nowrap px-2.5 text-[0.9375rem] font-medium after:absolute after:inset-x-2.5 after:bottom-0 after:h-[3px] after:origin-left after:transition-transform after:duration-300 rtl:after:origin-right hover:after:scale-x-100 ${light ? 'after:bg-blue' : 'after:bg-lime'} ${isActive(href) ? 'after:scale-x-100' : 'after:scale-x-0'}`;
  const link = (n: NavItem) => (
    <li key={n.href} className="h-full">
      <Link href={n.href} aria-current={isActive(n.href) ? 'page' : undefined} className={item(n.href)}>{n.label}</Link>
    </li>
  );

  return (
    <header
      ref={header}
      // Links to a section of the page you are on do not change the path, so close on the click itself.
      onClick={(e) => { if ((e.target as Element).closest('a')) { clearTimeout(timer.current); setMega(false); setMobile(false); } }}
      onBlur={(e) => { if (!header.current?.contains(e.relatedTarget as Node)) setMega(false); }}
      style={{ viewTransitionName: 'site-header' }}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow] duration-300 ${light ? 'bg-white text-ink shadow-[0_1px_0_var(--color-mist)]' : 'on-dark text-white before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-44 before:bg-linear-to-b before:from-midnight/90 before:via-midnight/65 before:via-40% before:to-transparent'}`}
    >
      {/* Only the homepage is translated, so the tabs appear there. They fold away once the page scrolls. */}
      {pathname === home && (
        <nav aria-label={d.nav.language} inert={solid} className={`grid transition-[grid-template-rows] duration-300 ${solid ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}>
          <div className={`overflow-hidden ${light ? 'bg-offwhite' : 'bg-midnight/45'}`}>
            <ul dir="ltr" className="wrap flex justify-end">
              {languages.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} lang={l.tag} hrefLang={l.tag} dir={l.dir} aria-current={l.href === home ? 'page' : undefined}
                    className={`flex min-h-11 min-w-20 items-center justify-center px-4 text-[0.9375rem] font-semibold transition-colors focus-visible:-outline-offset-3 ${l.href === home ? 'bg-white text-midnight' : light ? 'text-slate hover:text-ink' : 'text-white hover:bg-white/15'}`}>
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}
      <div className={`wrap flex items-center justify-between transition-[height] duration-300 ${solid ? 'h-18' : 'h-18 nav:h-22'}`}>
        <Link href={home} aria-label="Almaseer Insurance" className="relative block h-9 w-[8.9rem] shrink-0 nav:h-10 nav:w-[9.9rem]">
          <Image src="/logo.svg" alt="" fill unoptimized className={`transition-opacity duration-300 ${light ? '' : 'opacity-0'}`} />
          <Image src="/logo-white.svg" alt="" fill unoptimized className={`transition-opacity duration-300 ${light ? 'opacity-0' : ''}`} />
        </Link>

        <nav aria-label={d.nav.label} className="hidden h-full items-center nav:flex">
          <ul className="flex h-full items-center">
            {/* The logo is the way home on wide screens, which leaves room for the rest. */}
            {before.filter((n) => n.href !== home).map(link)}
            <li className="h-full" onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
              <button ref={megaButton} type="button" aria-expanded={mega} aria-controls="mega-menu" onClick={() => { clearTimeout(timer.current); setMega(!mega); }} className={item(solutions)}>
                {d.nav.solutions}
                <svg aria-hidden="true" viewBox="0 0 12 8" className={`ms-2 w-2.5 transition-transform duration-300 ${mega ? 'rotate-180' : ''}`}><path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.75" /></svg>
              </button>
              <div id="mega-menu" hidden={!mega} className="absolute inset-x-0 top-full border-t border-mist bg-white text-ink shadow-[0_24px_40px_-24px_rgb(7_26_51/0.35)]">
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
            {after.map(link)}
          </ul>
          <Link href={contact} aria-current={isActive(contact) ? 'page' : undefined} className={`ms-4 inline-flex min-h-11 items-center whitespace-nowrap px-5 text-[0.9375rem] font-semibold transition-colors ${light ? 'bg-blue text-white hover:bg-blue-deep' : 'bg-white text-midnight hover:bg-lime'}`}>{d.nav.contact}</Link>
        </nav>

        <button ref={mobileButton} type="button" aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile(!mobile)} className="-me-3 flex size-12 items-center justify-center nav:hidden">
          <span className="sr-only">{mobile ? d.nav.close : d.nav.open}</span>
          <span aria-hidden="true" className="relative block h-3.5 w-6">
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-current transition-transform duration-300 ${mobile ? 'translate-y-1.5 rotate-45' : ''}`} />
            <span className={`absolute inset-x-0 bottom-0 h-0.5 bg-current transition-transform duration-300 ${mobile ? '-translate-y-1.5 -rotate-45' : ''}`} />
          </span>
        </button>
      </div>

      <div id="mobile-menu" hidden={!mobile} className={`overflow-y-auto border-t border-mist bg-white nav:hidden ${pathname === home && !solid ? 'h-[calc(100dvh-7.25rem)]' : 'h-[calc(100dvh-4.5rem)]'}`}>
        <nav aria-label={d.nav.label} className="wrap flex min-h-full flex-col pb-10 pt-3">
          <ul className="text-xl font-semibold">
            {before.map((n) => <MobileItem key={n.href} {...n} active={isActive(n.href)} />)}
            <li className="border-b border-mist">
              <details className="group" open={isActive(solutions) || undefined}>
                <summary className="flex min-h-14 items-center justify-between">
                  {d.nav.solutions}
                  <svg aria-hidden="true" viewBox="0 0 12 8" className="w-3.5 transition-transform group-open:rotate-180"><path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                </summary>
                <ul className="pb-4 text-base font-medium">
                  <li><Link href={solutions} className="flex min-h-11 items-center text-blue">{d.nav.allSolutions}</Link></li>
                  {sectors.map((s) => <li key={s.href}><Link href={s.href} aria-current={isActive(s.href) ? 'page' : undefined} className="flex min-h-11 items-center aria-[current=page]:text-blue">{s.name}</Link>
                    {s.branches.length > 0 && <ul className="border-s-2 border-mist ps-4 font-normal">{s.branches.map((b) => <li key={b.href}><Link href={b.href} className="flex min-h-11 items-center">{b.label}</Link></li>)}</ul>}
                  </li>)}
                </ul>
              </details>
            </li>
            {after.map((n) => <MobileItem key={n.href} {...n} active={isActive(n.href)} />)}
          </ul>
          <ul className="mt-5 flex flex-wrap gap-x-7 text-base text-slate">
            {secondary.map((n) => <li key={n.href}><Link href={n.href} className="flex min-h-11 items-center">{n.label}</Link></li>)}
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

function TextNav({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="link-line text-[0.9375rem] font-semibold text-blue">{children}</Link>;
}

function MobileItem({ href, label, active }: NavItem & { active: boolean }) {
  return (
    <li className="border-b border-mist">
      <Link href={href} aria-current={active ? 'page' : undefined} className="flex min-h-14 items-center aria-[current=page]:text-blue">{label}</Link>
    </li>
  );
}
