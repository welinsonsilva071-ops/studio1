import { Crop, Wand2, Text, SlidersHorizontal, Star, UploadCloud, AudioWaveform, Volume2 } from 'lucide-react';

export const Icons = {
  logo: (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
      <path d="m9 12 2 2 4-4"></path>
    </svg>
  ),
  crop: Crop,
  adjust: SlidersHorizontal,
  filters: (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="6" cy="6" r="3"></circle>
        <circle cx="18" cy="18" r="3"></circle>
        <path d="M6 21v-3.5a3.5 3.5 0 0 1 3.5-3.5h5A3.5 3.5 0 0 1 18 14.5V15"></path>
        <path d="M18 9v-3.5A3.5 3.5 0 0 0 14.5 2h-5A3.5 3.5 0 0 0 6 5.5V9"></path>
    </svg>
  ),
  text: Text,
  stickers: Star,
  ai: Wand2,
  audio: AudioWaveform,
  export: UploadCloud,
};
