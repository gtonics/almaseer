import { StaffPhoto } from './staff-photo';

export type ChartPerson = { name: string; role: string; chartPhoto: string; reportsTo: string; team?: string };

/** Who reports to whom, as nested lists: a tree across the page on a desktop, an indented list on smaller screens. */
export function OrgChart({ people }: { people: readonly ChartPerson[] }) {
  const names = new Set(people.map((p) => p.name));
  // Anyone without a listed manager starts at the top, so a mistyped name never hides a person.
  return <ul className="org">{people.filter((p) => !names.has(p.reportsTo)).map((p) => <Branch key={p.name} person={p} people={people} above={[]} />)}</ul>;
}

/** How many people stand side by side at the foot of a branch. */
function width(person: ChartPerson, people: readonly ChartPerson[], above: readonly string[] = []): number {
  const path = [...above, person.name];
  return Math.max(1, people.filter((p) => p.reportsTo === person.name && !path.includes(p.name)).reduce((n, p) => n + width(p, people, path), 0));
}

function Branch({ person, people, above }: { person: ChartPerson; people: readonly ChartPerson[]; above: readonly string[] }) {
  const path = [...above, person.name];
  const reports = people.filter((p) => p.reportsTo === person.name && !path.includes(p.name));
  // The first person of a team carries its name.
  const startsTeam = person.team && !people.some((p) => p.name === person.reportsTo && p.team === person.team);
  return (
    <li style={{ '--width': width(person, people, above) } as React.CSSProperties}>
      <div className="org-card">
        <StaffPhoto name={person.name} src={person.chartPhoto} />
        <div>
          {startsTeam && <p className="text-sm font-semibold text-leaf">{person.team}</p>}
          <p className="font-semibold leading-snug">{person.name}</p>
          <p className="text-[0.9375rem] leading-snug text-slate">{person.role}</p>
        </div>
      </div>
      {reports.length > 0 && <ul>{reports.map((p) => <Branch key={p.name} person={p} people={people} above={path} />)}</ul>}
    </li>
  );
}
