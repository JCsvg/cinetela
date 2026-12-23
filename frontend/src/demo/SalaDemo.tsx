import { useCallback, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router'
import QRCode from 'qrcode'
import { dados, inicioDe, type Dados } from './api'
import {
  programar,
  reservar,
  sugerir,
  vigente,
  type Pedido,
} from './bilheteria'
import Vista from './Vista'
import {
  botao,
  botaoSecundario as btn,
  cartao,
  entrada,
} from '../utils/estilos'
import { formatarMoeda as moeda } from '../utils/formatar'
const hora = (min: number) =>
  Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0')
const autor = crypto.randomUUID()
export default function SalaDemo() {
  const [d, set] = useState<Dados>()
  const [params, query] = useSearchParams()
  const [erro, falha] = useState(false)
  useEffect(() => {
    dados()
      .then(set)
      .catch(() => falha(true))
  }, [])
  if (!d)
    return (
      <p>
        {erro ? 'Não foi possível carregar as sessões.' : 'Carregando sessões…'}
      </p>
    )
  const sessao =
    d.exibicoes.find((s) => String(s.id) === params.get('sessao')) ??
    d.exibicoes.find((s) => s.dia === 1) ??
    d.exibicoes[0]!
  return (
    <div className="grid gap-5">
      <h1 className="text-5xl">Cinema interativo</h1>
      <select
        className={entrada}
        aria-label="Sessão"
        value={sessao.id}
        onChange={(e) => query({ sessao: e.target.value })}
      >
        {d.exibicoes.map((s) => (
          <option key={s.id} value={s.id}>
            {d.filmes.find((f) => f.id === s.filmeId)?.titulo} · {s.cinema.nome}{' '}
            · {inicioDe(s).slice(0, 10)} {s.hora}
          </option>
        ))}
      </select>
      <Sala
        key={sessao.id}
        s={sessao}
        d={d}
        iniciais={params.get('lugares')?.split(',') ?? []}
      />
    </div>
  )
}
function Sala({
  s,
  d,
  iniciais,
}: {
  s: Dados['exibicoes'][number]
  d: Dados
  iniciais: string[]
}) {
  const n = s.sala.assentosPorFileira,
    filas = s.fileiras
  const ch = 'cine:v1:' + s.id + ':' + inicioDe(s).slice(0, 10)
  const ler = useCallback((): Pedido[] => {
    return JSON.parse(localStorage.getItem(ch) || '[]')
  }, [ch])
  const [lista, set] = useState(ler),
    [t, tick] = useState(Date.now)
  const [cliente, trocar] = useState('Ana'),
    [msg, aviso] = useState(''),
    [codigo, digitar] = useState(''),
    [qr, imagem] = useState('')
  const [q, quantidade] = useState(2),
    [pausa, intervalo] = useState(20),
    [salas, num] = useState(2),
    [notas, avaliar] = useState([4, 4, 4])
  const [produto, item] = useState(0),
    [fim, encerrar] = useState(false)
  const opcoes = d.produtos[s.cinema.id] ?? [],
    extra = opcoes.find((p) => p.id === produto)
  const todos = filas.flatMap((f) =>
    Array.from({ length: n }, (_, i) => f + (i + 1)),
  )
  const ativos = lista.filter((p) => vigente(p, t)),
    pagos = ativos.filter((p) => p.situacao !== 'reserva')
  const bloqueados = [...s.ocupados, ...ativos.flatMap((p) => p.lugares)]
  const [selecao, escolher] = useState(() =>
    todos
      .filter((l) => iniciais.includes(l) && !bloqueados.includes(l))
      .slice(0, 8),
  )
  const lugar = selecao.at(-1) ?? sugerir(filas, n, 1, [])[0]!
  const filme = d.filmes.find((f) => f.id === s.filmeId)!
  const total = selecao.length * s.precoInteira + (extra?.preco ?? 0)
  const reserva = ativos.find(
    (p) =>
      p.autor === autor && p.cliente === cliente && p.situacao === 'reserva',
  )
  const vendidos = s.ocupados.length + pagos.flatMap((p) => p.lugares).length
  const [pesos, peso] = useState<Record<number, number>>({})
  useEffect(() => {
    const atualizar = () => set(ler())
    window.addEventListener('storage', atualizar)
    const timer = setInterval(() => tick(Date.now()), 1000)
    return () => {
      clearInterval(timer)
      window.removeEventListener('storage', atualizar)
    }
  }, [ler])
  async function mudar(fn: (ps: Pedido[]) => Pedido[], texto: string) {
    try {
      await navigator.locks.request(ch, () => {
        const ps = fn(ler())
        localStorage.setItem(ch, JSON.stringify(ps))
        set(ps)
        tick(Date.now())
        aviso(texto)
      })
    } catch (e) {
      aviso(e instanceof Error ? e.message : 'Falha ao registrar a simulação')
    }
  }
  function reservarAgora(pessoa: string, lugares: string[], disputa = false) {
    const p: Pedido = {
      id: crypto.randomUUID().slice(0, 8),
      autor,
      cliente: pessoa,
      lugares,
      prazo: Date.now() + 90000,
      valor: disputa ? s.precoInteira : total,
      produto: disputa ? '' : (extra?.nome ?? ''),
      situacao: 'reserva',
    }
    return mudar(
      (ps) => {
        if (
          ps.some(
            (a) =>
              a.cliente === pessoa &&
              a.autor === autor &&
              a.situacao === 'reserva' &&
              vigente(a, Date.now()),
          )
        )
          throw Error(pessoa + ' já tem uma reserva.')
        return reservar(ps, p, s.ocupados, Date.now())
      },
      pessoa + ' reservou ' + lugares.join(', '),
    )
  }
  function alterar(p: Pedido, acao: Partial<Pedido>, texto: string) {
    return mudar((ps) => {
      const atual = ps.find((x) => x.id === p.id)
      if (
        !atual ||
        atual.situacao !== p.situacao ||
        !vigente(atual, Date.now())
      )
        throw Error('Ingresso indisponível ou expirado.')
      return ps.map((x) => (x.id === p.id ? { ...x, ...acao } : x))
    }, texto)
  }
  function validar() {
    const p = pagos.find((p) => p.id === codigo.trim() && p.situacao === 'pago')
    if (p)
      void alterar(p, { situacao: 'utilizado' }, 'Entrada liberada uma vez.')
    else aviso('Código inválido ou já utilizado.')
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        {['Ana', 'Bruno'].map((c) => (
          <button
            key={c}
            className={c === cliente ? botao : btn}
            onClick={() => {
              trocar(c)
              escolher([])
            }}
          >
            {c} · {ativos.filter((p) => p.cliente === c).length}
          </button>
        ))}
        <button
          className={btn}
          onClick={async () => {
            const url = new URL(location.href)
            url.search = '?sessao=' + s.id
            await navigator.clipboard.writeText(url.href)
            aviso(
              'Link da sessão copiado. As reservas são compartilhadas entre abas deste navegador.',
            )
          }}
        >
          Convidar amigos
        </button>
        <button
          className={btn}
          onClick={async () => {
            const l = sugerir(filas, n, 1, bloqueados)
            if (!l.length) return aviso('Sala lotada.')
            await Promise.all(
              ['Ana', 'Bruno'].map((c) => reservarAgora(c, l, true)),
            )
            const ganhador = ler().find(
              (p) => p.lugares.includes(l[0]!) && vigente(p, Date.now()),
            )
            aviso(
              'Disputa por ' +
                l[0] +
                '. Reserva de ' +
                ganhador?.cliente +
                '. A segunda solicitação foi recusada.',
            )
          }}
        >
          Disputar poltrona
        </button>
      </div>
      <p role="status" className="caixa-de-luz px-4 py-3 font-medium">
        {msg ||
          'Demonstração local. Cada cliente paga separadamente. Os dados ficam neste navegador.'}
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className={cartao}>
          <h2 className="mb-2 text-3xl">{filme.titulo}</h2>
          <Vista
            lugar={lugar}
            n={n}
            poster={import.meta.env.BASE_URL + filme.fundo.replace(/^\//, '')}
          />
          <div className="flex flex-wrap gap-2">
            <select
              className={btn}
              aria-label="Tamanho do grupo"
              value={q}
              onChange={(e) => quantidade(+e.target.value)}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <option key={i} value={i}>
                  {i} lugares
                </option>
              ))}
            </select>
            <button
              className={btn}
              onClick={() => {
                const l = sugerir(filas, n, q, bloqueados)
                escolher(l)
                aviso(
                  l.length
                    ? 'Grupo próximo ao centro da sala.'
                    : 'Não há lugares juntos para esse grupo.',
                )
              }}
            >
              Sugerir lugares
            </button>
          </div>
          <p className="mt-4 text-center font-letreiro text-lg">Tela</p>
          <div
            className="mt-1 grid gap-1 border-t-4 border-luz pt-4 shadow-[inset_0_14px_18px_-14px_#fbfaf2]"
            style={{ gridTemplateColumns: 'repeat(' + n + ',minmax(0,1fr))' }}
          >
            {todos.map((l) => (
              <button
                key={l}
                disabled={bloqueados.includes(l)}
                aria-pressed={selecao.includes(l)}
                onClick={() =>
                  escolher(
                    selecao.includes(l)
                      ? selecao.filter((x) => x !== l)
                      : [...selecao, l].slice(-8),
                  )
                }
                className="poltrona bg-marca-700 py-2 text-[10px] font-bold text-white aria-pressed:bg-ouro aria-pressed:text-nanquim disabled:bg-zinc-800 disabled:text-zinc-500"
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className={cartao + ' grid gap-3'}>
            <h2 className="text-2xl">Bilheteria de {cliente}</h2>
            {reserva ? (
              <>
                <p>
                  {reserva.lugares.join(', ')} · {moeda(reserva.valor)} ·{' '}
                  {Math.ceil((reserva.prazo - t) / 1000)} s
                </p>
                <button
                  className={botao}
                  onClick={() => {
                    void alterar(
                      reserva,
                      { situacao: 'pago' },
                      'Pagamento simulado aprovado.',
                    )
                    escolher([])
                  }}
                >
                  Aprovar pagamento
                </button>
                <button
                  className={btn}
                  onClick={() =>
                    aviso('Pagamento recusado. A reserva continua até expirar.')
                  }
                >
                  Simular recusa
                </button>
                <button
                  className={btn}
                  onClick={() =>
                    void alterar(
                      reserva,
                      { situacao: 'estornado' },
                      'Reserva cancelada.',
                    )
                  }
                >
                  Cancelar reserva
                </button>
              </>
            ) : (
              <>
                <select
                  className={entrada}
                  value={produto}
                  onChange={(e) => item(+e.target.value)}
                  aria-label="Lanchonete"
                >
                  <option value="0">Sem lanche</option>
                  {opcoes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} · {moeda(p.preco)}
                    </option>
                  ))}
                </select>
                <button
                  className={botao}
                  disabled={!selecao.length}
                  onClick={() => void reservarAgora(cliente, selecao)}
                >
                  Reservar por 90 s · {moeda(total)}
                </button>
              </>
            )}
          </div>
          {pagos.map((p) => (
            <div key={p.id} className="canhoto grid gap-3 border-x-8 border-dotted border-zinc-950 p-5">
              <b>
                {p.cliente} · {p.lugares.join(', ')} · {p.id} · {p.situacao}
              </b>
              <button
                className={btn}
                onClick={async () => {
                  imagem(await QRCode.toDataURL(p.id))
                  digitar(p.id)
                }}
              >
                Mostrar ingresso
              </button>
              {p.situacao === 'pago' && (
                <button
                  className={btn}
                  onClick={() =>
                    void alterar(
                      p,
                      { situacao: 'estornado' },
                      'Estorno concluído.',
                    )
                  }
                >
                  Estornar
                </button>
              )}
              {p.situacao === 'utilizado' && fim && (
                <>
                  <div className="flex flex-wrap gap-2">
                    {['Filme', 'Sala', 'Atendimento'].map((l, i) => (
                      <label key={l}>
                        {l}{' '}
                        <select
                          className={btn}
                          value={notas[i]}
                          onChange={(e) =>
                            avaliar(
                              notas.map((v, j) =>
                                i === j ? +e.target.value : v,
                              ),
                            )
                          }
                        >
                          {[1, 2, 3, 4, 5].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                  <button
                    className={btn}
                    onClick={() =>
                      void alterar(p, { notas }, 'Avaliação salva.')
                    }
                  >
                    {p.notas ? 'Atualizar avaliação' : 'Avaliar sessão'}
                  </button>
                </>
              )}
            </div>
          ))}
          <div className={cartao + ' grid gap-3'}>
            <h2 className="text-2xl">Portaria, funcionário</h2>
            {qr && <img src={qr} alt="QR do ingresso" />}
            <input
              className={entrada}
              placeholder="Código do ingresso"
              value={codigo}
              onChange={(e) => digitar(e.target.value)}
            />
            <button className={btn} onClick={validar}>
              Validar entrada
            </button>
            <button className={btn} onClick={() => encerrar(true)}>
              Simular fim da sessão
            </button>
          </div>
        </div>
      </div>
      <section className={cartao + ' grid gap-3'}>
        <h2 className="text-2xl">
          Gestão da sessão: {vendidos} de {todos.length} lugares ocupados
        </h2>
        <meter value={vendidos} max={todos.length} className="w-full" />
        <p>
          Receita simulada {moeda(pagos.reduce((v, p) => v + p.valor, 0))} ·
          Lanches vendidos {pagos.filter((p) => p.produto).length}
        </p>
        <h2 className="mt-2 text-2xl">Programação sugerida, das 12h às 24h</h2>
        <div className="flex flex-wrap gap-4">
          <label>
            Salas{' '}
            <select
              className={btn}
              value={salas}
              onChange={(e) => num(+e.target.value)}
            >
              {[1, 2, 3, 4].map((i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
          </label>
          <label>
            Limpeza{' '}
            <select
              className={btn}
              value={pausa}
              onChange={(e) => intervalo(+e.target.value)}
            >
              {[10, 15, 20, 30].map((i) => (
                <option key={i} value={i}>
                  {i} min
                </option>
              ))}
            </select>
          </label>
        </div>
        <details>
          <summary>Ajustar demanda por filme</summary>
          {d.filmes.map((f) => (
            <label className="flex gap-2" key={f.id}>
              <input
                type="range"
                min="1"
                max="10"
                value={pesos[f.id] ?? 5}
                onChange={(e) => peso({ ...pesos, [f.id]: +e.target.value })}
              />
              {f.titulo}
            </label>
          ))}
        </details>
        <ol className="caixa-de-luz grid gap-x-8 px-5 py-2 sm:grid-cols-2">
          {programar(
            d.filmes.map((f) => ({ ...f, demanda: pesos[f.id] ?? 5 })),
            salas,
            pausa,
          ).map((a) => (
            <li key={a.sala + '-' + a.inicio} className="flex min-h-[49px] flex-wrap items-center gap-x-3 font-letreiro text-lg font-bold uppercase">
              <span className="tabular-nums">
                {hora(a.inicio)} a {hora(a.fim)}
              </span>
              <span className="order-last w-full text-xl font-extrabold sm:order-none sm:w-auto sm:flex-1">{a.titulo}</span>
              <span className="ml-auto shrink-0">Sala {a.sala}</span>
            </li>
          ))}
        </ol>
        <button
          className={btn}
          onClick={() => {
            void mudar(() => [], 'Simulação reiniciada.')
            imagem('')
            digitar('')
            encerrar(false)
            escolher([])
          }}
        >
          Reiniciar simulação desta sessão
        </button>
      </section>
    </>
  )
}
