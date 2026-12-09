import { ArrowLeft, ArrowRight, CalendarDays, ChevronLeft, ChevronRight, MapPin, Search, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { categories, changeApplication, href, money, monthDate, orgNames } from './data'
import type { ScreenProps } from './main'
import { Empty, LinkButton, Modal, PageTitle, Photo, TripTile } from './ui'

const query = new URLSearchParams(location.search)
const detail = (page:string,id:string) => href(page)+'?id='+encodeURIComponent(id)

export function About({store}:ScreenProps) {
  const [node,setNode] = useState(0)
  return <><PageTitle en="ABOUT FRONTIER" title="함께 발견하는 새로운 일상">여행, 문화, 체험으로 서로를 알아가는 커뮤니티.</PageTitle>
    <div className="wrap content editorial"><Photo image="table.webp" alt="테라스에서 식사하는 친구들을 표현한 생성 이미지"/><div><span className="eyebrow">OUR PURPOSE</span><h2>한 걸음 밖으로,<br/>한 걸음 더 가까이.</h2><p>FRONTIER는 낯선 풍경을 만나고 새로운 관계를 쌓는 활동형 커뮤니티입니다. 도시 산책부터 야외 모험까지 각자의 호기심을 나누고, 서로의 속도를 존중하며 함께 경험합니다.</p><LinkButton page="schedule">활동 일정</LinkButton></div></div>
    <section className="org"><div className="wrap content"><span className="eyebrow">OUR COMMUNITY</span><h2>FRONTIER를 만드는 사람들</h2><p className="demo-note">예시 운영 구조</p><div className="org-hub">FRONTIER COMMUNITY</div><div className="org-nodes">{orgNames.map((name,i)=><button key={name} className={node===i?'selected':''} aria-pressed={node===i} onClick={()=>setNode(i)}>{name}</button>)}</div><div className="org-detail" aria-live="polite"><strong>{orgNames[node]}</strong><p>{store.org[node]}</p></div></div></section>
  </>
}
export function NoticePage({store}:ScreenProps) {
  const [search,setSearch]=useState('')
  const [category,setCategory]=useState('')
  const [period,setPeriod]=useState('')
  const available = store.notices.filter(n=>n.published).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.date.localeCompare(a.date))
  const index=available.findIndex(n=>n.id===query.get('id'))
  const notice=available[index]
  return <><PageTitle en="COMMUNITY NEWS" title="공지사항">FRONTIER 운영 소식과 활동 안내를 확인하세요.</PageTitle>
    <div className="wrap content"><p className="demo-note">데모 공지</p>{notice?<article className="reading"><a className="text-link" href={href('notice')}><ArrowLeft size={16}/> 공지 목록</a><p className="meta">{notice.category} · {notice.date}</p><h2>{notice.title}</h2><p className="prose">{notice.body}</p><div className="detail-nav">{available[index-1]&&<a href={detail('notice',available[index-1].id)}>← 이전 공지</a>}{available[index+1]&&<a href={detail('notice',available[index+1].id)}>다음 공지 →</a>}</div></article>:<>
      <div className="filters"><label><Search size={17}/> <input aria-label="공지 검색" placeholder="공지 검색" value={search} onChange={e=>setSearch(e.target.value)}/></label><select aria-label="공지 분류" value={category} onChange={e=>setCategory(e.target.value)}><option value="">전체 공지</option><option value="pinned">중요 공지</option>{[...new Set(available.map(n=>n.category))].map(c=><option key={c}>{c}</option>)}</select><input type="month" aria-label="공지 월 필터" value={period} onChange={e=>setPeriod(e.target.value)}/></div>
      <div className="row-list">{available.filter(n=>(!category||(category==='pinned'?n.pinned:n.category===category))&&n.date.startsWith(period)&&(n.title+' '+n.body).includes(search.trim())).map(n=><a className="list-row" key={n.id} href={detail('notice',n.id)}><span className="pill">{n.pinned?'중요':n.category}</span><strong>{n.title}</strong><time>{n.date}</time><ArrowRight size={17}/></a>)}</div>
      {!available.some(n=>(!category||(category==='pinned'?n.pinned:n.category===category))&&n.date.startsWith(period)&&(n.title+' '+n.body).includes(search.trim()))&&<Empty>해당하는 공지가 없습니다.</Empty>}
    </>}</div>
  </>
}
export function Schedule({store,role,update}:ScreenProps) {
  const [mode,setMode]=useState('캘린더')
  const [category,setCategory]=useState(query.get('category')??'')
  const [status,setStatus]=useState('')
  const [period,setPeriod]=useState(()=>store.trips.find(t=>t.status==='모집 중')?.date.slice(0,7)??monthDate(1).slice(0,7))
  const [year,month]=period.split('-').map(Number)
  const start=new Date(year,month-1,1).getDay()
  const last=new Date(year,month,0).getDate()
  const move=(by:number)=>{const d=new Date(year,month-1+by,1);setPeriod(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'))}
  const trip=store.trips.find(t=>t.id===query.get('id'))
  const trips=store.trips.filter(t=>(!category||t.category===category)&&(!status||t.status===status)).sort((a,b)=>a.date.localeCompare(b.date))
  const application=trip&&store.applications[trip.id]
  return <><PageTitle en="THE TRAVEL PLANNER" title="활동 일정">가까운 산책부터 멀리 떠나는 모험까지, 다음 일정을 골라보세요.</PageTitle>
    <div className="wrap content"><p className="demo-note">가상 일정과 데모 신청</p>
    {trip?<article className="trip-detail">
      <a className="text-link" href={href('schedule')}><ArrowLeft size={16}/> 일정 목록</a>
      <div className="editorial"><Photo image={trip.image} alt={trip.title+'를 표현한 생성 이미지'}/><div><span className="pill">{trip.status}</span><h2>{trip.title}</h2><p>{trip.body}</p><ul className="facts"><li><CalendarDays size={17}/> {trip.date} {trip.time}</li><li><MapPin size={17}/> {trip.place}</li><li><Users size={17}/> 정원 {trip.capacity}명 · 예상 비용 {money(trip.fee)}</li><li>신청 마감 · {trip.deadline}</li><li>담당 · 데모 운영팀</li></ul>
      {application&&<p className="pill">{application}</p>}
      {role==='GUEST'?<LinkButton page="members">데모 회원으로 참여</LinkButton>:application&&application!=='참석 완료'?<button className="button" onClick={()=>update(s=>changeApplication(s,trip,false),'신청을 취소했습니다.')}>신청 취소</button>:!application&&trip.status==='모집 중'&&trip.deadline>=monthDate(new Date().getDate())?<button className="button" onClick={()=>update(s=>changeApplication(s,trip,true),'신청 상태를 저장했습니다.')}>{trip.capacity>0?'참석 신청':'대기 신청'}</button>:null}
      </div></div></article>:<>
      <div className="filters"><div className="segments">{['캘린더','리스트'].map(m=><button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}</button>)}</div>
      <select aria-label="활동 유형" value={category} onChange={e=>setCategory(e.target.value)}><option value="">모든 유형</option>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select>
      <select aria-label="모집 상태" value={status} onChange={e=>setStatus(e.target.value)}><option value="">모든 상태</option>{['모집 중','모집 마감','완료'].map(s=><option key={s}>{s}</option>)}</select></div>
      {mode==='캘린더'&&<><div className="calendar-head"><h2>{year}년 {month}월</h2><div><button className="icon" aria-label="이전 달" onClick={()=>move(-1)}><ChevronLeft/></button><button className="icon" aria-label="다음 달" onClick={()=>move(1)}><ChevronRight/></button></div></div>
      <div className="calendar" aria-label={year+'년 '+month+'월 캘린더'}>{['일','월','화','수','목','금','토'].map(d=><strong key={d}>{d}</strong>)}{Array.from({length:start+last},(_,i)=>{const day=i-start+1;return <div className="calendar-cell" key={i}>{day>0&&<><span>{day}</span>{trips.filter(t=>t.date===period+'-'+String(day).padStart(2,'0')).map(t=><a href={detail('schedule',t.id)} title={t.title} key={t.id}>{t.title}</a>)}</>}</div>})}</div></>}
      <div className="trip-grid schedule-grid">{trips.filter(t=>mode==='리스트'||t.date.startsWith(period)).map(t=><TripTile key={t.id} trip={t}/>)}</div>
      {!trips.some(t=>mode==='리스트'||t.date.startsWith(period))&&<Empty>표시할 일정이 없습니다.</Empty>}
    </>}</div>
  </>
}
export function Archive({store}:ScreenProps) {
  const [year,setYear]=useState('')
  const all=store.trips.filter(t=>t.status==='완료').sort((a,b)=>b.date.localeCompare(a.date))
  const active=all.find(t=>t.id===query.get('id'))
  return <><PageTitle en="FIELD NOTES" title="활동 기록">여행의 순간과 함께한 이야기를 모았습니다.</PageTitle>
  <div className="wrap content"><p className="demo-note">기록 예시 · 사진은 생성 이미지입니다.</p>{active?<article className="reading"><a className="text-link" href={href('archive')}><ArrowLeft size={16}/> 활동 기록</a><p className="meta">{active.date} · {active.place}</p><h2>{active.title}</h2><Photo image={active.image} alt={active.title+'를 표현한 생성 이미지'}/><p className="prose">{active.body}</p><LinkButton page="gallery">갤러리</LinkButton></article>:<>
  <div className="filters"><select value={year} onChange={e=>setYear(e.target.value)} aria-label="활동 연도"><option value="">전체 연도</option>{[...new Set(all.map(t=>t.date.slice(0,4)))].map(y=><option key={y}>{y}</option>)}</select></div>
  {all.filter(t=>t.date.startsWith(year)).map(t=><article className="editorial archive-entry" key={t.id}><a href={detail('archive',t.id)}><Photo image={t.image} alt={t.title+'를 표현한 생성 이미지'}/></a><div><span className="eyebrow">{t.date} · {t.category}</span><h2>{t.title}</h2><p>{t.body}</p><a className="text-link" href={detail('archive',t.id)}>기록 읽기 <ArrowRight size={16}/></a></div></article>)}{!all.length&&<Empty/>}</>}</div></>
}
export function Gallery({store}:ScreenProps) {
  const photos=store.gallery.filter(p=>p.published)
  const [filter,setFilter]=useState('')
  const [index,setIndex]=useState<number|null>(null)
  const [swipe,setSwipe]=useState(0)
  const shown=photos.filter(p=>!filter||p.name===filter)
  const item=index===null?undefined:shown[index]
  const move=(by:number)=>setIndex(i=>i===null?null:(i+by+shown.length)%shown.length)
  useEffect(()=>{
    if(index===null)return
    const key=(e:KeyboardEvent)=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')setIndex((index+(e.key==='ArrowLeft'?-1:1)+shown.length)%shown.length)
    }
    addEventListener('keydown',key)
    return()=>removeEventListener('keydown',key)
  },[index,shown.length])
  return <><PageTitle en="THE PHOTO JOURNAL" title="갤러리">빛과 풍경, 그리고 함께하는 순간.</PageTitle><div className="wrap content"><p className="demo-note">모든 사진은 활동을 예시하는 생성 이미지입니다.</p><div className="filters gallery-filters">{['',...new Set(photos.map(p=>p.name))].map(n=><button className="plain" aria-pressed={filter===n} key={n} onClick={()=>setFilter(n)}>{n||'전체'}</button>)}</div><div className="gallery-grid">{shown.map((p,i)=><button key={p.id} onClick={()=>setIndex(i)}><Photo image={p.image} alt={p.caption+' 생성 이미지'}/><span>{p.name} <ArrowRight size={16}/></span></button>)}</div>{!shown.length&&<Empty>표시할 사진이 없습니다.</Empty>}</div>
  {item&&<Modal label="사진 확대" close={()=>setIndex(null)}><div onTouchStart={e=>setSwipe(e.touches[0].clientX)} onTouchEnd={e=>{const delta=e.changedTouches[0].clientX-swipe;if(Math.abs(delta)>40)move(delta>0?-1:1)}}><Photo image={item.image} alt={item.caption+' 생성 이미지'} eager/></div><div className="lightbox-controls"><button className="icon" aria-label="이전 사진" onClick={()=>move(-1)}><ChevronLeft/></button><p>{item.name} · {(index??0)+1} / {shown.length}</p><button className="icon" aria-label="다음 사진" onClick={()=>move(1)}><ChevronRight/></button></div></Modal>}</>
}
export function Rules({store,role}:ScreenProps) {
  const entries=store.rules.filter(r=>!r.private||role!=='GUEST')
  return <><PageTitle en="COMMUNITY GUIDE" title="운영 규정">모두가 편안하게 활동하기 위한 약속.</PageTitle><div className="wrap content rule-layout"><aside><p className="demo-note">규정 초안 예시</p>{entries.map(r=><a key={r.title} href={'#'+encodeURIComponent(r.title)}>{r.title}</a>)}</aside><div>{entries.map(r=><article key={r.title} id={r.title}><span className="meta">v{r.version} · 적용일 {r.date}{r.private?' · 회원 전용':''}</span><h2>{r.title}</h2><p>{r.body}</p></article>)}</div></div></>
}
