import Image from 'next/image';
import Link from 'next/link';
import { NewsletterForm } from './newsletter-form';
import { MotionToggle } from './live/motion-toggle';
import { getCompany, getSectors } from '@/lib/content';
import { localePath, type Locale } from '@/i18n/config';
import { t } from '@/i18n';

export async function Footer({ locale }: { locale: Locale }) {
  const [c, sectors] = await Promise.all([getCompany(locale), getSectors(locale)]);
  const d = t(locale);
  const to = (p: string) => localePath(locale, p);
  const nav = [
    ['/about', d.nav.about], ['/company-structure', d.nav.structure], ['/services', d.nav.services], ['/iraqi-businesses', d.nav.iraqi], ['/international-businesses', d.nav.international],
    ['/corporate-governance', d.nav.governance], ['/key-facts', d.nav.keyFacts], ['/brokers-and-reinsurers', d.nav.brokers], ['/claims', d.nav.claims], ['/faqs', d.nav.faqs], ['/contact', d.nav.contact],
  ];
  const social = [['LinkedIn', c.linkedin], ['Facebook', c.facebook], ['Instagram', c.instagram], ['X', c.x]].filter(([, url]) => url);
  const link = 'inline-block py-1.5 pointer-coarse:py-2.5 text-steel transition-colors hover:text-white';
  return (
    <footer className="on-dark bg-midnight text-white">
      <div className="wrap grid gap-x-10 gap-y-12 pb-14 pt-18 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Image src="/logo-white.svg" alt="Almaseer Insurance" width={174} height={44} unoptimized />
          <p className="mt-7 max-w-[36ch] text-steel">{d.footer.regulated} {c.regulator}. {d.footer.licence} {c.licenceNumber}.</p>
          <ul aria-label={d.contact.follow} className="mt-6 flex flex-wrap gap-x-5 xl:gap-x-3 2xl:gap-x-5">
            {social.map(([name, url]) => <li key={name}><a href={url!} rel="noopener" className={`${link} pointer-coarse:min-w-11`}>{name}</a></li>)}
          </ul>
        </div>
        <nav aria-label={d.footer.solutions} className="lg:col-span-3">
          <h2 className="mb-3 text-base font-semibold tracking-normal">{d.footer.solutions}</h2>
          <ul>{sectors.map((s) => <li key={s.slug}><Link href={to(`/insurance-solutions/${s.slug}`)} className={link}>{s.name}</Link>
            {s.branches.length > 0 && <ul className="ps-4">{s.branches.map((b) => <li key={b.id}><Link href={to(`/insurance-solutions/${b.id}`)} className={link}>{b.name}</Link></li>)}</ul>}
          </li>)}</ul>
        </nav>
        <nav aria-label={d.footer.company} className="lg:col-span-3">
          <h2 className="mb-3 text-base font-semibold tracking-normal">{d.footer.company}</h2>
          <ul>{nav.map(([p, label]) => <li key={p}><Link href={to(p)} className={link}>{label}</Link></li>)}</ul>
        </nav>
        <div className="lg:col-span-3">
          <h2 className="mb-3 text-base font-semibold tracking-normal">{d.footer.contact}</h2>
          <address className="not-italic text-steel">
            {c.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
          </address>
          <ul className="mt-4">
            {[c.phonePrimary, c.phoneSecondary].filter(Boolean).map((p) => <li key={p}><a href={`tel:${p.replace(/\s/g, '')}`} className={link}><bdi dir="ltr">{p}</bdi></a></li>)}
            <li><a href={`mailto:${c.email}`} className={link}>{c.email}</a></li>
          </ul>
          <p className="mt-4 text-steel">{c.hoursDays}<br />{c.hoursTime}</p>
          <NewsletterForm d={d.newsletter} error={d.form.errors.email} to={c.email} />
        </div>
      </div>
      <div className="border-t border-steel/20">
        <div className="wrap grid gap-x-10 gap-y-4 py-8 text-sm text-steel lg:grid-cols-12">
          <p className="max-w-[80ch] lg:col-span-7">{d.nav.english && <span className="mb-2 block text-white">{d.nav.english}</span>}{c.disclaimer}</p>
          <div className="flex flex-wrap items-center gap-x-6 self-start leading-6 lg:-mt-2.5 lg:col-span-5 lg:justify-end">
            <Link href={to('/legal')} className="py-2.5 hover:text-white">{d.nav.legal}</Link>
            <MotionToggle d={d.motion} className="py-2.5" />
            <span>© {new Date().getFullYear()} {c.legalName}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
