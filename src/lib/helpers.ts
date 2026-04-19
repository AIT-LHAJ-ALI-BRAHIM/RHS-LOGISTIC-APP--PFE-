export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount) + ' MAD'
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'payée':
    case 'reçue':
      return 'bg-emerald-100 text-emerald-800'
    case 'en_attente':
      return 'bg-amber-100 text-amber-800'
    case 'partiellement_payée':
    case 'partiellement_reçue':
      return 'bg-blue-100 text-blue-800'
    case 'annulée':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    payée: 'Payée',
    en_attente: 'En attente',
    partiellement_payée: 'Partiellement payée',
    annulée: 'Annulée',
    reçue: 'Reçue',
    partiellement_reçue: 'Partiellement reçue',
    facture: 'Facture',
    devis: 'Devis',
  }
  return labels[status] || status
}

export function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    espèces: 'Espèces',
    chèque: 'Chèque',
    virement: 'Virement',
    carte: 'Carte',
  }
  return labels[method] || method
}
