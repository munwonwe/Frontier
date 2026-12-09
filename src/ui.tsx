import { ArrowRight, X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { asset, dateLabel, href, type Trip } from './data'

export function Brand({ vertical = false }: { vertical?:boolean }) {
  return <span className={'brand' + (vertical ? ' vertical' : '')}><img src={asset('mark.svg')} alt="" width="43" height="43"/><span>FRONTIER<small>TRAVEL & CULTURE COMMUNITY</small></span></span>
}
export function LinkButton({ page, children, light = false }: {page:string; children:ReactNode; light?:boolean}) {
  return <a className={'button' + (light ? ' light' : '')} href={href(page)}>{children}<ArrowRight size={17}/></a>
}
export function PageTitle({ en, title, children }: {en:string; title:string; children?:ReactNode}) {
  return <header className="page-title"><div className="wrap"><span className="eyebrow">{en}</span><h1>{title}</h1>{children && <p>{children}</p>}</div></header>
}
export function Empty({ children = '표시할 항목이 없습니다.' }: {children?:ReactNode}) {
  return <p className="empty">{children}</p>
}
export function Photo({ image, alt, eager=false }: {image:string; alt:string; eager?:boolean}) {
  return <img className="photo" src={asset(image)} alt={alt} loading={eager?'eager':'lazy'} decoding="async"/>
}
export function Modal({ children, label, close }: {children:ReactNode; label:string; close:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} aria-label={label} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget) close()}}>
    <div className="dialog-content"><button className="icon dialog-close" aria-label="닫기" onClick={close}><X size={20}/></button>{children}</div>
  </dialog>
}
export function TripTile({ trip }: {trip:Trip}) {
  return <a className="trip-tile" href={href(trip.status==='완료'?'archive':'schedule')+'?id='+encodeURIComponent(trip.id)}>
    <div className="tile-image"><Photo image={trip.image} alt={trip.title+'를 표현한 생성 이미지'}/><span>{trip.category}</span></div>
    <div className="tile-copy"><span className="meta">{dateLabel(trip.date)} · {trip.place}</span><h3>{trip.title}</h3><ArrowRight size={19}/></div>
  </a>
}
