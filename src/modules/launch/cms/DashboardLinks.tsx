export function DashboardLinks() {
  return (
    <section style={{ padding: '1.5rem 0' }} aria-labelledby="nerlev-operations">
      <h2 id="nerlev-operations">Loja e operações</h2>
      <p>
        Use a loja postal para gerir catálogo, estoque, pedidos e expedição. As operações
        anteriores de levantamento em igreja continuam disponíveis abaixo.
      </p>
      <ul>
        <li>
          <Link href="/pt/loja/gestao">Loja postal: catálogo, estoque, pedidos e expedição</Link>
        </li>
        <li>
          <Link href="/admin/collections/churches/create">Adicionar igreja</Link>
        </li>
        <li>
          <Link href="/admin/collections/pickup-points/create">
            Adicionar ponto de levantamento
          </Link>
        </li>
        <li>
          <Link href="/admin/collections/campaigns/create">Preparar campanha e QR</Link>
        </li>
        <li>
          <Link href="/pt/gestao/pedidos">Gerir pedidos e lotes</Link>
        </li>
        <li>
          <Link href="/pt/igreja/entregas">Entregar por código</Link>
        </li>
        <li>
          <Link href="/pt">Ver site</Link>
        </li>
      </ul>
    </section>
  )
}
import Link from 'next/link'
