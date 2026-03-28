export function SkeletonCard() {
  return (
    <div style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'20px',overflow:'hidden'}}>
      <div className="skeleton" style={{aspectRatio:'4/3'}}/>
      <div style={{padding:'1.1rem',display:'flex',flexDirection:'column',gap:'10px'}}>
        <div className="skeleton" style={{height:'10px',width:'40%'}}/>
        <div className="skeleton" style={{height:'16px',width:'80%'}}/>
        <div className="skeleton" style={{height:'16px',width:'60%'}}/>
        <div className="skeleton" style={{height:'30px',width:'50%',marginTop:'8px'}}/>
      </div>
    </div>
  );
}
export function SkeletonText({ lines=3 }: { lines?: number }) {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
      {Array.from({length:lines}).map((_,i)=>(
        <div key={i} className="skeleton" style={{height:'14px',width:i===lines-1?'60%':'100%'}}/>
      ))}
    </div>
  );
}
