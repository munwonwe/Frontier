export const base = import.meta.env.BASE_URL
export const asset = (name: string) => base + 'images/' + name
export const href = (page = '') => base + (page ? page + '/' : '')
export const routes = ['about', 'notice', 'schedule', 'archive', 'gallery', 'rules', 'members', 'board', 'finance', 'admin'] as const
export type Page = typeof routes[number] | 'home'
export const titles: Record<Page, string> = {home:'홈', about:'소개', notice:'공지사항', schedule:'활동 일정', archive:'활동 기록', gallery:'갤러리', rules:'운영 규정', members:'회원 공간', board:'회원 게시판', finance:'회비 및 재정', admin:'관리자'}
export const roles = ['GUEST', 'MEMBER', 'STAFF', 'ADMIN'] as const
export type Role = typeof roles[number]
export const categories = [
  { name: '여행', en:'TRAVEL', text:'익숙한 풍경을 벗어나 낯선 길 위로.', image:'coast.webp' },
  { name: '문화', en:'CULTURE', text:'도시의 골목과 일상 속 이야기를 만나요.', image:'culture.webp' },
  { name: '체험', en:'EXPERIENCE', text:'해보고 싶던 일에 함께 첫발을 내디뎌요.', image:'park.webp' },
  { name: '모험', en:'ADVENTURE', text:'자연 속에서 작은 도전을 즐겨요.', image:'hike.webp' },
  { name: '교류', en:'SOCIAL', text:'한 식탁에서 시작하는 새로운 인연.', image:'table.webp' },
]
export type Notice = { id:string; title:string; category:string; date:string; body:string; pinned:boolean; published:boolean }
export type Trip = { id:string; title:string; category:string; date:string; time:string; place:string; capacity:number; fee:number; deadline:string; image:string; body:string; status:'모집 중'|'모집 마감'|'완료' }
export type Post = { id:string; author:string; title:string; category:string; body:string; comments:string[]; bookmarked:boolean; reported:boolean; hidden:boolean }
export type Transaction = { id:string; date:string; label:string; amount:number }
export type DemoMember = { id:string; name:string; role:Exclude<Role,'GUEST'>; approved:boolean }
export type GalleryItem = { id:string; name:string; caption:string; image:string; published:boolean }
export type Store = { gallery:GalleryItem[]; notices:Notice[]; trips:Trip[]; applications:Record<string,'신청 완료'|'대기 중'|'참석 완료'>; posts:Post[]; transactions:Transaction[]; dues:Record<string,boolean>; members:DemoMember[]; audit:string[]; interests:string[]; profile:string; settings:{due:number; headline:string}; org:string[]; rules:{title:string; body:string; private:boolean; version:string; date:string}[] }
export function monthDate(day:number, shift=0) {
  const d = new Date()
  const local = new Date(d.getFullYear(), d.getMonth() + shift, day)
  return [local.getFullYear(), String(local.getMonth()+1).padStart(2,'0'), String(local.getDate()).padStart(2,'0')].join('-')
}
export const dateLabel = (date:string) => new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'short'}).format(new Date(date+'T00:00:00'))
export const money = (amount:number) => new Intl.NumberFormat('ko-KR').format(amount) + '원'
export const sum = (rows:Transaction[]) => rows.reduce((total,row)=>total+row.amount,0)
export const allowed = (role:Role, page:Page) => page === 'admin' ? role === 'STAFF' || role === 'ADMIN' : !['board','finance'].includes(page) || role !== 'GUEST'
export const orgNames = ['운영진','활동 기획','여행 및 체험','문화 및 교류','커뮤니티 회원']
export function seed():Store {
  return {
    gallery:[
      ...categories.map(c=>({id:c.en,name:c.name,caption:c.text,image:c.image,published:true})),
      {id:'LANDSCAPE',name:'풍경',caption:'햇살이 내려앉은 수평선.',image:'camp.webp',published:true},
    ],
    notices:[
      {id:'welcome',title:'FRONTIER 데모에 오신 것을 환영합니다',category:'운영 소식',date:monthDate(1),body:'FRONTIER의 활동 일정, 커뮤니티 게시판과 회원 공간을 가상 데이터로 체험할 수 있습니다.',pinned:true,published:true},
      {id:'signup',title:'활동 신청과 대기 신청 안내',category:'활동 모집',date:monthDate(5),body:'일정에서 참여할 활동을 선택하고 신청할 수 있습니다. 정원이 차면 대기 신청으로 전환됩니다.',pinned:false,published:true},
    ],
    trips:[
      {id:'coast',title:'바다를 따라 걷는 하루',category:'여행',date:monthDate(12,1),time:'10:00',place:'강원 강릉',capacity:12,fee:18000,deadline:monthDate(10,1),image:'coast.webp',body:'해안 산책로를 함께 걷고 작은 카페에 쉬어 갑니다. 편한 운동화와 물을 준비해 주세요.',status:'모집 중'},
      {id:'culture',title:'골목에서 만나는 도시의 시간',category:'문화',date:monthDate(19,1),time:'14:00',place:'서울 종로',capacity:8,fee:12000,deadline:monthDate(17,1),image:'culture.webp',body:'한옥 골목과 작은 전시 공간을 천천히 둘러보며 도시의 이야기를 나눕니다.',status:'모집 중'},
      {id:'hike',title:'초록 사이, 가벼운 트레킹',category:'모험',date:monthDate(26,1),time:'09:00',place:'경기 가평',capacity:0,fee:15000,deadline:monthDate(24,1),image:'hike.webp',body:'호숫가를 따라 산책하고 전망대에서 쉬어 갑니다. 등산화와 간식을 준비해 주세요.',status:'모집 중'},
      {id:'camp',title:'수평선에 머무는 주말',category:'체험',date:monthDate(14,-1),time:'16:00',place:'충남 태안',capacity:8,fee:20000,deadline:monthDate(12,-1),image:'camp.webp',body:'바닷가에서 캠핑을 즐기는 활동 기록 예시입니다. 해 질 무렵부터 아침까지 느린 풍경을 담았습니다.',status:'완료'},
    ],
    applications:{}, posts:[{id:'hello',author:'커뮤니티 운영팀',title:'다음 주말, 어디로 떠나고 싶나요?',category:'활동 제안',body:'함께 가보고 싶은 곳과 새로운 활동 아이디어를 나눠 주세요.',comments:[],bookmarked:false,reported:false,hidden:false}],
    transactions:[{id:'income',date:monthDate(1),label:'정기 회비 수입',amount:180000},{id:'expense',date:monthDate(4),label:'활동 준비비',amount:-48000}],
    dues:{}, members:[{id:'demo',name:'데모 회원',role:'MEMBER',approved:true},{id:'pending',name:'가입 신청 예시',role:'MEMBER',approved:false}], audit:[], interests:[], profile:'데모 회원',settings:{due:10000,headline:'일상을 넘어, 함께 새로운 경험을.'},
    org:['운영 방향과 커뮤니티 문화를 함께 돌봅니다.','새로운 활동을 제안하고 일정과 준비를 조율합니다.','여행과 야외 체험을 통해 낯선 풍경을 탐험합니다.','전시, 도시 탐방, 식사와 대화로 서로를 알아갑니다.','활동에 참여하고 다음 경험을 함께 만들어 갑니다.'],
    rules:[
      {title:'커뮤니티 기본 원칙',body:'서로를 존중하며 구성원의 안전과 참여 의사를 우선합니다.',private:false,version:'0.1',date:monthDate(1)},
      {title:'활동 및 참석',body:'참석이 어렵다면 다른 회원에게 자리가 돌아갈 수 있도록 신청을 취소합니다.',private:false,version:'0.1',date:monthDate(1)},
      {title:'개인정보 보호',body:'개인의 연락처와 사진은 동의를 받은 범위에서만 공유합니다.',private:false,version:'0.1',date:monthDate(1)},
      {title:'회원 공간 이용',body:'회원 전용 활동 정보와 대화는 당사자 동의 없이 외부에 공유하지 않습니다.',private:true,version:'0.1',date:monthDate(1)},
    ],
  }
}
export function changeApplication(store:Store, trip:Trip, adding:boolean):Store {
  const applications = {...store.applications}
  if (!adding) delete applications[trip.id]
  else if (!applications[trip.id] && trip.status === '모집 중' && trip.deadline >= monthDate(new Date().getDate())) {
    applications[trip.id] = trip.capacity > 0 ? '신청 완료' : '대기 중'
  }
  return {...store, applications}
}
export const storageKey = 'frontier-demo-v1'
export function loadStore():Store {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) return {...seed(), ...JSON.parse(raw)}
  } catch { /* start from examples when storage is unavailable */ }
  return seed()
}
