const d: Record<string, string> = {
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', wallet: 'M3 7h15v12H3zM3 7l12-3v3M15 13h.01', mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', pin: 'M5 8h.01M12 8h.01M19 8h.01M5 16h.01M12 16h.01M19 16h.01', chart: 'M4 20V10M10 20V4M16 20v-7M3 20h18',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', search: 'M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0zm-1.5 4.5L20 20',
  history: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', track: 'M3 7h11v10H3zM14 10h4l3 3v4h-7M7 19h.01M17 19h.01',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21c0-5 3-7 8-7s8 2 8 7', bag: 'M5 8h14l-1 12H6zM9 9V6a3 3 0 0 1 6 0v3',
  server: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01', fire: 'M12 3c1 5 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 2 3 1-2 1-5 1-8z',
  game: 'M7 8h10a5 5 0 0 1 4 8c-1 3-4 0-5-1H8c-1 1-4 4-5 1a5 5 0 0 1 4-8zM8 10v4M6 12h4M16 12h.01',
};
export default function Icon({ n }: { n: string }) { return <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={d[n]} /></svg>; }
