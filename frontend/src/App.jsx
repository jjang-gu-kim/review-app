import { useEffect, useState } from 'react'

// 11_04: 화면은 S3·CloudFront, API는 서버(https://내이름.duckdns.org) — 주소가 다르다.
//   API 주소는 빌드할 때 frontend/.env.production의 VITE_API_URL이 들어간다 (비밀값 아님, 브라우저에서 보임)
//   값이 없으면 '' → 같은 주소로 부른다 (개발 서버, 11_02 Traefik 방식)
const API = import.meta.env.VITE_API_URL ?? ''

// 쇼핑몰 화면: 목록(#/) ↔ 상세(#/product/번호). 라이브러리 없이 주소의 # 뒤만 보고 바꾼다

const ICONS = { 형광펜: '🖍️', 볼펜: '🖊️', 펜: '✒️', 공책: '📓', 연필: '✏️', 필통: '👝' }
const COLORS = ['#ffe8d6', '#e3f2fd', '#e8f5e9', '#fff3e0', '#f3e5f5', '#e0f7fa', '#fce4ec', '#f1f8e9']

const icon = (name) => ICONS[name] ?? '🛍️'
const won = (n) => `${n.toLocaleString('ko-KR')}원`
const getJson = async (path) => (await fetch(`${API}${path}`)).json()

function Stars({ value, size = 16 }) {
  const full = Math.round(value)
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`별점 ${value}`}>
      {'★'.repeat(full)}<span className="off">{'★'.repeat(5 - full)}</span>
    </span>
  )
}

function StockBadge({ stock }) {
  if (stock === 0) return <span className="badge soldout">품절</span>
  if (stock <= 5) return <span className="badge low">{stock}개 남음</span>
  return <span className="badge ok">재고 있음</span>
}

function useRoute() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => { setHash(location.hash); window.scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  const m = hash.match(/^#\/product\/(\d+)/)
  return m ? Number(m[1]) : null
}

function ProductList({ keyword }) {
  const [items, setItems] = useState(null)
  const [ratings, setRatings] = useState({})

  useEffect(() => {
    const q = keyword ? `&name=${encodeURIComponent(keyword)}` : ''
    getJson(`/product/filter?size=20${q}`).then(async (page) => {
      setItems(page.content)
      const pairs = await Promise.all(page.content.map(async (p) => [p.number, await getJson(`/product/${p.number}/rating`)]))
      setRatings(Object.fromEntries(pairs))
    })
  }, [keyword])

  if (!items) return <p className="empty">상품을 불러오는 중…</p>
  if (items.length === 0) return <p className="empty">'{keyword}' 검색 결과가 없어요</p>

  return (
    <>
      <section className="hero">
        <div>
          <p className="hero-sub">오늘의 문구 특가</p>
          <h2>필기의 즐거움,<br />펜앤노트에서 시작하세요</h2>
        </div>
        <span className="hero-icon">✏️📓🖍️</span>
      </section>
      <h3 className="section-title">{keyword ? `'${keyword}' 검색 결과 ${items.length}개` : `전체 상품 ${items.length}개`}</h3>
      <div className="grid">
        {items.map((p) => {
          const r = ratings[p.number]
          return (
            <a key={p.number} href={`#/product/${p.number}`} className={`card ${p.stock === 0 ? 'is-soldout' : ''}`}>
              <div className="thumb" style={{ background: COLORS[p.number % COLORS.length] }}>{icon(p.name)}</div>
              <div className="card-body">
                <p className="card-name">{p.name} <small>No.{p.number}</small></p>
                <p className="price">{won(p.price)}</p>
                <p className="meta">
                  {r && r.count > 0 ? <><Stars value={r.average} size={13} /> {r.average} ({r.count})</> : <span className="muted">첫 리뷰를 남겨 주세요</span>}
                </p>
                <StockBadge stock={p.stock} />
              </div>
            </a>
          )
        })}
      </div>
    </>
  )
}

function ProductDetail({ number }) {
  const [product, setProduct] = useState(null)
  const [rating, setRating] = useState(null)
  const [reviews, setReviews] = useState([])
  const [star, setStar] = useState(5)
  const [msg, setMsg] = useState(null)

  async function load() {
    const res = await fetch(`${API}/product?number=${number}`)
    setProduct(res.ok ? await res.json() : false)
    setRating(await getJson(`/product/${number}/rating`))
    setReviews((await getJson(`/product/${number}/reviews?size=50&sort=id,desc`)).content)
  }

  useEffect(() => { load() }, [number])

  async function submit(e) {
    e.preventDefault()
    const form = e.target
    const f = new FormData(form)
    const res = await fetch(`${API}/product/${number}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author: f.get('author'), rating: star, content: f.get('content') }),
    })
    const body = await res.json()
    setMsg(res.ok ? { ok: true, text: '리뷰를 등록했어요. 감사합니다!' } : { ok: false, text: `${res.status} ${body.detail}` })
    if (res.ok) { form.reset(); setStar(5) }
    load()
  }

  if (product === null) return <p className="empty">불러오는 중…</p>
  if (product === false) return <p className="empty">없는 상품이에요. <a href="#/">목록으로</a></p>

  return (
    <article className="detail">
      <a href="#/" className="back">← 상품 목록</a>
      <div className="detail-top">
        <div className="detail-thumb" style={{ background: COLORS[product.number % COLORS.length] }}>{icon(product.name)}</div>
        <div className="detail-info">
          <p className="muted">펜앤노트 · 상품번호 {product.number}</p>
          <h2>{product.name}</h2>
          <p className="meta">
            {rating && rating.count > 0 ? <><Stars value={rating.average} /> <b>{rating.average}</b> · 리뷰 {rating.count}개</> : '아직 리뷰가 없어요'}
          </p>
          <p className="detail-price">{won(product.price)}</p>
          <StockBadge stock={product.stock} />
          <ul className="perks">
            <li>🚚 3만원 이상 무료배송</li>
            <li>📦 오늘 출발 (오후 2시 전 주문)</li>
          </ul>
          <div className="buy">
            <button className="btn ghost" disabled={product.stock === 0}>장바구니</button>
            <button className="btn primary" disabled={product.stock === 0}>{product.stock === 0 ? '품절' : '바로 구매'}</button>
          </div>
        </div>
      </div>

      <section className="reviews">
        <h3>상품 리뷰 <span className="count">{reviews.length}</span></h3>

        <form className="review-form" onSubmit={submit}>
          <div className="star-input" role="radiogroup" aria-label="별점">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} className={n <= star ? 'on' : ''} onClick={() => setStar(n)} aria-label={`${n}점`}>★</button>
            ))}
            <span className="muted">{star}점</span>
          </div>
          <div className="row">
            <input name="author" placeholder="작성자 (20자 이하)" maxLength={20} required />
            <input name="content" placeholder="상품은 어떠셨나요? (200자 이하)" maxLength={200} required />
            <button className="btn primary">등록</button>
          </div>
          {msg && <p className={msg.ok ? 'ok-msg' : 'err-msg'}>{msg.text}</p>}
        </form>

        {reviews.length === 0 ? (
          <p className="empty small">첫 번째 리뷰를 남겨 주세요 ✍️</p>
        ) : (
          <ul className="review-list">
            {/* React는 글자를 그대로 넣는다 → 입력에 <script>가 있어도 실행되지 않는다 (9장 XSS) */}
            {reviews.map((v) => (
              <li key={v.id}>
                <div className="avatar">{v.author.slice(0, 1)}</div>
                <div>
                  <p className="review-head"><b>{v.author}</b> <Stars value={v.rating} size={13} /> <span className="muted">{v.createdAt?.slice(0, 10)}</span></p>
                  <p>{v.content}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}

export default function App() {
  const number = useRoute()
  const [keyword, setKeyword] = useState('')
  const [server, setServer] = useState(null)

  // 어느 서버(server-a / server-2)가 답했는지 — 로드밸런서 확인용 (/actuator/info)
  useEffect(() => {
    getJson('/actuator/info').then((i) => setServer(i.app?.server ?? '?')).catch(() => setServer('?'))
  }, [number, keyword])

  function search(e) {
    e.preventDefault()
    setKeyword(new FormData(e.target).get('q').trim())
    location.hash = '#/'
  }

  return (
    <>
      <header className="top">
        <div className="top-inner">
          <a href="#/" className="logo" onClick={() => setKeyword('')}>✏️ 펜앤노트</a>
          <form className="search" onSubmit={search}>
            <input name="q" placeholder="찾는 문구를 검색해 보세요 (예: 펜)" />
            <button aria-label="검색">🔍</button>
          </form>
          <span className="cart">🛒</span>
        </div>
      </header>
      <main className="wrap">
        {number ? <ProductDetail number={number} /> : <ProductList keyword={keyword} />}
      </main>
      <footer className="foot">
        <span>© 펜앤노트 실습용 쇼핑몰</span>
        <span className="server">응답한 서버: <b>{server ?? '…'}</b></span>
      </footer>
    </>
  )
}
