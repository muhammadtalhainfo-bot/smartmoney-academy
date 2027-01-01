'use client';

import { useEffect, useState } from 'react';

import { trackEvent } from '@/lib/analytics'

const preference = 'ictflow:study-zone'
const ny = 'America/New_York';
const zones = ['UTC', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Dubai', 'Europe/London', 'Europe/Berlin', 'Africa/Lagos', 'Africa/Johannesburg', 'America/Chicago', 'America/Los_Angeles', 'Asia/Singapore', 'Australia/Sydney', ny];
const windows = [
  ['Asian range', 19, 24, '19:00–00:00'],
  ['London', 2, 5, '02:00–05:00'],
  ['New York AM', 7, 11, '07:00–11:00'],
];
const eastern = new Intl.DateTimeFormat('en-GB', { timeZone: ny, hourCycle: 'h23', hour: '2-digit' });

function inNewYork(date, hour) {
  // At these UTC candidates the Eastern offset is either four or five hours.
  const first = Date.parse(date + 'T00:00:00Z') + (hour + 4) * 3600000;
  return Number(eastern.format(first)) === hour % 24 ? first : first + 3600000;
}

function localTime(date, hour, zone) {
  const instant = inNewYork(date, hour);
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short',
  }).format(instant);
}

function calendar(date, name, start, end) {
  const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z'
  const begin = stamp(inNewYork(date,start))
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ICT Flow//Study//EN','BEGIN:VEVENT',
    'UID:study-'+begin+'@ictflow.com','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+begin,
    'DTEND:'+stamp(inNewYork(date,end)),'SUMMARY:ICT Flow - '+name+' chart replay',
    'URL:https://ictflow.com/learn/ict-killzones#session-clock',
    'TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}

function download(date, name, start, end) {
  const url = URL.createObjectURL(new Blob([calendar(date,name,start,end)], {type:'text/calendar;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'ictflow-'+date+'-'+start+'.ics'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
  trackEvent('study_calendar_click',{session_name:name})
}

export default function SessionClock() {
  const [date, setDate] = useState('');
  const [zone, setZone] = useState('UTC');
  const [device, setDevice] = useState('');
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const here = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      setDevice(here);
      let preferred
      try { preferred = localStorage.getItem(preference) } catch {}
      setZone(zones.includes(preferred) || preferred === here ? preferred : here);
      setDate(new Intl.DateTimeFormat('sv-SE', { timeZone: ny }).format(new Date()));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const valid = /^(20\d\d)-\d\d-\d\d$/.test(date) && date >= '2007-01-01';
  return (
    <section id="session-clock" className="my-8 scroll-mt-24 rounded-xl border border-[#584c2e] bg-[#121310] p-4 sm:p-6">
      <h2 className="text-xl font-semibold text-white">ICT killzone time converter</h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-300">Choose the New York date each window begins. Times use a 24-hour clock. The Asian range ends at midnight the following day.</p>
      <div className="my-5 grid gap-4 sm:grid-cols-2">
        <label className="min-w-0 text-sm text-gray-200">New York start date
          <input type="date" min="2007-01-01" max="2099-12-31" value={date} onChange={e => setDate(e.target.value)} className="mt-2 block w-full min-w-0 rounded-lg border border-[#625635] bg-black p-3" />
        </label>
        <label className="min-w-0 text-sm text-gray-200">Convert to
          <select className="mt-2 block w-full rounded-lg border border-[#625635] bg-black p-3" value={zone} onChange={e => {
            setZone(e.target.value)
            try { localStorage.setItem(preference,e.target.value) } catch {}
          }}>
            {[...new Set([...zones, device].filter(Boolean))].map(z => <option value={z} key={z}>{z.replaceAll('_',' ')}</option>)}
          </select>
        </label>
      </div>
      <p className="mb-3 text-sm text-gray-300">Download a single study window as an .ics file to import into your calendar. The file uses the selected New York date and opens in your calendar’s time zone.</p>
      <div aria-live="polite">
        {windows.map(([name, start, end, label]) => (
          <div key={name} className="flex flex-wrap items-center justify-between gap-2 border-t border-[#39392f] py-4 text-sm">
            <div><strong>{name}</strong><div className="text-gray-300">{label} New York</div></div>
            {valid && <div className="text-[#efcf71] tabular-nums">{localTime(date, start, zone)} – {localTime(date, end, zone)}</div>}
            {valid && <button type="button" aria-label={'Download '+name+' calendar file'} onClick={()=>download(date,name,start,end)}
              className="rounded-lg border border-white/25 px-3 py-2 text-white hover:border-yellow-400">Calendar ↓</button>}
          </div>
        ))}
        {!valid && <p>Choose a date between 2007 and 2099.</p>}
        {valid && eastern.format(inNewYork(date, 2)) !== '02' && <p>Clocks skip 02:00 in New York on this date. The conversion starts at 03:00.</p>}
      </div>
      <p className="text-xs leading-relaxed text-gray-400">These are the study windows used in this exercise. They vary by convention and do not describe exchange opening hours.</p>
    </section>
  );
}
