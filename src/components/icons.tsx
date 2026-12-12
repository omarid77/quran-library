import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function MarkIcon(props: IconProps) {
  return <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}><path d="M24 3 29 14l12-5-5 12 11 5-11 5 5 12-12-5-5 11-5-11-12 5 5-12L1 26l11-5L7 9l12 5 5-11Z" stroke="currentColor" strokeWidth="1.3"/><circle cx="24" cy="26" r="8" stroke="currentColor" strokeWidth="1.3"/><circle cx="24" cy="26" r="2" fill="currentColor"/></svg>;
}

export function PlayIcon({ playing = false, ...props }: IconProps & { playing?: boolean }) {
  return playing
    ? <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>
    : <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M8 5.8c0-.8.9-1.3 1.6-.9l10 6.2a1 1 0 0 1 0 1.7l-10 6.2a1 1 0 0 1-1.6-.9V5.8Z"/></svg>;
}

export function ArrowIcon(props: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export function SearchIcon(props: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7"/><path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}

export function VolumeIcon(props: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}><path d="M4 9v6h4l5 4V5L8 9H4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M16 9a4 4 0 0 1 0 6m2.5-8.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>;
}
