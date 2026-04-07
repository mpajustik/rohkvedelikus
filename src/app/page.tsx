import Link from "next/link";

export default function HomePage() {
  return (
    <main className="grid">
      <section className="card hero">
        <h1>Physics Sim Server Starter</h1>
        <p className="small">
          See starterprojekt on mõeldud serveripõhise füüsika simulatsiooni jaoks.
          Õpetaja loob sessiooni, õpilane avab lingi ja saadab tulemuse Supabase'i.
        </p>
        <div className="row">
          <Link className="button" href="/login">Õpetaja sisse</Link>
          <Link className="button ghost" href="/teacher">Õpetaja vaade</Link>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <h2>Mis töötab kohe</h2>
          <ul>
            <li>magic link login</li>
            <li>sessiooni loomine</li>
            <li>õpilase tulemuse saatmine</li>
            <li>õpetaja tulemuste tabel</li>
            <li>CSV eksport</li>
          </ul>
        </div>
        <div className="card">
          <h2>Järgmine samm</h2>
          <p className="small">
            Asenda lihtne õpilase vorm oma olemasoleva simulatsiooniga ja saada sama payload
            <span className="code"> /api/results </span>
            route'i.
          </p>
        </div>
      </section>
    </main>
  );
}
