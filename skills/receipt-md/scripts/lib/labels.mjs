// Fixed words on a receipt, in a few languages. A document can override any
// of them with its own "labels" object, which is how to add a language.

const EN = {
  receipt: 'Receipt', no: 'No.', date: 'Date', time: 'Time', cashier: 'Served by', register: 'Till', table: 'Table', order: 'Order',
  qty: 'Qty', item: 'Item', price: 'Price', amount: 'Amount',
  subtotal: 'Subtotal', discount: 'Discount', tax: 'Tax', tip: 'Tip', total: 'Total', paid: 'Paid', change: 'Change', tendered: 'Cash given',
  incl: 'incl.', taxId: 'Tax ID', payment: 'Payment', net: 'Net', gross: 'Gross', rate: 'Rate', taxSummary: 'Tax summary',
  card: 'Card', cash: 'Cash', wallet: 'Mobile wallet', giftCard: 'Gift card', transfer: 'Bank transfer', other: 'Other', ref: 'Ref.',
  decorative: 'Decorative code, not scannable',
};

export const LABELS = {
  en: EN,
  pt: { ...EN, receipt: 'Recibo', no: 'N.º', date: 'Data', time: 'Hora', cashier: 'Atendido por', register: 'Caixa', table: 'Mesa', order: 'Pedido', qty: 'Qtd.', item: 'Artigo', price: 'Preço', amount: 'Valor', subtotal: 'Subtotal', discount: 'Desconto', tax: 'Imposto', tip: 'Gorjeta', total: 'Total', paid: 'Pago', change: 'Troco', tendered: 'Entregue', incl: 'incl.', taxId: 'NIF', payment: 'Pagamento', net: 'Base', gross: 'Bruto', rate: 'Taxa', taxSummary: 'Resumo de IVA', card: 'Cartão', cash: 'Numerário', wallet: 'Carteira móvel', giftCard: 'Cartão-oferta', transfer: 'Transferência', other: 'Outro', ref: 'Ref.', decorative: 'Código decorativo, não legível' },
  es: { ...EN, receipt: 'Recibo', no: 'N.º', date: 'Fecha', time: 'Hora', cashier: 'Atendido por', register: 'Caja', table: 'Mesa', order: 'Pedido', qty: 'Cant.', item: 'Artículo', price: 'Precio', amount: 'Importe', subtotal: 'Subtotal', discount: 'Descuento', tax: 'Impuesto', tip: 'Propina', total: 'Total', paid: 'Pagado', change: 'Cambio', tendered: 'Entregado', incl: 'incl.', taxId: 'NIF', payment: 'Pago', net: 'Base', gross: 'Bruto', rate: 'Tipo', taxSummary: 'Resumen de impuestos', card: 'Tarjeta', cash: 'Efectivo', wallet: 'Cartera móvil', giftCard: 'Tarjeta regalo', transfer: 'Transferencia', other: 'Otro', ref: 'Ref.', decorative: 'Código decorativo, no escaneable' },
  fr: { ...EN, receipt: 'Reçu', no: 'N°', date: 'Date', time: 'Heure', cashier: 'Servi par', register: 'Caisse', table: 'Table', order: 'Commande', qty: 'Qté', item: 'Article', price: 'Prix', amount: 'Montant', subtotal: 'Sous-total', discount: 'Remise', tax: 'Taxe', tip: 'Pourboire', total: 'Total', paid: 'Payé', change: 'Rendu', tendered: 'Espèces remises', incl: 'TTC', taxId: 'N° TVA', payment: 'Paiement', net: 'HT', gross: 'TTC', rate: 'Taux', taxSummary: 'Détail des taxes', card: 'Carte', cash: 'Espèces', wallet: 'Portefeuille mobile', giftCard: 'Carte cadeau', transfer: 'Virement', other: 'Autre', ref: 'Réf.', decorative: 'Code décoratif, non lisible' },
  de: { ...EN, receipt: 'Beleg', no: 'Nr.', date: 'Datum', time: 'Zeit', cashier: 'Bedient von', register: 'Kasse', table: 'Tisch', order: 'Bestellung', qty: 'Menge', item: 'Artikel', price: 'Preis', amount: 'Betrag', subtotal: 'Zwischensumme', discount: 'Rabatt', tax: 'Steuer', tip: 'Trinkgeld', total: 'Summe', paid: 'Bezahlt', change: 'Rückgeld', tendered: 'Gegeben', incl: 'inkl.', taxId: 'USt-IdNr.', payment: 'Zahlung', net: 'Netto', gross: 'Brutto', rate: 'Satz', taxSummary: 'Steuerübersicht', card: 'Karte', cash: 'Bar', wallet: 'Mobile Wallet', giftCard: 'Geschenkkarte', transfer: 'Überweisung', other: 'Sonstige', ref: 'Ref.', decorative: 'Dekorativer Code, nicht scannbar' },
  ar: { ...EN, receipt: 'إيصال', no: 'رقم', date: 'التاريخ', time: 'الوقت', cashier: 'خدمكم', register: 'الصندوق', table: 'الطاولة', order: 'الطلب', qty: 'الكمية', item: 'البند', price: 'السعر', amount: 'المبلغ', subtotal: 'المجموع الفرعي', discount: 'خصم', tax: 'ضريبة', tip: 'إكرامية', total: 'الإجمالي', paid: 'المدفوع', change: 'الباقي', tendered: 'المبلغ المستلم', incl: 'شامل', taxId: 'الرقم الضريبي', payment: 'الدفع', net: 'الصافي', gross: 'الإجمالي', rate: 'النسبة', taxSummary: 'ملخص الضريبة', card: 'بطاقة', cash: 'نقداً', wallet: 'محفظة إلكترونية', giftCard: 'بطاقة هدايا', transfer: 'تحويل مصرفي', other: 'أخرى', ref: 'مرجع', decorative: 'رمز للزينة، غير قابل للمسح' },
};

export const LABEL_KEYS = Object.keys(EN);
export const LABEL_LANGS = Object.keys(LABELS);

/** A lookup function for one language, with the document's own labels on top. */
export function labelsFor(lang, overrides = {}) {
  const base = LABELS[String(lang || 'en').toLowerCase().split('-')[0]] || EN;
  const table = { ...base };
  for (const [k, v] of Object.entries(overrides || {})) if (typeof v === 'string' && v.trim()) table[k] = v;
  return (key) => table[key] ?? EN[key] ?? key;
}
