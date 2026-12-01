import type { Locale } from '@/lib/i18n/routing'
const text = {
  pt: {
    exhaustedEvents: 'Eventos Stripe com tentativas esgotadas',
    exhaustedNotifications: 'Notificações com tentativas esgotadas',
    retry: 'Reabrir tarefas falhadas',
    hint: 'Reabre apenas eventos e avisos que esgotaram as tentativas. Não inicia o processamento automaticamente.',
    check: 'Confirmo que quero reabrir as tarefas que esgotaram as tentativas.',
    done: 'Tarefas reabertas. Execute «Processar pagamentos e notificações pendentes» a seguir.',
    events: 'Eventos Stripe reabertos',
    notifications: 'Notificações reabertas',
  },
  en: {
    exhaustedEvents: 'Stripe events with retries exhausted',
    exhaustedNotifications: 'Notifications with retries exhausted',
    retry: 'Reopen failed tasks',
    hint: 'Reopens only events and notifications that exhausted their retries. Processing does not start automatically.',
    check: 'I confirm that I want to reopen tasks that exhausted their retries.',
    done: 'Tasks reopened. Run “Process pending payments and notifications” next.',
    events: 'Stripe events reopened',
    notifications: 'Notifications reopened',
  },
  es: {
    exhaustedEvents: 'Eventos Stripe con intentos agotados',
    exhaustedNotifications: 'Avisos con intentos agotados',
    retry: 'Reabrir tareas fallidas',
    hint: 'Reabre solo eventos y avisos que agotaron los intentos. No inicia el proceso automáticamente.',
    check: 'Confirmo que quiero reabrir las tareas que agotaron los intentos.',
    done: 'Tareas reabiertas. Ejecute «Procesar pagos y avisos pendientes» a continuación.',
    events: 'Eventos Stripe reabiertos',
    notifications: 'Avisos reabiertos',
  },
  fr: {
    exhaustedEvents: 'Événements Stripe sans tentative restante',
    exhaustedNotifications: 'Avis sans tentative restante',
    retry: 'Rouvrir les tâches échouées',
    hint: 'Rouvre uniquement les événements et avis qui ont épuisé leurs tentatives. Le traitement ne démarre pas automatiquement.',
    check: 'Je confirme vouloir rouvrir les tâches qui ont épuisé leurs tentatives.',
    done: 'Tâches rouvertes. Lancez ensuite « Traiter les paiements et avis en attente ».',
    events: 'Événements Stripe rouverts',
    notifications: 'Avis rouverts',
  },
}
export function jobCopy(locale: Locale) {
  return text[locale]
}
