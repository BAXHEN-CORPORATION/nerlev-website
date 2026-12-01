import { describe, expect, it } from 'vitest'
import {
  campaignFromLocation,
  publicCampaignHref,
} from '../../src/modules/launch/content/campaign-navigation'

const campaign = 'unanimis-setubal'
const locales = ['pt', 'en', 'es', 'fr'] as const

describe('public church campaign navigation', () => {
  it.each(['reservar', 'pre-venda', 'reserva/confirmada'])(
    'retains origin when changing language on /%s',
    (route) => {
      const source = new URL(`https://nerlev.com/en/${route}?campaign=${campaign}`)
      const origin = campaignFromLocation(source.pathname, source.searchParams.get('campaign'))
      for (const locale of locales) {
        expect(publicCampaignHref(`/${locale}/${route}`, origin)).toBe(
          `/${locale}/${route}?campaign=${campaign}`,
        )
      }
    },
  )

  it('derives origin from a direct church campaign URL and carries it through public footer destinations', () => {
    const origin = campaignFromLocation(`/pt/igrejas/${campaign}/natal`, null)
    expect(origin).toBe(campaign)
    const destinations = [
      '',
      '/livros',
      '/livros/ele-tomou-o-meu-lugar',
      '/livros/ele-tomou-o-meu-lugar/amostra',
      '/missao',
      '/parceiros',
      '/ajuda',
      '/termos',
      '/privacidade',
      '/descobrir',
    ]
    for (const locale of locales) {
      for (const destination of destinations) {
        expect(publicCampaignHref(`/${locale}${destination}`, origin)).toBe(
          `/${locale}${destination}?campaign=${campaign}`,
        )
      }
    }
  })

  it('keeps an explicit campaign and preserves other query values and fragments', () => {
    expect(campaignFromLocation(`/pt/igrejas/${campaign}/natal`, 'outra-igreja')).toBe(
      'outra-igreja',
    )
    expect(publicCampaignHref('/pt/livros?campaign=outra-igreja', campaign)).toBe(
      '/pt/livros?campaign=outra-igreja',
    )
    expect(publicCampaignHref('/pt/livros?section=christmas#reservas', campaign)).toBe(
      `/pt/livros?section=christmas&campaign=${campaign}#reservas`,
    )
  })

  it.each([
    '/pt/pedido/private-access-token',
    '/pt/pedido/recuperar',
    '/pt/pagamento/resultado?session_id=private-session',
    '/pt/resultado/private-session',
    '/pt/gestao/pedidos',
    '/pt/igreja/entregas',
    '/admin',
    '/api/cms/users/login',
    'https://amazon.com/book',
    '//external.example/pt/livros',
    'mailto:support@example.com',
    '#conteudo',
  ])(
    'does not append campaign origin to private, administrative or external destination %s',
    (href) => {
      expect(publicCampaignHref(href, campaign)).toBe(href)
    },
  )

  it('does not invent an origin on unrelated pages or propagate invalid campaign values', () => {
    expect(campaignFromLocation('/en/reservar', null)).toBeNull()
    expect(campaignFromLocation('/pt/livros', 'invalid/origin')).toBeNull()
    expect(publicCampaignHref('/pt/livros', 'invalid/origin')).toBe('/pt/livros')
  })
})
