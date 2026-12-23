import { Link } from 'react-router'
import type { Filme } from '../types/filme'
import { formatarDuracao } from '../utils/formatar'
import ClassificacaoBadge from './ClassificacaoBadge'
import { urlImagem } from '../utils/imagem'

type Props = {
  filme: Filme
}

export default function FilmeCard({ filme }: Props) {
  return (
    <Link
      to={`/filmes/${filme.id}`}
      className="group flex flex-col border-4 border-ouro bg-luz p-1.5 text-nanquim shadow-lg shadow-black/50 transition hover:shadow-[0_0_24px_#ffcf4d80]"
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        <img src={urlImagem(filme.poster)} alt={`Cena do filme ${filme.titulo}`} loading="lazy" className="size-full object-cover" />
        <div className="absolute top-2 left-2">
          <ClassificacaoBadge valor={filme.classificacao} />
        </div>
        {!filme.emCartaz && (
          <span className="absolute top-2 right-2 bg-ouro px-2 py-0.5 text-xs font-bold text-nanquim">Em breve</span>
        )}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-1 pt-2 pb-1 text-center">
        <h2 className="text-2xl leading-none">{filme.titulo}</h2>
        <p className="mt-1 text-sm">
          {filme.genero}, {formatarDuracao(filme.duracaoMin)}
        </p>
      </div>
    </Link>
  )
}
