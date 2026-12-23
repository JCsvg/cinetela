export type Pedido = {
  id: string
  autor: string
  cliente: string
  lugares: string[]
  prazo: number
  valor: number
  produto: string
  situacao: 'reserva' | 'pago' | 'utilizado' | 'estornado'
  notas?: number[]
}
export function vigente(p: Pedido, t: number) {
  return p.situacao !== 'estornado' && (p.situacao !== 'reserva' || p.prazo > t)
}
export function reservar(
  lista: Pedido[],
  novo: Pedido,
  ocupados: string[],
  agora: number,
) {
  const bloqueados = new Set([
    ...ocupados,
    ...lista.filter((p) => vigente(p, agora)).flatMap((p) => p.lugares),
  ])
  if (!novo.lugares.length || novo.lugares.some((l) => bloqueados.has(l)))
    throw Error('Reserva indisponível. Escolha outro lugar.')
  return [...lista, novo]
}
export function sugerir(
  filas: string[],
  n: number,
  q: number,
  bloqueados: string[],
) {
  const opcoes: { lugares: string[]; custo: number }[] = []
  filas.forEach((fila, r) => {
    for (let i = 1; i <= n - q + 1; i++) {
      const lugares = Array.from({ length: q }, (_, j) => fila + (i + j))
      if (!lugares.some((l) => bloqueados.includes(l)))
        opcoes.push({
          lugares,
          custo:
            Math.abs(r - (filas.length - 1) * 0.62) +
            Math.abs(i + (q - 1) / 2 - (n + 1) / 2),
        })
    }
  })
  return opcoes.sort((a, b) => a.custo - b.custo)[0]?.lugares ?? []
}
export function programar(
  filmes: { titulo: string; duracaoMin: number; demanda: number }[],
  salas: number,
  pausa: number,
) {
  const fila = filmes.map((f) => ({ ...f, usos: 0 })),
    fim = Array<number>(salas).fill(12 * 60)
  const grade = []
  for (;;) {
    const inicio = Math.min(...fim),
      sala = fim.indexOf(inicio)
    const f = fila
      .filter((f) => inicio + f.duracaoMin <= 24 * 60)
      .sort((a, b) => b.demanda / (1 + b.usos) - a.demanda / (1 + a.usos))[0]
    if (!f) break
    grade.push({
      sala: sala + 1,
      inicio,
      fim: inicio + f.duracaoMin,
      titulo: f.titulo,
    })
    fim[sala] = inicio + f.duracaoMin + pausa
    f.usos++
  }
  return grade
}
