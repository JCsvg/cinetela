import type { Assento } from '../types/pedido'

type Props = {
  fileiras: string[]
  assentosPorFileira: number
  /** Assentos já vendidos, como "D5" */
  ocupados: string[]
  escolhidos: Assento[]
  aoAlternar: (assento: Assento) => void
}

export default function MapaAssentos({ fileiras, assentosPorFileira, ocupados, escolhidos, aoAlternar }: Props) {
  const numeros = Array.from({ length: assentosPorFileira }, (_, i) => i + 1)
  // Corredor no meio das salas largas
  const meio = assentosPorFileira > 8 ? Math.floor(assentosPorFileira / 2) : 0

  return (
    <div className="overflow-x-auto pb-2">
      <div className="mx-auto w-fit min-w-full">
        {/* A tela */}
        <div className="mx-auto mb-8 w-4/5 max-w-xl">
          <div className="h-3 bg-luz shadow-[0_10px_40px_#fbfaf2aa] [clip-path:polygon(0_100%,4%_20%,50%_0,96%_20%,100%_100%,50%_55%)]" />
          <p className="mt-2 text-center font-letreiro text-lg text-zinc-400">Tela</p>
        </div>

        <div className="flex flex-col items-center gap-1.5" role="group" aria-label="Mapa de assentos">
          {fileiras.map((fileira) => (
            <div key={fileira} className="flex items-center gap-1.5">
              <span className="w-5 text-center text-xs font-medium text-zinc-500">{fileira}</span>
              {numeros.map((numero) => {
                const codigo = `${fileira}${numero}`
                const ocupado = ocupados.includes(codigo)
                const escolhido = escolhidos.some((e) => e.fileira === fileira && e.numero === numero)
                const cor = ocupado
                  ? 'cursor-not-allowed bg-zinc-800 text-zinc-600 opacity-60'
                  : escolhido
                    ? 'bg-ouro text-nanquim'
                    : 'bg-marca-700 text-white hover:bg-marca-500'
                return (
                  <span key={numero} className={`flex ${numero === meio ? 'mr-4' : ''}`}>
                    <button
                      type="button"
                      disabled={ocupado}
                      aria-pressed={escolhido}
                      aria-label={`Assento ${codigo}, ${ocupado ? 'ocupado' : escolhido ? 'escolhido' : 'livre'}`}
                      onClick={() => aoAlternar({ fileira, numero })}
                      className={`poltrona size-7 text-[10px] font-bold transition sm:size-8 sm:text-xs ${cor}`}
                    >
                      {numero}
                    </button>
                  </span>
                )
              })}
              <span className="w-5 text-center text-xs font-medium text-zinc-500">{fileira}</span>
            </div>
          ))}
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-zinc-400">
          <li className="flex items-center gap-2">
            <span className="size-4 poltrona bg-marca-700" /> Livre
          </li>
          <li className="flex items-center gap-2">
            <span className="size-4 poltrona bg-ouro" /> Escolhido
          </li>
          <li className="flex items-center gap-2">
            <span className="size-4 poltrona bg-zinc-800 opacity-60" /> Ocupado
          </li>
        </ul>
      </div>
    </div>
  )
}
