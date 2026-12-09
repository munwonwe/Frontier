import { expect, test } from '@playwright/test'

const routes=['','about','notice','schedule','archive','gallery','rules','members','board','finance','admin']
for(const width of [1920,1440,1280,1024,768,430,390,360]) {
  test(`direct routes at ${width}px`,async ({page})=>{
    await page.setViewportSize({width,height:960})
    await page.goto('members/')
    await page.getByRole('button',{name:'ADMIN',exact:true}).click()
    const broken:string[]=[]
    page.on('pageerror',error=>broken.push(error.message))
    for(const route of routes){
      const response=await page.goto(route?route+'/':'./')
      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toBeVisible()
      const layout=await page.evaluate(()=>{
        const root=document.documentElement
        const overflowing=root.scrollWidth>innerWidth
          ? [...document.querySelectorAll('body *')]
              .filter(e=>e.getBoundingClientRect().right>innerWidth+1)
              .slice(0,12)
              .map(e=>`${e.tagName}.${e.getAttribute('class')??''}=${Math.round(e.getBoundingClientRect().right)}`)
          : []
        return { width:root.scrollWidth, viewport:innerWidth, overflowing }
      })
      expect(layout.width,`${route||'home'}: ${JSON.stringify(layout)}`).toBeLessThanOrEqual(width)
      for(const img of await page.locator('img').all()){
        await img.scrollIntoViewIfNeeded()
        await expect.poll(()=>img.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      }
    }
    expect(broken).toEqual([])
  })
}
test('guest access, application, waiting list, and job history',async({page})=>{
  await page.goto('admin/')
  await expect(page.getByText('이 화면을 이용하려면 데모 권한을 선택해 주세요.')).toBeVisible()
  await page.goto('members/')
  await page.getByRole('button',{name:'MEMBER',exact:true}).click()
  await page.goto('schedule/?id=coast')
  await page.getByRole('button',{name:'참석 신청',exact:true}).click()
  await page.reload()
  await expect(page.getByText('신청 완료',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'신청 취소',exact:true}).click()
  await expect(page.getByRole('button',{name:'참석 신청',exact:true})).toBeVisible()
  await page.goto('schedule/?id=hike')
  await page.getByRole('button',{name:'대기 신청',exact:true}).click()
  await page.goto('members/')
  await expect(page.getByText('대기 중',{exact:true})).toBeVisible()
  await page.goto('finance/')
  await expect(page.getByText('132,000원',{exact:true})).toBeVisible()
})
test('admin persists content and changes only demo state',async({page})=>{
  await page.goto('members/')
  await page.getByRole('button',{name:'ADMIN',exact:true}).click()
  await page.goto('admin/')
  await page.getByRole('button',{name:'공지 관리'}).click()
  await page.getByLabel('공지 제목').fill('브라우저 검증 공지')
  await page.getByLabel('공지 내용').fill('예시 공지 본문')
  await page.getByRole('button',{name:'공지 저장'}).click()
  await page.goto('notice/')
  await page.getByRole('link',{name:/브라우저 검증 공지/}).click()
  await expect(page.getByText('예시 공지 본문')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading',{name:'공지사항'})).toBeVisible()
  await page.goForward()
  await expect(page.getByText('예시 공지 본문')).toBeVisible()
  await page.goto('members/')
  page.once('dialog',dialog=>dialog.accept())
  await page.getByRole('button',{name:'데모 데이터 초기화'}).click()
  await page.goto('notice/')
  await expect(page.getByText('브라우저 검증 공지')).toHaveCount(0)
})
test('keyboard gallery, notice filter, organization and board',async({page})=>{
  await page.goto('gallery/')
  await page.locator('.gallery-grid button').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByText('문화 · 2 / 6')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.goto('notice/')
  await page.getByLabel('공지 검색').fill('일치하지 않는 문구')
  await expect(page.getByText('해당하는 공지가 없습니다.')).toBeVisible()
  await page.goto('about/')
  await page.getByRole('button',{name:'문화 및 교류'}).click()
  await expect(page.getByText('전시, 도시 탐방, 식사와 대화로 서로를 알아갑니다.')).toBeVisible()
  await page.goto('members/')
  await page.getByRole('button',{name:'MEMBER',exact:true}).click()
  await page.goto('board/')
  await page.getByLabel('제목',{exact:true}).fill('활동 후기 제안')
  await page.getByLabel('내용',{exact:true}).fill('<b>문자 그대로 표시</b>')
  await page.getByRole('button',{name:'글 저장'}).click()
  await expect(page.getByText('<b>문자 그대로 표시</b>')).toBeVisible()
  await page.getByLabel('댓글',{exact:true}).fill('좋습니다')
  await page.getByRole('button',{name:'댓글 등록'}).click()
  await expect(page.getByText('좋습니다',{exact:true})).toBeVisible()
})
test('mobile navigation and brand intro',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('./',{waitUntil:'domcontentloaded'})
  await page.getByRole('button',{name:'인트로 건너뛰기'}).click()
  await page.getByRole('button',{name:'메뉴 열기'}).click()
  await page.getByRole('navigation',{name:'주 메뉴'}).getByRole('link',{name:'SCHEDULE'}).click()
  await expect(page.getByRole('heading',{name:'활동 일정'})).toBeVisible()
  await page.goto('./')
  await expect(page.getByRole('button',{name:'인트로 건너뛰기'})).toHaveCount(0)
})
test('gallery visibility can be managed from the demo admin',async({page})=>{
  await page.goto('members/')
  await page.getByRole('button',{name:'ADMIN',exact:true}).click()
  await page.goto('admin/')
  await page.getByRole('button',{name:'갤러리 관리'}).click()
  const form=page.locator('form').filter({has:page.getByRole('heading',{name:'TRAVEL',exact:true})})
  await form.getByLabel('사진 공개').uncheck()
  await form.getByRole('button',{name:'사진 설정 저장'}).click()
  await page.goto('gallery/')
  await expect(page.locator('.gallery-grid button')).toHaveCount(5)
  await expect(page.getByRole('button',{name:'여행',exact:true})).toHaveCount(0)
})

test('all standalone pages survive refresh, and demo areas disclose their data',async({page})=>{
  await page.goto('members/')
  await expect(page.getByText('가상 회원 데이터가 이 브라우저에 저장됩니다.',{exact:false})).toBeVisible()
  await page.getByRole('button',{name:'ADMIN',exact:true}).click()
  for(const route of routes){
    await page.goto(route?route+'/':'./')
    const heading=await page.locator('h1').innerText()
    const refreshed=await page.reload()
    expect(refreshed?.status()).toBe(200)
    await expect.poll(()=>page.locator('h1').innerText()).toBe(heading)
    if(route==='finance')await expect(page.getByText('예시 재정 데이터',{exact:false})).toBeVisible()
    if(route==='admin')await expect(page.getByText('가상 데이터로 공지, 일정과 회원 정보를 관리하세요.')).toBeVisible()
  }
  await page.goto('./')
  const hero=await page.locator('.hero-photo').evaluate(element=>{
    const url=getComputedStyle(element).backgroundImage.slice(5,-2)
    const image=new Image()
    image.src=url
    return image.decode().then(()=>image.naturalWidth)
  })
  expect(hero).toBeGreaterThan(0)
})
