import { describe, expect, it } from 'vitest'
import { allowed, changeApplication, seed, sum } from '../src/data'
describe('Frontier demo data',()=>{
  it('limits screen access by role and keeps admin finance controls distinct',()=>{
    expect(allowed('GUEST','finance')).toBe(false)
    expect(allowed('MEMBER','admin')).toBe(false)
    expect(allowed('STAFF','admin')).toBe(true)
    expect(allowed('ADMIN','admin')).toBe(true)
  })
  it('submits and cancels, including a waitlist and closed event',()=>{
    const state=seed()
    const [trip,,full,closed]=state.trips
    const applied=changeApplication(state,trip,true)
    expect(applied.applications[trip.id]).toBe('신청 완료')
    expect(changeApplication(applied,trip,false).applications[trip.id]).toBeUndefined()
    expect(changeApplication(state,full,true).applications[full.id]).toBe('대기 중')
    expect(changeApplication(state,closed,true).applications[closed.id]).toBeUndefined()
  })
  it('computes the example balance',()=>expect(sum(seed().transactions)).toBe(132000))
})
