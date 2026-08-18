import type { Metadata } from "next";
import Link from "next/link";
import "./marketing.css";

export const metadata: Metadata = {
  title: "Kuntze 茶叶价格追踪器 — 记录茶价，算清斤价",
  description:
    "Kuntze 把买入记录变成可比较的价格数据：总价、克重、份数一次录入，斤价、克价与各泡法单价自动换算，走势随记录更新。",
};

const FEATURES = [
  {
    span: "",
    title: "买入记录",
    desc: "总价、单份克重、份数一次录入，成为可追溯的价格档案。",
    proof: "entry",
  },
  {
    span: "",
    title: "价格走势",
    desc: "同一 SKU 的斤价、克价随时间成图，每笔记录即时更新。",
    proof: "chart",
  },
  {
    span: "",
    title: "斤价换算",
    desc: "克价 × 500，斤价自动得出，口径统一。",
    proof: "calc",
  },
  {
    span: "",
    title: "泡法单价",
    desc: "5g、6g、7g、8.3g 单泡价格同步计算。",
    proof: "brew",
  },
  {
    span: "",
    title: "套装折算",
    desc: "组合装按份数与克重折算，不混单品口径。",
    proof: "bundle",
  },
  {
    span: "",
    title: "分类树",
    desc: "品类 → 品种 → 香型三级归档，检索有序。",
    proof: "tree",
  },
];

const SPEC_ROWS: Array<[string, string, string]> = [
  ["总价", "录入", "实际支付金额"],
  ["单份克重", "录入", "每份茶叶克重"],
  ["份数", "录入", "购买份数"],
  ["总克重", "自动", "单份克重 × 份数"],
  ["克价", "自动", "总价 ÷ 总克重"],
  ["斤价", "自动", "克价 × 500"],
  ["泡法单价", "自动", "克价 × 5g / 6g / 7g / 8.3g"],
];

const PLANS = [
  {
    name: "个人版",
    featured: false,
    desc: "记录自己的买入价格，看清每次花费。",
    items: ["买入记录", "斤价克价换算", "价格走势图"],
  },
  {
    name: "专业版",
    featured: true,
    desc: "完整的价格口径与分类归档。",
    items: ["全部个人版功能", "泡法单价", "茶叶分类树", "品牌系列管理"],
  },
  {
    name: "团队版",
    featured: false,
    desc: "多人共用一套数据，口径一致。",
    items: ["全部专业版功能", "数据留档", "套装折算"],
  },
];

const FAQS: Array<[string, string]> = [
  [
    "数据存在哪里？",
    "登录后的记录存入项目自己的 Supabase 数据库，账号体系独立。",
  ],
  [
    "斤价和克价怎么算？",
    "克价 = 总价 ÷ 总克重；斤价 = 克价 × 500。泡法单价 = 克价 × 对应克重。",
  ],
  [
    "套装怎么记录？",
    "套装作为独立 SKU 管理，按份数与克重折算进同一套口径，不与单品混算。",
  ],
  [
    "走势图多久更新？",
    "每录入一条买入记录，对应 SKU 的曲线即时重绘，无需手动刷新。",
  ],
  [
    "支持哪些分类方式？",
    "品类 → 品种 → 香型三级树，另有品牌与系列两级归档。",
  ],
  [
    "录错了能改吗？",
    "可以。每条价格记录都支持查看、编辑与删除。",
  ],
];

function HeroChart() {
  return (
    <figure className="mk-hero__figure">
      <svg
        viewBox="0 0 480 240"
        role="img"
        aria-label="斤价与克价走势示意图"
        fill="none"
      >
        <g stroke="var(--color-rule)" strokeWidth="1">
          <line x1="0" y1="40" x2="480" y2="40" />
          <line x1="0" y1="100" x2="480" y2="100" />
          <line x1="0" y1="160" x2="480" y2="160" />
          <line x1="0" y1="220" x2="480" y2="220" />
        </g>
        <polyline
          points="20,180 110,150 200,158 290,120 380,96 460,84"
          stroke="var(--color-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="20,196 110,182 200,186 290,164 380,148 460,140"
          stroke="var(--color-ink)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="460" cy="84" r="4" fill="var(--color-accent)" />
      </svg>
      <figcaption className="mk-hero__figcap">
        <span className="mk-hero__legend">
          <span className="mk-hero__swatch mk-hero__swatch--accent" />
          斤价
        </span>
        <span className="mk-hero__legend">
          <span className="mk-hero__swatch mk-hero__swatch--ink" />
          克价
        </span>
      </figcaption>
    </figure>
  );
}

function ProofEntry() {
  return (
    <div className="mk-proof">
      <p className="mk-proof__label">录入示例</p>
      <p className="mk-proof__title">一笔买入记录</p>
      <p className="mk-proof__body">
        总价 ¥320 · 单份 50g · 2 份 → 总克重 100g · 克价 ¥3.20 · 斤价 ¥160
      </p>
    </div>
  );
}

function ProofChart() {
  return (
    <div className="mk-proof">
      <p className="mk-proof__label">走势</p>
      <p className="mk-proof__title">斤价趋势</p>
      <svg className="mk-chart" viewBox="0 0 240 120" fill="none">
        <polyline
          points="10,90 60,70 110,78 160,50 210,30 230,24"
          stroke="var(--color-accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="230" cy="24" r="3" fill="var(--color-accent)" />
      </svg>
      <p className="mk-proof__body">每笔记录即时更新曲线。</p>
    </div>
  );
}

function ProofCalc() {
  return (
    <div className="mk-proof">
      <p className="mk-proof__label">口径</p>
      <p className="mk-proof__title">克价 → 斤价</p>
      <p className="mk-proof__body">
        克价 = 总价 ÷ 总克重<br />
        斤价 = 克价 × 500
      </p>
    </div>
  );
}

function ProofBrew() {
  return (
    <div className="mk-proof">
      <p className="mk-proof__label">泡法</p>
      <p className="mk-proof__title">单泡价格</p>
      <p className="mk-proof__body">
        5g · 6g · 7g · 8.3g<br />
        同一克价，四种口径同步出。
      </p>
    </div>
  );
}

function ProofBundle() {
  return (
    <div className="mk-proof">
      <p className="mk-proof__label">套装</p>
      <p className="mk-proof__title">组合折算</p>
      <p className="mk-proof__body">
        套装作为独立 SKU，按份数与克重折算，不与单品混算。
      </p>
    </div>
  );
}

function ProofTree() {
  return (
    <div className="mk-proof">
      <p className="mk-proof__label">分类</p>
      <p className="mk-proof__title">三级树</p>
      <p className="mk-proof__body">
        品类 → 品种 → 香型<br />
        品牌 → 系列
      </p>
    </div>
  );
}

function ProofVisual({ proof }: { proof: string }) {
  switch (proof) {
    case "entry":
      return <ProofEntry />;
    case "chart":
      return <ProofChart />;
    case "calc":
      return <ProofCalc />;
    case "brew":
      return <ProofBrew />;
    case "bundle":
      return <ProofBundle />;
    case "tree":
      return <ProofTree />;
    default:
      return null;
  }
}

export default function MarketingPage() {
  return (
    <div className="mk" data-theme="studio">
      {/* Nav · N6 Newspaper masthead */}
      <nav className="mk-masthead" aria-label="主导航">
        <div className="mk-wrap">
          <Link href="/marketing" className="mk-masthead__wordmark">
            Kuntze
          </Link>
          <div className="mk-masthead__rule" />
          <ul className="mk-masthead__links">
            <li>
              <a className="mk-masthead__link" href="#features">
                功能
              </a>
            </li>
            <li>
              <a className="mk-masthead__link" href="#spec">
                口径
              </a>
            </li>
            <li>
              <a className="mk-masthead__link" href="#pricing">
                价格
              </a>
            </li>
            <li>
              <a className="mk-masthead__link" href="#faq">
                常见问题
              </a>
            </li>
          </ul>
          <div className="mk-masthead__cta">
            <Link className="mk-btn mk-btn--primary" href="/register">
              开始记录
            </Link>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero — H2 split diptych */}
        <section className="mk-hero">
          <div className="mk-wrap">
            <div className="mk-diptych">
              <div className="mk-diptych__text">
                <p className="mk-hero__eyebrow">Kuntze</p>
                <h1 className="mk-hero__title">
                  每一笔茶价，斤价自动算清
                </h1>
                <p className="mk-hero__lede">
                  Kuntze 把买入记录变成可比较的价格数据。总价、克重、份数一次录入，斤价、克价与各泡法单价自动换算，走势随记录更新。
                </p>
                <div className="mk-hero__ctas">
                  <Link className="mk-btn mk-btn--primary" href="/register">
                    创建账号
                  </Link>
                  <Link className="mk-btn mk-btn--outline" href="/price">
                    查看价格监控
                  </Link>
                </div>
                <p className="mk-hero__note">已有账号？前往登录。</p>
              </div>
              <div className="mk-diptych__proof">
                <HeroChart />
              </div>
            </div>
          </div>
        </section>

        {/* Features — Split Studio alternating diptychs */}
        <section id="features" className="mk-section mk-section--tint">
          <div className="mk-wrap">
            <div className="mk-section__head">
              <h2 className="mk-section__title">功能</h2>
              <p className="mk-section__lede">
                一次录入，六种口径自动换算。
              </p>
            </div>
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className={`mk-diptych ${i % 2 === 1 ? "mk-diptych--right" : ""}`}
                style={{ paddingBlock: i === 0 ? 0 : "var(--space-3xl)" }}
              >
                <div className="mk-diptych__text">
                  <h3 className="mk-section__title" style={{ fontSize: "var(--text-2xl)" }}>
                    {f.title}
                  </h3>
                  <p className="mk-section__lede">{f.desc}</p>
                </div>
                <div className="mk-diptych__proof">
                  <ProofVisual proof={f.proof} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Spec sheet — F3 tabular */}
        <section id="spec" className="mk-section">
          <div className="mk-wrap">
            <div className="mk-section__head">
              <h2 className="mk-section__title">数据口径</h2>
              <p className="mk-section__lede">
                从原始记录到可比价格，每一步都有固定算法。
              </p>
            </div>
            <table className="mk-spec">
              <thead>
                <tr>
                  <th scope="col">口径</th>
                  <th scope="col">来源</th>
                  <th scope="col">说明</th>
                </tr>
              </thead>
              <tbody>
                {SPEC_ROWS.map(([name, src, note]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{src}</td>
                    <td>{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mk-section mk-section--tint">
          <div className="mk-wrap">
            <div className="mk-section__head">
              <h2 className="mk-section__title">价格</h2>
              <p className="mk-section__lede">
                档位与价格待确认后补齐，先看功能再看价。
              </p>
            </div>
            <div className="mk-pricing">
              {PLANS.map((plan) => (
                <article
                  key={plan.name}
                  className={`mk-plan ${plan.featured ? "mk-plan--featured" : ""}`.trim()}
                >
                  <h3 className="mk-plan__name">{plan.name}</h3>
                  {plan.featured && (
                    <p className="mk-plan__badge">推荐</p>
                  )}
                  <p className="mk-plan__price">
                    <span className="mk-plan__price-missing">价格待定</span>
                  </p>
                  <p className="mk-plan__desc">{plan.desc}</p>
                  <ul className="mk-plan__list">
                    {plan.items.map((item) => (
                      <li key={item} className="mk-plan__item">
                        <svg
                          className="mk-plan__check"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M3 8.5 6.5 12 13 4.5"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="mk-plan__cta">
                    <Link
                      className="mk-btn mk-btn--primary"
                      href="/register"
                    >
                      开始使用
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mk-section">
          <div className="mk-wrap">
            <div className="mk-section__head">
              <h2 className="mk-section__title">常见问题</h2>
              <p className="mk-section__lede">
                关于记录、换算与数据的一些说明。
              </p>
            </div>
            <div className="mk-faq">
              {FAQS.map(([q, a]) => (
                <details key={q} className="mk-faq__item">
                  <summary>
                    <h3 className="mk-faq__q">
                      {q}
                      <span className="mk-faq__mark" aria-hidden="true">
                        +
                      </span>
                    </h3>
                  </summary>
                  <p className="mk-faq__a">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA strip */}
        <section className="mk-cta">
          <div className="mk-wrap">
            <div className="mk-cta__inner">
              <div>
                <h2 className="mk-cta__title">从第一笔买入开始。</h2>
                <p className="mk-cta__sub">
                  创建账号，录入第一条茶价。
                </p>
              </div>
              <div className="mk-cta__action">
                <Link className="mk-btn mk-btn--primary" href="/register">
                  创建账号
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer · Ft1 Mast-headed */}
      <footer className="mk-foot">
        <div className="mk-wrap mk-foot__inner">
          <div>
            <Link href="/marketing" className="mk-foot__wordmark">
              Kuntze
            </Link>
            <p className="mk-foot__tagline">
              茶叶价格追踪器 — 记录茶价，算清斤价
            </p>
          </div>
          <div className="mk-foot__links">
            <Link className="mk-foot__link" href="/login">
              登录
            </Link>
            <Link className="mk-foot__link" href="/register">
              注册
            </Link>
          </div>
          <p className="mk-foot__copy">© 2026 Kuntze</p>
        </div>
      </footer>
    </div>
  );
}
