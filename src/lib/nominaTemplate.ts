import type { BudgetGroup, BudgetLineSeed } from '../types/finance'

/** Extraído de GastosPresupNom.xlsx (hoja Dec / Presup). */
export const EXCEL_GROUP_COLORS: Record<BudgetGroup, string> = {"necesidades": "#EEDE87", "deseos": "#F3D6D8", "ahorros": "#B8DBE5", "deuda": "#FF9D94"}

export const EXCEL_DEFAULT_INCOME = [
  {
    "label": "10 de cada mes",
    "amount": 7958.6
  },
  {
    "label": "Vales",
    "amount": 3154.0
  },
  {
    "label": "25 de cada mes",
    "amount": 7985.6
  },
  {
    "label": "Otros ingresos",
    "amount": 0.0
  }
] as const

export const EXCEL_BUDGET_LINE_SEEDS: BudgetLineSeed[] = [
  {
    "category": "Supermercado",
    "detail": "Cotsco",
    "monthly": 6154.0,
    "group": "necesidades"
  },
  {
    "category": "Supermercado",
    "detail": "Chedraui",
    "monthly": 0.0,
    "group": "necesidades"
  },
  {
    "category": "Supermercado",
    "detail": "Walmart",
    "monthly": 0.0,
    "group": "necesidades"
  },
  {
    "category": "Supermercado",
    "detail": "UberEats/En línea",
    "monthly": 0.0,
    "group": "necesidades"
  },
  {
    "category": "Efectivo",
    "detail": "Efectivo",
    "monthly": 0.0,
    "group": "necesidades"
  },
  {
    "category": "Efectivo",
    "detail": "Agua purificada",
    "monthly": 800.0,
    "group": "necesidades"
  },
  {
    "category": "Transporte",
    "detail": "Gasolina",
    "monthly": 1200.0,
    "group": "necesidades"
  },
  {
    "category": "Transporte",
    "detail": "Uber",
    "monthly": 0.0,
    "group": "necesidades"
  },
  {
    "category": "Transporte",
    "detail": "Lavado de coche",
    "monthly": 0.0,
    "group": "necesidades"
  },
  {
    "category": "Gatos",
    "detail": "Croquetas",
    "monthly": 4000.0,
    "group": "necesidades"
  },
  {
    "category": "Gatos",
    "detail": "Arena",
    "monthly": 0.0,
    "group": "necesidades"
  },
  {
    "category": "Gatos",
    "detail": "Premios",
    "monthly": 0.0,
    "group": "necesidades"
  },
  {
    "category": "Gatos",
    "detail": "Veterinario",
    "monthly": 0.0,
    "group": "necesidades"
  },
  {
    "category": "Internet y comunicación",
    "detail": "Telcel",
    "monthly": 450.0,
    "group": "necesidades"
  },
  {
    "category": "Internet y comunicación",
    "detail": "Izzi",
    "monthly": 415.0,
    "group": "necesidades"
  },
  {
    "category": "Suscripciones",
    "detail": "CrunchyRoll",
    "monthly": 159.0,
    "group": "deseos"
  },
  {
    "category": "Suscripciones",
    "detail": "Google1",
    "monthly": 39.0,
    "group": "deseos"
  },
  {
    "category": "Suscripciones",
    "detail": "Spotify",
    "monthly": 239.0,
    "group": "deseos"
  },
  {
    "category": "Bimestral",
    "detail": "CFE",
    "monthly": 1500.0,
    "group": "necesidades"
  },
  {
    "category": "Bimestral",
    "detail": "Gas",
    "monthly": 340.0,
    "group": "necesidades"
  },
  {
    "category": "Aportaciones",
    "detail": "Otros",
    "monthly": 0.0,
    "group": "ahorros"
  },
  {
    "category": "Aportaciones",
    "detail": "Maria Cruz",
    "monthly": 800.0,
    "group": "ahorros"
  },
  {
    "category": "Hogar",
    "detail": "Actual",
    "monthly": 300.0,
    "group": "necesidades"
  },
  {
    "category": "Hogar",
    "detail": "Futuro",
    "monthly": 200.0,
    "group": "necesidades"
  },
  {
    "category": "Salud y consultas",
    "detail": "Muaythai/Gym",
    "monthly": 1300.0,
    "group": "necesidades"
  },
  {
    "category": "Salud y consultas",
    "detail": "Estudios",
    "monthly": 700.0,
    "group": "necesidades"
  },
  {
    "category": "Salud y consultas",
    "detail": "Consultas",
    "monthly": 4000.0,
    "group": "necesidades"
  },
  {
    "category": "Salud y consultas",
    "detail": "Medicamentos",
    "monthly": 1100.0,
    "group": "necesidades"
  },
  {
    "category": "Salud y consultas",
    "detail": "Ortodoncista",
    "monthly": 600.0,
    "group": "necesidades"
  },
  {
    "category": "Entretenimiento",
    "detail": "Restaurantes",
    "monthly": 300.0,
    "group": "deseos"
  },
  {
    "category": "Entretenimiento",
    "detail": "Plazas comerciales",
    "monthly": 0.0,
    "group": "deseos"
  },
  {
    "category": "Entretenimiento",
    "detail": "Cine",
    "monthly": 0.0,
    "group": "deseos"
  },
  {
    "category": "Tarjetas de crédito",
    "detail": "Liverpool",
    "monthly": 89.0,
    "group": "deuda"
  },
  {
    "category": "Tarjetas de crédito",
    "detail": "Mercado Pago",
    "monthly": 3758.05,
    "group": "deuda"
  },
  {
    "category": "Tarjetas de crédito",
    "detail": "YTP",
    "monthly": 2165.56,
    "group": "deuda"
  },
  {
    "category": "Tarjetas de crédito",
    "detail": "Otros",
    "monthly": 0.0,
    "group": "deuda"
  },
  {
    "category": "Tarjetas de crédito",
    "detail": "BBVA Perla",
    "monthly": 7704.0,
    "group": "deuda"
  },
  {
    "category": "Ahorro",
    "detail": "Afore/IMSS",
    "monthly": 1112.7,
    "group": "ahorros"
  },
  {
    "category": "Ahorro",
    "detail": "Fondo de ahorro",
    "monthly": 2424.3,
    "group": "ahorros"
  },
  {
    "category": "Ahorro",
    "detail": "Total",
    "monthly": 38312.61,
    "group": "ahorros"
  }
]
