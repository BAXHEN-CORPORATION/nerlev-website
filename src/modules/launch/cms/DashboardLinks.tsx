export function DashboardLinks() {
  return (
    <section style={{ padding: '1.5rem 0' }} aria-labelledby="nerlev-operations">
      <h2 id="nerlev-operations">Lançamento e levantamento</h2>
      <p>
        Cadastre e publique igrejas e campanhas neste painel. Pedidos, lotes e entregas usam a
        operação própria da NerLev.
      </p>
      <ul>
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
