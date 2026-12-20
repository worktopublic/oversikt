import json
from pathlib import Path

import openpyxl

p = Path(r"C:\Users\PVargas6\OneDrive - SLB\Documents\GastosPresupNom.xlsx")
wb = openpyxl.load_workbook(p, data_only=True)
ws = wb["Dec"]

GROUPS = {
    "Supermercado": "necesidades",
    "Efectivo": "necesidades",
    "Transporte": "necesidades",
    "Gatos": "necesidades",
    "Internet y comunicación": "necesidades",
    "Bimestral": "necesidades",
    "Hogar": "necesidades",
    "Salud y consultas": "necesidades",
    "Suscripciones": "deseos",
    "Entretenimiento": "deseos",
    "Aportaciones": "ahorros",
    "Ahorro": "ahorros",
    "Tarjetas de crédito": "deuda",
}

lines = []
cur_cat = ""
for r in range(4, 50):
    cat = ws.cell(r, 5).value
    det = ws.cell(r, 6).value
    mon = ws.cell(r, 7).value
    if cat:
        cur_cat = str(cat).strip()
    if not det:
        continue
    det = str(det).strip()
    monthly = 0.0
    if isinstance(mon, (int, float)):
        monthly = round(float(mon), 2)
    g = GROUPS.get(cur_cat, "necesidades")
    lines.append(
        {"category": cur_cat, "detail": det, "monthly": monthly, "group": g}
    )

income_rows = []
for r in range(4, 9):
    label = ws.cell(r, 2).value
    amt = ws.cell(r, 3).value
    if label and str(label).strip() != "Total":
        income_rows.append(
            {"label": str(label).strip(), "amount": round(float(amt or 0), 2)}
        )

group_colors = {
    "necesidades": "#EEDE87",
    "deseos": "#F3D6D8",
    "ahorros": "#B8DBE5",
    "deuda": "#FF9D94",
}

out = Path(__file__).resolve().parent.parent / "src" / "lib" / "nominaTemplate.ts"
text = f"""import type {{ BudgetGroup, BudgetLineSeed }} from './budget'

/** Extraído de GastosPresupNom.xlsx (hoja Dec / Presup). */
export const EXCEL_GROUP_COLORS: Record<BudgetGroup, string> = {json.dumps(group_colors, ensure_ascii=False)}

export const EXCEL_DEFAULT_INCOME = {json.dumps(income_rows, ensure_ascii=False, indent=2)} as const

export const EXCEL_BUDGET_LINE_SEEDS: BudgetLineSeed[] = {json.dumps(lines, ensure_ascii=False, indent=2)}
"""
out.write_text(text, encoding="utf-8")
print("wrote", out, len(lines), "lines")