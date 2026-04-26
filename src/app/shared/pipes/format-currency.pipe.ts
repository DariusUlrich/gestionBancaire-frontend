// src/app/shared/pipes/format-currency.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formate un montant avec la devise
 * Exemple : 1500000 | formatCurrency:'FCFA' → '1 500 000 FCFA'
 */
@Pipe({
  name: 'formatCurrency',
  standalone: true
})
export class FormatCurrencyPipe implements PipeTransform {

  transform(value: number | null | undefined, currency: string = 'FCFA'): string {
    if (value === null || value === undefined || isNaN(value)) {
      return `0 ${currency}`;
    }

    const formatted = new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value);

    return `${formatted} ${currency}`;
  }
}
