import { Link } from 'react-router'
import type { GrupoDeHorarios } from '../types/exibicao'
import { cartao } from '../utils/estilos'
import { agruparPorDia, formatarHora, formatarMoeda } from '../utils/formatar'
import { urlImagem } from '../utils/imagem'

type Props = {
  grupos: GrupoDeHorarios[]
}

/** Os horários de um filme, um bloco por cinema. Cada horário leva à escolha de assentos. */
export default function HorariosPorCinema({ grupos }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {grupos.map(({ cinema, exibicoes }) => (
        <section key={cinema.id} className={`${cartao} flex flex-col gap-4 sm:flex-row`}>
          <img src={urlImagem(cinema.imagem)} alt={`Foto do ${cinema.nome}`} loading="lazy" className="h-32 w-full rounded-lg object-cover sm:w-52" />
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white">{cinema.nome}</h3>
            <p className="text-sm text-zinc-400">
              {cinema.endereco}, {cinema.cidade}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
              {agruparPorDia(exibicoes).map(({ dia, sessoes }) => (
                <div key={dia}>
                  <h4 className="font-letreiro text-sm font-bold text-zinc-300 first-letter:uppercase">{dia}</h4>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {sessoes.map((e) => {
                      const esgotada = e.assentosLivres === 0
                      return (
                        <li key={e.id}>
                          <Link
                            to={`/sessoes/${e.id}/assentos`}
                            aria-disabled={esgotada}
                            className={`flex flex-col items-center px-5 py-2 text-center transition ${
                              esgotada
                                ? 'pointer-events-none bg-zinc-800 text-zinc-500'
                                : 'bilhete hover:-translate-y-0.5 hover:brightness-105'
                            }`}
                          >
                            <span className="font-letreiro text-2xl leading-tight font-extrabold">{formatarHora(e.iniciaEm)}</span>
                            <span className="text-[11px] font-medium">
                              {e.sala}, {e.formato}, {e.idioma}
                            </span>
                            <span className="text-[11px]">
                              {esgotada
                                ? 'Esgotada'
                                : e.assentosLivres < 10
                                  ? `Só ${e.assentosLivres} lugares`
                                  : formatarMoeda(e.precoInteira)}
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}
