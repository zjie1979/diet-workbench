const paths = {
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-9 16-9 16 0Z"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 next:'<path d="m9 6 6 6-6 6"/>',back:'<path d="m15 6-6 6 6 6"/>',
 arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 swap:'<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',
 star:'<path d="m12 2 3 6.6 7 .9-5.1 5 1.2 7-6.1-3.3-6.1 3.3 1.2-7L2 9.5l7-.9Z"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 fire:'<path d="M13 2c.6 5-4 6-2 10 2 0 4-2 5-5 7 7 3 15-4 15S1 16 6 8q1 2 2 2c0-4 4-5 5-8Z" fill="currentColor" stroke-width="1"/><path d="M12 13c-5 4-3 7 0 7s4-3 2-5l-1 2q-1-1-1-4" fill="white" stroke="none"/>',
 scale:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M6.5 8q5.5-4 11 0l-2 4h-7ZM12 12l1-3"/>',
 bite:'<path d="M5 3v6m-3-6v5q0 3 3 3t3-3V3M5 11v10M20 3q-6 1-6 10h6m0-10v18"/><path d="M11 4v2" stroke-width="2.5"/>',
 fist:'<path d="M4 12V7q1-4 4-1V5q2-4 4 0 2-3 4 1 3-2 4 1v7l-3 6H8L3 14q-2-4 2-4h6q3 3-2 4h-1M8 6v4m4-5v4m4-3v4"/>',
 plate:'<path d="M2 12h20c-1 5-6 8-10 8S3 17 2 12ZM8 8Q3 8 4 4q6 0 6 6m2 1q0-8 8-8 0 6-5 6M9 21h6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l3 1"/>',
 loop:'<path d="M3 11q3-13 17-5l1-4m-1 4h-5M21 13q-3 13-17 5l-1 4m1-4h5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M8 3v4m8-4v4M3 10h18m-13 5 3 2 5-4"/>',
 cup:'<path d="M5 7h14l-2 14H7ZM3 7h18M11 7l2-5h4M6 13q2-2 6 0t6 0"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 berry:'<path d="M5 8Q12 5 19 8C25 13 14 22 12 22S-1 13 5 8ZM7 3l5 4 5-4m-5 4V2M8 12h.2m7.6 0h.2m-4 4h.2"/>',
 cake:'<path d="M3 20h18v-9L12 5 3 11Zm0-9h18M3 15q2-2 5 0t5 0 5 0l3 1"/><circle cx="12" cy="4" r="2"/>',
 bell:'<path d="M4 18h16l-2-4V9q0-6-6-6T6 9v5ZM10 21h4"/>',
 sun:'<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 out:'<path d="M14 3h7v7M21 3 11 13M10 4H4v16h16v-6"/>'
};
function icon(key,size=22){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>';
}
