import type { Metadata } from 'next';
import Holding from './Holding';

export const metadata: Metadata = { title: 'Página não encontrada | Azevedo Academy', robots: { index: false } };

export default function NotFound() {
  return (
    <Holding
      title="Esta página saiu do ar."
      text="O site da Azevedo Academy está de cara nova e este endereço não existe mais. As aulas continuam no YouTube."
    />
  );
}
