const districts = ['Supaul', 'Saharsa', 'Madhubani', 'Darbhanga', 'Purnia', 'Katihar'];

import Link from 'next/link';

export default function Home() {
  return (
    <main>
      <header className="nav wrap">
        <a className="brand" href="#home" aria-label="Makhana Maketplace home"><span className="brand-mark">M</span><span>Mithila<span className="brand-light"> Makhana</span></span></a>
        <nav aria-label="Main navigation"><Link href="/marketplace">Marketplace</Link><a href="#districts">Districts</a><Link href="/my-listings">My listings</Link></nav>
        <a className="button button-small" href="#join">Join marketplace <span aria-hidden="true">↗</span></a>
      </header>
      <section className="hero wrap" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><span className="live-dot" /> Bihar’s Makhana trade, connected</p>
          <h1>Good harvests.<br /><em>Better connections.</em></h1>
          <p className="lede">A trusted place for growers, FPOs and bulk buyers to discover quality Makhana and build business together.</p>
          <div className="hero-actions"><Link className="button" href="/marketplace">Explore the marketplace <span aria-hidden="true">→</span></Link><a className="text-link" href="#how">See how it works <span aria-hidden="true">↗</span></a></div>
          <div className="proof"><div className="avatar-stack"><i>✳</i><i>म</i><i>फ</i></div><span>Rooted in Mithila.<br /><b>Ready to grow together.</b></span></div>
        </div>
        <div className="hero-art" role="img" aria-label="Illustration of Makhana plants, a pond and the Bihar landscape">
          <div className="sun" /><div className="hill hill-back" /><div className="hill hill-front" />
          <div className="pond"><span>✿</span><span>✿</span><span>✿</span></div>
          <div className="plant plant-one">♣</div><div className="plant plant-two">♣</div><div className="plant plant-three">♣</div>
          <div className="art-note"><span>✳</span> From Bihar, with care</div>
        </div>
      </section>
      <section className="district-strip" id="districts"><div className="wrap district-inner"><span className="district-label">Growing across Bihar</span>{districts.map((district) => <span className="district" key={district}>{district}</span>)}<a href="#market">View all districts <span aria-hidden="true">→</span></a></div></section>
      <section className="market-intro wrap" id="market"><div><p className="eyebrow">A clearer way to trade</p><h2>From the pond to<br />the people who need it.</h2></div><div><p className="market-copy">Meet suppliers, understand what’s available and start a conversation directly. Built around the people and practices of Bihar’s Makhana industry.</p><span className="data-note">Marketplace listings and asking prices will be clearly identified. No sample prices shown as live market data.</span></div></section>
      <section className="join-band" id="join"><div className="wrap join-inner"><div><p className="eyebrow">Mithila Makhana Foods</p><h2>Let’s make room<br />for better business.</h2></div><a className="button button-light" href="mailto:hello@mithilamakhana.com">Talk to our team <span aria-hidden="true">↗</span></a></div></section>
      <footer className="wrap footer"><a className="brand" href="#home"><span className="brand-mark">M</span><span>Mithila<span className="brand-light"> Makhana</span></span></a><span>Connecting Bihar’s Makhana community.</span><span>© {new Date().getFullYear()} Mithila Makhana Foods</span></footer>
    </main>
  );
}
