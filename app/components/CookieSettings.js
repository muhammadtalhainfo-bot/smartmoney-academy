'use client';

export default function CookieSettings() {
  return (
    <button type="button" className="mt-4 rounded-lg bg-[#E8C547] px-5 py-3 font-semibold text-black"
      onClick={() => window.dispatchEvent(new Event('ictflow-cookie-settings'))}>
      Change cookie choices
    </button>
  );
}
