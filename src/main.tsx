import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Menu, UserRound, X } from 'lucide-react'
import '@fontsource-variable/noto-sans-kr/index.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './styles.css'
import { allowed, base, href, loadStore, roles, routes, storageKey, titles, type Page, type Role, type Store } from './data'
import { Brand, LinkButton, PageTitle } from './ui'
import { Home } from './Home'
import { About, Archive, Gallery, NoticePage, Rules, Schedule } from './PublicPages'
import { Admin, Board, Finance, Members } from './MemberPages'

export type ScreenProps = { store:Store; role:Role; update:(fn:(state:Store)=>Store, message?:string)=>void }
const publicNav = routes.slice(0,6)
const pageSlug = location.pathname.slice(base.length).split('/')[0] || 'home'
const page = pageSlug as Page
function App() {
  const [store,setStore] = useState(loadStore)
  const [role,setRole] = useState<Role>(()=>roles.find(r=>r===sessionStorage.getItem('frontier-role'))??'GUEST')
  const [menu,setMenu] = useState(false)
  const [message,setMessage] = useState('')
  const [intro,setIntro] = useState(()=>page==='home' && !sessionStorage.getItem('frontier-intro') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const endIntro = () => { sessionStorage.setItem('frontier-intro','1');setIntro(false) }
  useEffect(()=>{
    document.title = page==='home'?'FRONTIER — 함께 떠나는 새로운 일상':`${titles[page] ?? '페이지를 찾을 수 없음'} | FRONTIER`
    if (!intro) return
    const timer = setTimeout(endIntro,2450)
    return () => clearTimeout(timer)
  },[intro])
  useEffect(()=>{try {localStorage.setItem(storageKey,JSON.stringify(store))} catch {setMessage('브라우저에서 데모 데이터를 저장할 수 없습니다.')}},[store])
  useEffect(()=>{if(message){const timer=setTimeout(()=>setMessage(''),3800);return()=>clearTimeout(timer)}},[message])
  const update:ScreenProps['update'] = (fn,note) => {setStore(fn);if(note)setMessage(note)}
  const chooseRole = (r:Role) => {sessionStorage.setItem('frontier-role',r);setRole(r);setMessage('데모 권한을 변경했습니다.')}
  const shared = {store,role,update}
  const screens = {about:<About {...shared}/>,notice:<NoticePage {...shared}/>,schedule:<Schedule {...shared}/>,archive:<Archive {...shared}/>,gallery:<Gallery {...shared}/>,rules:<Rules {...shared}/>,members:<Members {...shared} chooseRole={chooseRole}/>,board:<Board {...shared}/>,finance:<Finance {...shared}/>,admin:<Admin {...shared}/>,home:<Home store={store}/>}
  const navigation = publicNav.map(p=><a key={p} className={page===p?'active':''} aria-current={page===p?'page':undefined} href={href(p)}>{p.toUpperCase()}</a>)
  return <>
    {intro && <div className="intro"><div className="intro-sun"/><div className="intro-sea"/><div className="intro-brand"><Brand vertical/><p>BEYOND THE ORDINARY, TOGETHER.</p></div><button className="plain" onClick={endIntro}>인트로 건너뛰기</button></div>}
    <div inert={intro || undefined}>
    <a className="skip" href="#main">본문으로 건너뛰기</a>
    <header className="site-header"><div className="header-inner">
      <a href={href()} title="홈으로"><Brand/></a>
      <nav className={menu?'main-nav open':'main-nav'} aria-label="주 메뉴">{navigation}</nav>
      <div className="header-actions"><a className="member-link" href={href('members')} aria-current={page==='members'?'page':undefined}><UserRound size={16}/><span>{role==='GUEST'?'MEMBER / LOGIN':role}</span></a>
      <button className="icon menu-toggle" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label={menu?'메뉴 닫기':'메뉴 열기'}>{menu?<X/>:<Menu/>}</button></div>
    </div></header>
    {role !== 'GUEST' && <nav className="member-nav" aria-label="회원 메뉴"><div className="wrap">{(['members','board','finance','admin'] as Page[]).filter(p=>allowed(role,p)).map(p=><a key={p} href={href(p)} aria-current={page===p?'page':undefined}>{titles[p]}</a>)}</div></nav>}
    <main id="main">{!Object.hasOwn(screens,page)?<><PageTitle en="404" title="페이지를 찾을 수 없습니다."/><div className="wrap content"><LinkButton page="">홈으로</LinkButton></div></>:allowed(role,page)?screens[page]:<><PageTitle en={page.toUpperCase()} title={titles[page]}>이 화면을 이용하려면 데모 권한을 선택해 주세요.</PageTitle><div className="wrap content"><LinkButton page="members">데모 회원 공간</LinkButton></div></>}</main>
    <footer className="footer"><div className="wrap footer-inner"><a href={href()}><Brand/></a><p>BEYOND THE ORDINARY, TOGETHER.</p><span>© {new Date().getFullYear()} FRONTIER · DEMO MODE</span></div></footer>
    <div role="status" className={message?'toast':'status'}>{message}</div>
    </div>
  </>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>)
