import { Nav } from '@/components/Nav';
import './blog.css';

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav blog />
      <main className="container-page blog">{children}</main>
      <footer className="container-page flex justify-between border-t border-line py-8 text-sm font-bold">
        <a href="/">← Splivia home</a>
        <a href="/#support">Support</a>
      </footer>
    </>
  );
}
