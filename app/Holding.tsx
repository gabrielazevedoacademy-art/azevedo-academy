import { YOUTUBE_URL } from '@/lib/site';

// Página provisória: usada na página inicial e em qualquer endereço antigo
export default function Holding({ title, text }: { title: string; text: string }) {
  return (
    <main className="holding">
      <a className="brand" href="/" aria-label="Azevedo Academy, página inicial">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="" width={34} height={35} />
        <span>Azevedo Academy</span>
      </a>
      <div className="holding-body">
        <h1>{title}</h1>
        <p>{text}</p>
        <a className="holding-cta" href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer">
          Ver o canal no YouTube
        </a>
      </div>
      <footer>© {new Date().getFullYear()} Azevedo Academy</footer>
    </main>
  );
}
