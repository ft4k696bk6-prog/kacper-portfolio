import test from 'node:test'
import assert from 'node:assert/strict'
import {
  freshStudio,
  profiles,
  generate,
  editPost,
  reviewPosts,
  approvePosts,
  dispatchPosts,
  selectPost,
  rejectPosts,
  approved,
  ready,
  issues,
  required,
  adMetrics,
  adFault,
  selectAd,
  editAd,
  reviewAds,
  approveAds,
  rejectAds,
  recommend,
  sumBudget,
  approvedAds,
  adReady,
  studioStats,
} from '../src/orch/studio.ts'

function corrected() {
  const checked = reviewPosts(freshStudio())
  assert.equal(checked.selected, 1)
  return reviewPosts(editPost(checked, { ratio: required(checked.posts[1]) }))
}

test('Four briefs, segmentation, language, tone and channel produce separate, editable drafts', () => {
  let s = freshStudio()
  assert.equal(new Set(s.posts.map((p) => p.text)).size, 4)
  assert.equal(new Set(s.posts.map((p) => p.owner)).size, 4)
  assert.deepEqual(issues(s), [null, 'ratio', null, null])
  for (let i = 0; i < 4; i++) {
    s = selectPost(s, i)
    const original = s.posts[i]
    assert.equal(original.text, generate(original))
    s = editPost(s, { topic: 1, language: 'en', tone: 'guide', channel: 'Instagram' })
    assert(s.posts[i].text.startsWith(profiles[original.owner].ideas[1][1]))
    assert(s.posts[i].text.includes('#'))
    assert.notEqual(s.posts[i].text, original.text)
  }
})

test('Unapproved, misbranded, incorrectly targeted, empty and stale social batches cannot publish', () => {
  const valid = corrected()
  assert(ready(valid))
  assert.equal(dispatchPosts(valid).published.length, 0)
  assert.equal(approvePosts(valid, 'agent').allowed, '')
  assert.equal(studioStats(valid, 5).gate, true)
  const permitted = approvePosts(valid, 'human')
  assert.equal(studioStats(permitted, 5).gate, false)
  assert(approved(permitted))
  assert.equal(dispatchPosts(rejectPosts(permitted)).published.length, 0)
  for (const [patch, key] of [
    [{ logo: 'dev' }, 'logo'],
    [{ account: 'dev' }, 'owner'],
    [{ format: 'wide' }, 'format'],
    [{ ratio: '16:9' }, 'ratio'],
    [{ text: ' ' }, 'text'],
    [{ when: '2030-04-04T11:00' }, 'time'],
    [{ when: '2030-02-31T12:00' }, 'time'],
  ]) {
    const edited = editPost(permitted, patch)
    assert.equal(issues(edited)[1], key)
    assert.equal(edited.allowed, '')
    assert.equal(dispatchPosts(approvePosts(reviewPosts(edited), 'human')).published.length, 0)
  }
  const tampered = structuredClone(permitted)
  tampered.posts[1].text += '!'
  assert.equal(dispatchPosts(tampered).published.length, 0)
})

test('Synthetic clock respects order and POST retries are idempotent after reload', () => {
  const valid = corrected()
  const state = reviewPosts(editPost(valid, { when: '2030-05-01T22:35' }))
  const ok = dispatchPosts(approvePosts(state, 'human'))
  assert.equal(ok.published[0].owner, 'starcars')
  assert.equal(ok.published.at(-1).when, ok.clock)
  const replay = dispatchPosts(JSON.parse(JSON.stringify(ok)))
  assert.deepEqual(replay.published, ok.published)
  assert.equal(studioStats(replay, 5).duplicates, 4)
  assert.equal(studioStats(replay, 5).processed, 4)
  assert.equal(studioStats(replay, 5).approved, 4)
})

test('Five independent ad symptoms are computed from inputs; recommendations never commit a spend', () => {
  const s = freshStudio()
  assert.deepEqual(s.ads.map(adFault), ['audience', 'reach', 'twice', 'lost', 'crm'])
  const [a, b, c, d, e] = s.ads.map(adMetrics)
  assert.equal(a.leads, 0)
  assert(b.impressions > b.leads * 2500)
  assert(c.signals > 0 && c.signals === c.received * 2)
  assert(d.signals === 0 && d.leads > 0)
  assert(e.received === 0 && e.signals > 0)
  const r = recommend(s)
  assert.deepEqual(r.ads, s.ads)
  assert.notDeepEqual(r.ads, r.proposal)
  assert(adReady(r))
  assert.equal(sumBudget(r.proposal), s.cap)
  assert(!approvedAds(reviewAds(r)))
  const changed = recommend(editAd(selectAd(s, 0), { cost: 50 }))
  assert(changed.proposal[0].budget < r.proposal[0].budget)
  assert.deepEqual(approveAds(r, 'human').ads, s.ads)
})

test('Media-plan approval binds budgets and creative to the verified version; actor, cap and CRM are enforced', () => {
  const s = freshStudio()
  const checked = reviewAds(recommend(s))
  assert.deepEqual(approveAds(checked, 'agent').ads, s.ads)
  assert.deepEqual(rejectAds(checked).proposal, s.ads)
  const revised = editAd(checked, { budget: 400 })
  assert.equal(revised.adReview, '')
  assert(!adReady(revised))
  assert.deepEqual(approveAds(reviewAds(revised), 'human').ads, s.ads)
  const tampered = structuredClone(checked)
  tampered.proposal[1].budget -= 10
  assert.deepEqual(approveAds(tampered, 'human').ads, s.ads)
  for (const patch of [
    { crm: false },
    { tracking: 'lost' },
    { creative: 'views' },
    { budget: NaN },
    { cost: -1 },
    { goal: 'reach', audience: 'broad' },
  ]) {
    const altered = editAd(checked, patch)
    assert.equal(approveAds(altered, 'human').adApproved, '')
  }
  const done = approveAds(checked, 'human')
  assert(approvedAds(done))
  assert.deepEqual(done.ads, checked.proposal)
  assert.equal(studioStats(done, 6).duplicates, adMetrics(s.ads[2]).leads)
  assert.equal(studioStats(done, 6).approved, 1)
  assert.equal(studioStats(done, 6).processed, 5)
  assert.equal(studioStats(approveAds(done, 'human'), 6).approved, 1)
})

test('End-to-end studio walkthrough preserves both queue and campaign metadata', () => {
  const s = dispatchPosts(approvePosts(corrected(), 'human'))
  const done = approveAds(reviewAds(recommend(s)), 'human')
  assert.equal(done.published.length, 4)
  const stats = studioStats(done, 6)
  assert.equal(stats.approved, 5)
  assert.equal(stats.processed, 9)
  assert(stats.cost > 0 && stats.errors === 1)
  assert.deepEqual(studioStats(JSON.parse(JSON.stringify(done)), 6), stats)
})
