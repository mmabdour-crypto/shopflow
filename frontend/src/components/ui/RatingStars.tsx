'use client';
import { Star } from 'lucide-react';

interface Props { note: number; max?: number; size?: number; interactive?: boolean; onChange?: (n: number) => void; }

export default function RatingStars({ note, max=5, size=14, interactive=false, onChange }: Props) {
  return (
    <div style={{display:'flex',gap:'2px'}}>
      {Array.from({length:max}).map((_,i)=>(
        <Star key={i} size={size} onClick={()=>interactive&&onChange&&onChange(i+1)}
          style={{cursor:interactive?'pointer':'default',transition:'all 0.15s',transform:interactive?'scale(1)':'none'}}
          color={i<Math.round(note)?'#f5c542':'rgba(255,255,255,0.15)'}
          fill={i<Math.round(note)?'#f5c542':'none'}
        />
      ))}
    </div>
  );
}
