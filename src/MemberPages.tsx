import { ArrowRight, Bookmark, Flag } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { categories, href, money, monthDate, roles, seed, sum, type Notice, type Post, type Role, type Store, type Trip } from './data'
import type { ScreenProps } from './main'
import { Empty, LinkButton, PageTitle } from './ui'

const newId=()=>crypto.randomUUID()
const value=(data:FormData,key:string)=>String(data.get(key)??'').trim()
const today=()=>monthDate(new Date().getDate())
const month=()=>today().slice(0,7)
const appLink=(id:string)=>href('schedule')+'?id='+encodeURIComponent(id)
const audit=(state:Store,label:string):Store=>({...state,audit:[today()+' · '+label,...state.audit]})
const postCategories=['자유게시판','활동 제안','여행 및 체험 정보','활동 후기','운영진 문의','건의사항']

export function Members({store,role,update,chooseRole}:ScreenProps&{chooseRole:(role:Role)=>void}) {
  const [profile,setProfile]=useState(store.profile)
  return <><PageTitle en="THE MEMBERS LOUNGE" title={role==='GUEST'?'회원 공간':store.profile+'님, 반가워요.'}>활동 신청과 커뮤니티 소식을 한곳에서 확인하세요.</PageTitle>
    <div className="wrap content"><section className="panel demo-panel"><h2>데모 권한 체험</h2><p>가상 회원 데이터가 이 브라우저에 저장됩니다. 권한 선택은 화면 체험용입니다.</p><div className="segments">{roles.map(r=><button aria-pressed={role===r} key={r} onClick={()=>chooseRole(r)}>{r}</button>)}</div></section>
    {role!=='GUEST'&&<div className="dashboard-grid">
      <section className="panel"><h2>내 프로필</h2><p className="meta">가입 승인 · {role}</p><form className="form" onSubmit={e=>{e.preventDefault();if(profile.trim())update(s=>({...s,profile:profile.trim()}),'프로필을 저장했습니다.')}}><label>표시 이름<input value={profile} onChange={e=>setProfile(e.target.value)} required maxLength={35}/></label><button className="button">프로필 저장</button></form>
      <h3>관심 활동</h3><div className="segments">{categories.map(c=><button key={c.name} aria-pressed={store.interests.includes(c.name)} onClick={()=>update(s=>({...s,interests:s.interests.includes(c.name)?s.interests.filter(i=>i!==c.name):[...s.interests,c.name]}))}>{c.name}</button>)}</div></section>
      <section className="panel"><h2>나의 활동</h2>{Object.entries(store.applications).length===0&&<Empty>신청한 활동이 없습니다.</Empty>}{Object.entries(store.applications).map(([id,status])=><a key={id} className="member-row" href={appLink(id)}><strong>{store.trips.find(t=>t.id===id)?.title??'활동'}</strong><span>{status}</span></a>)}<LinkButton page="schedule">새 활동 둘러보기</LinkButton></section>
      <section className="panel"><h2>회원 게시판</h2><p>후기와 활동 제안을 나누세요.</p><LinkButton page="board">게시판 열기</LinkButton></section>
      <section className="panel"><h2>이달의 회비</h2><p>{store.dues[month()+':demo']?'납부 완료':'미납'} · {money(store.settings.due)}</p><LinkButton page="finance">회비 현황</LinkButton></section>
    </div>}
    <button className="plain reset" onClick={()=>{if(confirm('이 브라우저의 데모 데이터를 초기화할까요?')){const initial=seed();setProfile(initial.profile);chooseRole('GUEST');update(()=>initial,'데모 데이터를 초기화했습니다.')}}}>데모 데이터 초기화</button></div>
  </>
}
export function Board({store,update,role}:ScreenProps) {
  const [search,setSearch]=useState('')
  const [category,setCategory]=useState('')
  const [saved,setSaved]=useState(false)
  const [active,setActive]=useState(new URLSearchParams(location.search).get('id')??'')
  const [edit,setEdit]=useState(false)
  const post=store.posts.find(p=>p.id===active&&!p.hidden)
  const change=(id:string,fn:(p:Post)=>Post,note:string)=>update(s=>({...s,posts:s.posts.map(p=>p.id===id?fn(p):p)}),note)
  const open=(id:string)=>{setEdit(false);setActive(id);history.replaceState(null,'',href('board')+(id?'?id='+encodeURIComponent(id):''))}
  function save(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const fields={title:value(data,'title'),category:value(data,'category'),body:value(data,'body')}
    if(!fields.title||!fields.body)return
    if(post&&edit&&post.author===store.profile){change(post.id,p=>({...p,...fields}),'글을 수정했습니다.');setEdit(false);return}
    const item:Post={...fields,id:newId(),author:store.profile,comments:[],bookmarked:false,reported:false,hidden:false}
    update(s=>({...s,posts:[item,...s.posts]}),'글을 저장했습니다.')
    open(item.id)
  }
  const shown=store.posts.filter(p=>!p.hidden&&(!category||p.category===category)&&(!saved||p.bookmarked)&&(p.title+' '+p.body).includes(search.trim()))
  return <><PageTitle en="COMMUNITY BOARD" title="회원 게시판">경험과 다음 활동의 아이디어를 공유하세요.</PageTitle><div className="wrap content"><p className="demo-note">데모 게시판 · 개인정보를 입력하지 마세요.</p>
    {post?<article className="reading"><button className="plain" onClick={()=>open('')}>← 글 목록</button><p className="meta">{post.category} · {post.author}</p><h2>{post.title}</h2><p className="prose">{post.body}</p><div className="actions"><button className="plain" aria-pressed={post.bookmarked} onClick={()=>change(post.id,p=>({...p,bookmarked:!p.bookmarked}),'북마크를 변경했습니다.')}><Bookmark size={17}/> 북마크</button><button className="plain" disabled={post.reported} onClick={()=>change(post.id,p=>({...p,reported:true}),'신고를 접수했습니다.')}><Flag size={17}/> {post.reported?'신고됨':'신고'}</button>{post.author===store.profile&&<button className="plain" onClick={()=>setEdit(!edit)}>글 수정</button>}</div>
    <h3>댓글</h3>{post.comments.map((c,i)=><p className="comment" key={i}>{c}</p>)}<form className="filters" onSubmit={e=>{e.preventDefault();const form=e.currentTarget;const body=value(new FormData(form),'comment');if(body){change(post.id,p=>({...p,comments:[...p.comments,body]}),'댓글을 등록했습니다.');form.reset()}}}><input name="comment" aria-label="댓글" placeholder="댓글 쓰기" maxLength={500} required/><button className="button">댓글 등록</button></form></article>:<>
    <div className="filters"><input aria-label="게시판 검색" placeholder="게시판 검색" value={search} onChange={e=>setSearch(e.target.value)}/><select value={category} onChange={e=>setCategory(e.target.value)} aria-label="게시판 분류"><option value="">전체 분류</option>{postCategories.map(c=><option key={c}>{c}</option>)}</select><button className="plain" aria-pressed={saved} onClick={()=>setSaved(!saved)}>내 북마크</button></div><div className="row-list">{shown.map(p=><button className="list-row" key={p.id} onClick={()=>open(p.id)}><span className="pill">{p.category}</span><strong>{p.title}</strong><span>{p.author}</span><ArrowRight size={16}/></button>)}</div>{!shown.length&&<Empty/>}</>}
    {(!post||edit)&&<form className="form panel" key={post?.id??'new'} onSubmit={save}><h2>{edit?'글 수정':'글 작성'}</h2><label>제목<input name="title" maxLength={100} required defaultValue={post?.title}/></label><label>분류<select name="category" defaultValue={post?.category}>{postCategories.map(c=><option key={c}>{c}</option>)}</select></label><label>내용<textarea name="body" maxLength={5000} required defaultValue={post?.body}/></label><button className="button">글 저장</button></form>}
    {role==='ADMIN'&&<p><a className="text-link" href={href('admin')}>게시판 관리 <ArrowRight size={16}/></a></p>}
  </div></>
}

const csvCell=(input:string|number)=>{
  const cell=String(input)
  return '"'+(/^[\s]*[=+\-@\t\r\n]/.test(cell)&&typeof input==='string'?"'"+cell:cell).replaceAll('"','""')+'"'
}
export function Finance({store,role,update}:ScreenProps) {
  const [period,setPeriod]=useState(month())
  const [annual,setAnnual]=useState(false)
  const rows=store.transactions.filter(t=>t.date.startsWith(annual?period.slice(0,4):period))
  const income=sum(rows.filter(t=>t.amount>0))
  const expenses=-sum(rows.filter(t=>t.amount<0))
  const scale=Math.max(1,income,expenses)
  function exportCsv() {
    const csv=['날짜,항목,금액',...rows.map(t=>[t.date,t.label,t.amount].map(csvCell).join(','))].join('\r\n')
    const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
    const a=document.createElement('a');a.href=url;a.download='frontier-demo-finance.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  return <><PageTitle en="FINANCE" title="회비 및 재정">커뮤니티 운영에 사용되는 데모 수입과 지출을 확인하세요.</PageTitle><div className="wrap content"><p className="demo-note">예시 재정 데이터 · {period}</p>
  <div className="filters"><input type="month" value={period} onChange={e=>{if(e.target.value)setPeriod(e.target.value)}} aria-label="보고 월"/><button className="plain" aria-pressed={annual} onClick={()=>setAnnual(!annual)}>{annual?'연간 보고':'월간 보고'}</button>{role==='ADMIN'&&<button className="plain" onClick={exportCsv}>CSV 내보내기</button>}</div>
  <div className="stats">{[['수입',income],['지출',expenses],['합계',income-expenses]].map(([label,amount])=><div key={label}><span>{label}</span><strong>{money(Number(amount))}</strong></div>)}</div>
  <div className="dashboard-grid"><section className="panel"><h2>기간별 재정 흐름</h2><label className="chart">수입 <meter min={0} max={scale} value={income}/></label><label className="chart">지출 <meter min={0} max={scale} value={expenses}/></label>{rows.map(t=><div className="member-row" key={t.id}><span>{t.date} · {t.label}</span><strong>{money(t.amount)}</strong></div>)}</section>
  <section className="panel"><h2>나의 회비</h2><p>{period} · {money(store.settings.due)} · {store.dues[period+':demo']?'납부 완료':'미납'}</p><h3>납부 내역</h3>{Object.entries(store.dues).filter(([key,paid])=>key.endsWith(':demo')&&paid).map(([key])=><p key={key}>{key.split(':')[0]} · 납부 완료</p>)}</section></div>
  {role==='ADMIN'&&<div className="dashboard-grid"><form className="panel form" onSubmit={e=>{
    e.preventDefault();const form=e.currentTarget;const data=new FormData(form);const amount=Number(data.get('amount'))*(data.get('flow')==='지출'?-1:1);const label=value(data,'label');if(!label||!Number.isSafeInteger(amount)||amount===0)return
    const item={id:newId(),date:value(data,'date'),label,amount};update(s=>audit({...s,transactions:[...s.transactions,item]},'재정 항목 등록'),'재정 항목을 등록했습니다.');form.reset()
  }}><h2>수입 및 지출 등록</h2><label>항목<input name="label" required maxLength={100}/></label><label>날짜<input type="date" name="date" defaultValue={today()} required/></label><label>구분<select name="flow"><option>수입</option><option>지출</option></select></label><label>금액<input name="amount" type="number" min="1" max="100000000" required/></label><button className="button">재정 저장</button></form><section className="panel"><h2>회원별 회비 상태</h2>{store.members.filter(m=>m.approved).map(m=><div key={m.id} className="member-row"><span>{m.name}</span><button className="plain" aria-pressed={!!store.dues[period+':'+m.id]} onClick={()=>update(s=>audit({...s,dues:{...s.dues,[period+':'+m.id]:!s.dues[period+':'+m.id]}},'회비 상태 변경'),'회비 상태를 저장했습니다.')}>{store.dues[period+':'+m.id]?'납부 완료':'미납'}</button></div>)}</section></div>}
  </div></>
}

const adminTabs=['운영 현황','공지 관리','일정 관리','회원 관리','게시판 관리','갤러리 관리','운영 규정','홈페이지 설정','변경 이력']
export function Admin({store,role,update}:ScreenProps) {
  const [tab,setTab]=useState('운영 현황')
  const [noticeId,setNoticeId]=useState('')
  const [tripId,setTripId]=useState('')
  const admin=role==='ADMIN'
  const notice=store.notices.find(n=>n.id===noticeId)
  const trip=store.trips.find(t=>t.id===tripId)
  const record=(fn:(s:Store)=>Store,label:string)=>update(s=>audit(fn(s),label),label)
  function saveNotice(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();const data=new FormData(e.currentTarget)
    const item:Notice={id:noticeId||newId(),title:value(data,'title'),body:value(data,'body'),category:value(data,'category'),date:value(data,'date'),pinned:data.has('pinned'),published:data.has('published')}
    if(!item.title||!item.body)return
    record(s=>({...s,notices:noticeId?s.notices.map(n=>n.id===noticeId?item:n):[item,...s.notices]}),'공지를 저장했습니다.');setNoticeId(item.id)
  }
  function saveTrip(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();const data=new FormData(e.currentTarget)
    const category=value(data,'category')
    const item:Trip={id:tripId||newId(),title:value(data,'title'),body:value(data,'body'),category,date:value(data,'date'),time:value(data,'time'),place:value(data,'place'),deadline:value(data,'deadline'),capacity:Number(data.get('capacity')),fee:Number(data.get('fee')),status:value(data,'status') as Trip['status'],image:trip?.image??categories.find(c=>c.name===category)?.image??'coast.webp'}
    if(!item.title||!item.place||!item.body)return
    if(item.date<item.deadline){alert('마감일은 활동일 이전이어야 합니다.');return}
    record(s=>({...s,trips:tripId?s.trips.map(t=>t.id===tripId?item:t):[item,...s.trips]}),'일정을 저장했습니다.');setTripId(item.id)
  }
  return <><PageTitle en="FRONTIER ADMIN" title="운영 관리">가상 데이터로 공지, 일정과 회원 정보를 관리하세요.</PageTitle><div className="wrap content admin-layout">
  <nav className="admin-nav" aria-label="관리 영역">{(admin?adminTabs:adminTabs.slice(0,3)).map(t=><button className="plain" key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</button>)}{admin&&<a className="plain" href={href('finance')}>재정 관리 <ArrowRight size={15}/></a>}</nav>
  <div className="admin-body"><h2>{tab}</h2>
  {tab==='운영 현황'&&<><div className="stats">{[['승인 회원',store.members.filter(m=>m.approved).length],['승인 대기',store.members.filter(m=>!m.approved).length],['다가오는 활동',store.trips.filter(t=>t.status==='모집 중').length],['참석 신청',Object.keys(store.applications).length]].map(([label,n])=><div key={label}><span>{label}</span><strong>{n}</strong></div>)}</div><section className="panel"><h3>최근 공지</h3>{store.notices.slice(0,4).map(n=><p key={n.id}>{n.title}</p>)}{admin&&<><h3>재정 잔액</h3><p>{money(sum(store.transactions))}</p><h3>최근 변경</h3><p>{store.audit[0]??'변경 이력이 없습니다.'}</p></>}</section></>}
  {tab==='공지 관리'&&<><select aria-label="편집할 공지" value={noticeId} onChange={e=>setNoticeId(e.target.value)}><option value="">새 공지</option>{store.notices.map(n=><option key={n.id} value={n.id}>{n.title}</option>)}</select><form className="panel form" key={notice?.id??'new-notice'} onSubmit={saveNotice}><label>공지 제목<input name="title" defaultValue={notice?.title} required maxLength={120}/></label><label>분류<select name="category" defaultValue={notice?.category}>{['운영 소식','정기 모임 안내','운영 규정 변경','활동 모집'].map(c=><option key={c}>{c}</option>)}</select></label><label>날짜<input type="date" name="date" defaultValue={notice?.date??today()} required/></label><label>공지 내용<textarea name="body" required maxLength={6000} defaultValue={notice?.body}/></label><label className="check"><input type="checkbox" name="pinned" defaultChecked={notice?.pinned}/> 상단 고정</label><label className="check"><input type="checkbox" name="published" defaultChecked={notice?.published??true}/> 공개 게시</label><div className="actions"><button className="button">공지 저장</button>{notice&&admin&&<button type="button" className="plain" onClick={()=>{if(confirm('이 공지를 삭제할까요?')){record(s=>({...s,notices:s.notices.filter(n=>n.id!==notice.id)}),'공지를 삭제했습니다.');setNoticeId('')}}}>공지 삭제</button>}</div></form></>}
  {tab==='일정 관리'&&<><select aria-label="편집할 일정" value={tripId} onChange={e=>setTripId(e.target.value)}><option value="">새 활동</option>{store.trips.map(t=><option value={t.id} key={t.id}>{t.title}</option>)}</select><form className="panel form" key={trip?.id??'new-trip'} onSubmit={saveTrip}><div className="fields"><label>활동명<input name="title" defaultValue={trip?.title} required maxLength={120}/></label><label>장소<input name="place" defaultValue={trip?.place} required maxLength={120}/></label><label>활동일<input type="date" name="date" defaultValue={trip?.date??today()} required/></label><label>시각<input type="time" name="time" defaultValue={trip?.time??'10:00'} required/></label><label>신청 마감<input type="date" name="deadline" defaultValue={trip?.deadline??today()} required/></label><label>활동 유형<select name="category" defaultValue={trip?.category}>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select></label><label>정원<input name="capacity" type="number" min="0" max="10000" defaultValue={trip?.capacity??10} required/></label><label>예상 비용<input name="fee" type="number" min="0" max="10000000" defaultValue={trip?.fee??0} required/></label></div><label>상태<select name="status" defaultValue={trip?.status}>{['모집 중','모집 마감','완료'].map(c=><option key={c}>{c}</option>)}</select></label><label>활동 설명과 준비물<textarea name="body" required maxLength={6000} defaultValue={trip?.body}/></label><button className="button">일정 저장</button></form>{trip&&store.applications[trip.id]&&<section className="panel"><h3>데모 회원 신청</h3><p>{store.applications[trip.id]}</p><button className="plain" onClick={()=>record(s=>({...s,applications:{...s.applications,[trip.id]:'참석 완료'}}),'참석을 확인했습니다.')}>참석 확인</button></section>}</>}
  {tab==='회원 관리'&&admin&&<section className="panel">{store.members.map(m=><div className="member-row" key={m.id}><strong>{m.name}</strong><select aria-label={m.name+' 권한'} value={m.role} onChange={e=>{const role=e.target.value as typeof m.role;record(s=>({...s,members:s.members.map(item=>item.id===m.id?{...item,role}:item)}),'회원 권한을 변경했습니다.')}}>{roles.slice(1).map(r=><option key={r}>{r}</option>)}</select><button className="plain" aria-pressed={m.approved} onClick={()=>record(s=>({...s,members:s.members.map(item=>item.id===m.id?{...item,approved:!item.approved}:item)}),'회원 승인 상태를 변경했습니다.')}>{m.approved?'승인됨':'승인 대기'}</button></div>)}</section>}
  {tab==='게시판 관리'&&admin&&<section className="panel">{store.posts.map(p=><div className="member-row" key={p.id}><strong>{p.title}{p.reported?' · 신고됨':''}</strong><button className="plain" aria-pressed={p.hidden} onClick={()=>{if(p.hidden||confirm('이 글을 숨길까요?'))record(s=>({...s,posts:s.posts.map(item=>item.id===p.id?{...item,hidden:!item.hidden}:item)}),'게시글 공개 상태를 변경했습니다.')}}>{p.hidden?'공개 복원':'게시글 숨기기'}</button></div>)}</section>}
  {tab==='갤러리 관리'&&admin&&store.gallery.map(photo=><form key={photo.id} className="panel form" onSubmit={e=>{
    e.preventDefault()
    const form=new FormData(e.currentTarget)
    const name=value(form,'name')
    const caption=value(form,'caption')
    if(!name||!caption)return
    record(s=>({...s,gallery:s.gallery.map(p=>p.id===photo.id?{...p,name,caption,published:form.has('published')}:p)}),'갤러리 사진 설정을 저장했습니다.')
  }}><h3>{photo.id}</h3><label>사진 분류<input name="name" defaultValue={photo.name} maxLength={35} required/></label><label>사진 설명<input name="caption" defaultValue={photo.caption} maxLength={200} required/></label><label className="check"><input name="published" type="checkbox" defaultChecked={photo.published}/> 사진 공개</label><button className="button">사진 설정 저장</button></form>)}
  {tab==='운영 규정'&&admin&&store.rules.map((r,i)=><form className="panel form" key={i} onSubmit={e=>{e.preventDefault();const d=new FormData(e.currentTarget);const next={title:value(d,'title'),body:value(d,'body'),date:value(d,'date'),version:value(d,'version'),private:d.has('private')};if(next.title&&next.body)record(s=>({...s,rules:s.rules.map((item,j)=>j===i?next:item)}),'규정을 저장했습니다.')}}><label>규정 제목<input name="title" defaultValue={r.title} required/></label><label>내용<textarea name="body" defaultValue={r.body} required/></label><div className="fields"><label>버전<input name="version" defaultValue={r.version} required/></label><label>적용일<input type="date" name="date" defaultValue={r.date} required/></label></div><label className="check"><input type="checkbox" name="private" defaultChecked={r.private}/> 회원 전용</label><button className="button">규정 저장</button></form>)}
  {tab==='홈페이지 설정'&&admin&&<form className="panel form" onSubmit={e=>{e.preventDefault();const d=new FormData(e.currentTarget);const headline=value(d,'headline');if(headline)record(s=>({...s,org:s.org.map((_,i)=>value(d,'org-'+i)),settings:{due:Number(d.get('due')),headline}}),'설정을 저장했습니다.')}}><label>홈페이지 소개<input name="headline" defaultValue={store.settings.headline} required maxLength={100}/></label><label>데모 월 회비<input name="due" type="number" min="0" max="10000000" defaultValue={store.settings.due} required/></label>{store.org.map((text,i)=><label key={i}>조직 소개 {i+1}<input name={'org-'+i} defaultValue={text} required maxLength={250}/></label>)}<button className="button">설정 저장</button></form>}
  {tab==='변경 이력'&&admin&&<section className="panel">{store.audit.length?store.audit.map((entry,i)=><p key={i}>{entry}</p>):<Empty/>}</section>}
  </div></div></>
}
