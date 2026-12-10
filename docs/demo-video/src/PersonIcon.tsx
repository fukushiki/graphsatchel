import React from 'react';

export const people = {
  morgan: {name: 'Morgan Chen', role: 'Facility manager', color: '#52627e', background: '#e9edf4', badge: 'plan'},
  alex: {name: 'Alex Rivera', role: 'Server technician', color: '#1558d6', background: '#e7efff', badge: 'server'},
  sam: {name: 'Sam Okafor', role: 'Interconnect technician', color: '#16866b', background: '#e2f3ed', badge: 'cable'},
} as const;
export type Person = keyof typeof people;

/** Original symbolic people, not portraits or depictions of real individuals. */
export function PersonIcon({person, size = 64}: {person: Person; size?: number}) {
  const p = people[person];
  return <svg width={size} height={size} viewBox="0 0 80 80" role="img" aria-label={p.name + ', ' + p.role}>
    <circle cx="40" cy="40" r="39" fill={p.background}/>
    <circle cx="35" cy="26" r="12" fill={p.color}/>
    <path d="M13 63v-8c0-13 10-20 22-20s22 7 22 20v8z" fill={p.color}/>
    <path d="M29 38l6 9 6-9" fill="none" stroke="white" strokeWidth="3" strokeLinejoin="round"/>
    <rect x="47" y="44" width="28" height="29" rx="7" fill="white" stroke={p.color} strokeWidth="2"/>
    {p.badge === 'plan' ? <g fill="none" stroke={p.color} strokeWidth="2.5" strokeLinecap="round"><path d="M54 52h14M54 58h14M54 64h8"/></g>
      : p.badge === 'server' ? <g stroke={p.color} strokeWidth="2" fill="none"><rect x="53" y="50" width="16" height="7" rx="1"/><rect x="53" y="60" width="16" height="7" rx="1"/><circle cx="57" cy="53.5" r=".8" fill={p.color}/><circle cx="57" cy="63.5" r=".8" fill={p.color}/></g>
      : <g stroke={p.color} strokeWidth="2.5" fill="none" strokeLinecap="round"><path d="M54 51v7c0 7 14 7 14 0v-7"/><path d="M52 50h4v6h-4zM66 50h4v6h-4z"/></g>}
  </svg>;
}
