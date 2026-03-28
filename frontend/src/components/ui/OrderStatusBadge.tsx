'use client';
import { OrderStatus } from '@/types';

const statusConfig: Record<OrderStatus, { label: string; bg: string; color: string; dot: string }> = {
  PENDING:    { label:'En attente',    bg:'rgba(245,197,66,0.1)',  color:'#f5c542', dot:'#f5c542' },
  PAID:       { label:'Payé',          bg:'rgba(108,99,255,0.1)', color:'#a78bfa', dot:'#6c63ff' },
  PROCESSING: { label:'En traitement', bg:'rgba(59,130,246,0.1)', color:'#60a5fa', dot:'#3b82f6' },
  SHIPPED:    { label:'Expédié',       bg:'rgba(168,85,247,0.1)', color:'#c084fc', dot:'#a855f7' },
  DELIVERED:  { label:'Livré',         bg:'rgba(67,233,123,0.1)', color:'#43e97b', dot:'#43e97b' },
  CANCELLED:  { label:'Annulé',        bg:'rgba(255,77,109,0.1)', color:'#ff4d6d', dot:'#ff4d6d' },
  REFUNDED:   { label:'Remboursé',     bg:'rgba(148,163,184,0.1)',color:'#94a3b8', dot:'#94a3b8' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const c = statusConfig[status];
  return (
    <span style={{display:'inline-flex',alignItems:'center',gap:'6px',padding:'4px 12px',borderRadius:'50px',background:c.bg,color:c.color,fontSize:'11px',fontWeight:700,fontFamily:'Syne,sans-serif',letterSpacing:'0.04em',border:`1px solid ${c.dot}22`}}>
      <span style={{width:'6px',height:'6px',borderRadius:'50%',background:c.dot,display:'inline-block',flexShrink:0}}/>
      {c.label}
    </span>
  );
}
