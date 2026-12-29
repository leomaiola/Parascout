// ============================================================
// PARASCOUT — Regras do Rugby em Cadeira de Rodas
// Fonte: regras internacionais (World Wheelchair Rugby, versão 01/01/2026)
//  - 4 atletas em quadra por equipe
//  - classes funcionais 0.5 a 3.5; soma em quadra não pode passar de 8.0
//  - bônus por atleta feminina em quadra (+0.5 para classes 0.5–1.5; +1.0 para 2.0–3.5)
//  - cada try (gol) vale 1 ponto
// ============================================================

export const RUGBY_CLASSES = ['0.5', '1.0', '1.5', '2.0', '2.5', '3.0', '3.5'] as const
export const RUGBY_MAX_ON_COURT = 8
export const RUGBY_PLAYERS_ON_COURT = 4
export const RUGBY_POINTS_PER_TRY = 1

export interface RugbyLineupPlayer {
  id?: string
  name?: string
  functional_class: string | null
  is_female?: boolean
}

export interface RugbyLineupCheck {
  total: number        // soma das classes em quadra
  limit: number        // 8 + bônus de atletas femininas
  valid: boolean
  violations: string[]
}

export function parseRugbyClass(value: string | null | undefined): number | null {
  if (value == null) return null
  const n = Number(String(value).replace(',', '.'))
  return RUGBY_CLASSES.includes(String(n.toFixed(1)) as any) ? n : null
}

/** Bônus de quadra por atleta feminina, conforme a classe. */
export function femaleBonus(classValue: number): number {
  return classValue <= 1.5 ? 0.5 : 1.0
}

/** Valida a escalação em quadra (até 4 atletas, soma ≤ 8.0 + bônus). */
export function checkRugbyLineup(players: RugbyLineupPlayer[]): RugbyLineupCheck {
  const violations: string[] = []
  let total = 0
  let bonus = 0

  if (players.length > RUGBY_PLAYERS_ON_COURT) {
    violations.push(`Mais de ${RUGBY_PLAYERS_ON_COURT} atletas em quadra (${players.length}).`)
  }

  players.forEach((p, i) => {
    const label = p.name || `Atleta ${i + 1}`
    const cls = parseRugbyClass(p.functional_class)
    if (cls === null) {
      violations.push(`${label}: classe funcional ausente ou inválida ("${p.functional_class ?? ''}").`)
      return
    }
    total += cls
    if (p.is_female) bonus += femaleBonus(cls)
  })

  const limit = RUGBY_MAX_ON_COURT + bonus
  // Arredonda para evitar erro de ponto flutuante (ex.: 0.1 + 0.2)
  const roundedTotal = Math.round(total * 10) / 10
  if (roundedTotal > limit) {
    violations.push(`Soma em quadra ${roundedTotal.toFixed(1)} ultrapassa o limite de ${limit.toFixed(1)}.`)
  }

  return { total: roundedTotal, limit, valid: violations.length === 0, violations }
}

/** Pontos que um evento de scout gera no rugby. */
export function rugbyEventPoints(eventType: string): number {
  return eventType === 'try' ? RUGBY_POINTS_PER_TRY : 0
}
