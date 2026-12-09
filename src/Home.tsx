import { ArrowDown, ArrowRight, CalendarDays, Compass, MapPin, Mountain, Sparkles, Users, Waves } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { asset, categories, dateLabel, href, type Store } from './data'
import { LinkButton, Photo, TripTile } from './ui'

const categoryIcons = [Compass, Sparkles, Waves, Mountain, Users]
export function Home({ store }: {store:Store}) {
  const upcoming = store.trips.filter(t=>t.status!=='완료').sort((a,b)=>a.date.localeCompare(b.date))
  const next = upcoming[0]
  const recent = store.trips.find(t=>t.status==='완료')
  const hero = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 850px)').matches) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => hero.current?.style.setProperty('--scroll', Math.min(42, window.scrollY * .095) + 'px'))
    }
    addEventListener('scroll', onScroll, {passive:true})
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', onScroll) }
  }, [])
  return <>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-photo" ref={hero} style={{backgroundImage:`url('${asset('hero.webp')}')`}}/>
      <div className="hero-sun" aria-hidden="true"/>
      <svg className="hero-breeze" aria-hidden="true" viewBox="0 0 440 130" fill="none">
        <path d="M4 54c114-22 160-26 256-19 60 5 117 1 176-16M24 67c101-19 153-23 224-17 65 6 113 2 149-6" stroke="#fff" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
      <div className="wrap hero-content">
        <span className="hero-kicker"><span/> TRAVEL · CULTURE · ADVENTURE</span>
        <h1 id="hero-title">Beyond the ordinary,<br/><em>together.</em></h1>
        <p>{store.settings.headline}</p>
        <LinkButton page="schedule" light>활동 둘러보기</LinkButton>
      </div>
      <a href="#explore" className="hero-scroll" aria-label="활동 분야로 이동"><ArrowDown size={18}/></a>
    </section>
    {next && <div className="wrap next-wrap"><div className="next-trip">
      <div className="next-label"><CalendarDays size={21}/><span><small>NEXT ADVENTURE</small>다가오는 활동</span></div>
      <div className="next-name"><strong>{next.title}</strong><span><MapPin size={14}/>{next.place} · {dateLabel(next.date)}</span></div>
      <a href={href('schedule')+'?id='+encodeURIComponent(next.id)} className="text-link">일정 보기 <ArrowRight size={17}/></a>
    </div></div>}
    <section id="explore" className="wrap home-section">
      <div className="section-intro"><div><span className="eyebrow">THE FRONTIER WAY</span><h2>함께라서 더 넓어지는 세상.</h2></div><p>가까운 도시의 골목부터 탁 트인 자연까지.<br/>취향을 나누고 새로운 경험을 쌓아갑니다.</p></div>
      <div className="pursuits">{categories.map((c,i)=>{const Icon=categoryIcons[i];return <a key={c.en} href={href('schedule')+'?category='+encodeURIComponent(c.name)}><Icon size={24}/><span>{c.en}</span><strong>{c.name}</strong><small>{c.text}</small></a>})}</div>
    </section>
    <section className="upcoming"><div className="wrap home-section">
      <div className="section-intro"><div><span className="eyebrow">UPCOMING ADVENTURES</span><h2>다음 여행의 시작</h2></div><a className="text-link" href={href('schedule')}>전체 일정 <ArrowRight size={17}/></a></div>
      <p className="demo-note">가상 활동 · 사진은 생성 이미지입니다.</p>
      <div className="trip-grid">{upcoming.slice(0,3).map(trip=><TripTile key={trip.id} trip={trip}/>)}</div>
    </div></section>
    {recent && <section className="wrap home-section editorial"><Photo image={recent.image} alt="바닷가 캠핑을 표현한 생성 이미지"/><div><span className="eyebrow">FIELD NOTES · 데모 기록</span><h2>{recent.title}</h2><p>{recent.body}</p><LinkButton page="archive">활동 기록 보기</LinkButton></div></section>}
    <section className="wrap notices-home"><div><span className="eyebrow">COMMUNITY NEWS</span><h2>최근 소식</h2></div><div>{store.notices.filter(n=>n.published).slice(0,3).map(n=><a key={n.id} href={href('notice')+'?id='+encodeURIComponent(n.id)}><span>{n.title}</span><ArrowRight size={17}/></a>)}</div></section>
    <section className="join"><div className="wrap"><span className="eyebrow">FIND YOUR FRONTIER</span><h2>다음 이야기를 함께 써요.</h2><div className="actions"><LinkButton page="about" light>커뮤니티 알아보기</LinkButton><LinkButton page="members">회원 공간</LinkButton></div></div></section>
  </>
}
