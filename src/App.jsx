
import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'https://lista-de-tarefas-atividade-backend.vercel.app'

function App() {
  const [tarefas, setTarefas] = useState([])
  const [titulo, setTitulo] = useState('')
  const [editando, setEditando] = useState(null)
  const [novoTitulo, setNovoTitulo] = useState('')
  const [erro, setErro] = useState('')

  const limiteCaracteres = 100

  const [tema, setTema] = useState(() => {
    return localStorage.getItem('tema') || 'claro'
  })

  useEffect(() => {
    buscarTarefas()
  }, [])

  useEffect(() => {
    localStorage.setItem('tema', tema)
    document.documentElement.setAttribute('data-tema', tema)
  }, [tema])

  function alternarTema() {
    setTema(tema === 'claro' ? 'escuro' : 'claro')
  }

  async function buscarTarefas() {
    try {
      const resposta = await fetch(`${API_URL}/tarefas`)

      if (!resposta.ok) throw new Error()

      const data = await resposta.json()

      data.sort((a, b) => b.id - a.id)

      setTarefas(data)
      setErro('')
    } catch {
      setErro('Erro ao carregar tarefas.')
    }
  }

  async function adicionarTarefa(e) {
    e.preventDefault()

    if (!titulo.trim()) return

    try {
      const resposta = await fetch(`${API_URL}/tarefas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          titulo: titulo.trim()
        })
      })

      if (!resposta.ok) throw new Error()

      setTitulo('')
      await buscarTarefas()
    } catch {
      setErro('Erro ao adicionar tarefa.')
    }
  }

  function iniciarEdicao(tarefa) {
    setEditando(tarefa.id)
    setNovoTitulo(tarefa.titulo)
  }

  async function salvarEdicao(id) {
    if (!novoTitulo.trim()) return

    const tarefa = tarefas.find(t => t.id === id)

    try {
      const resposta = await fetch(`${API_URL}/tarefas/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          titulo: novoTitulo.trim(),
          concluida: tarefa.concluida
        })
      })

      if (!resposta.ok) throw new Error()

      setEditando(null)
      setNovoTitulo('')
      await buscarTarefas()
    } catch {
      setErro('Erro ao editar tarefa.')
    }
  }

  async function concluirTarefa(tarefa) {
    try {
      const resposta = await fetch(`${API_URL}/tarefas/${tarefa.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          titulo: tarefa.titulo,
          concluida: !tarefa.concluida
        })
      })

      if (!resposta.ok) throw new Error()

      await buscarTarefas()
    } catch {
      setErro('Erro ao atualizar tarefa.')
    }
  }

  async function excluirTarefa(id) {
    if (!window.confirm('Deseja excluir esta tarefa?')) return

    try {
      const resposta = await fetch(`${API_URL}/tarefas/${id}`, {
        method: 'DELETE'
      })

      if (!resposta.ok) throw new Error()

      await buscarTarefas()
    } catch {
      setErro('Erro ao excluir tarefa.')
    }
  }

  return (
    <main className="container">
      <header>
        <div className="cabecalho">
          <div>
            <h1>Lista de Tarefas</h1>
            <p>Site para organização de tarefas.</p>
          </div>

          <button
            className="botao-tema"
            onClick={alternarTema}
            type="button"
          >
            {tema === 'claro' ? 'Tema escuro' : 'Tema claro'}
          </button>
        </div>
      </header>

      <section className="painel">
        <form onSubmit={adicionarTarefa}>
          <input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Digite uma tarefa..."
            maxLength={limiteCaracteres}
          />

          <button type="submit">Adicionar</button>
        </form>

        <p>{titulo.length}/{limiteCaracteres} caracteres</p>

        {erro && <p className="erro">{erro}</p>}

        <h2>Minhas tarefas</h2>

        {tarefas.length === 0 && (
          <p className="vazio">Nenhuma tarefa cadastrada.</p>
        )}

        {tarefas.map((tarefa) => (
          <div className="tarefa" key={tarefa.id}>
            {editando === tarefa.id ? (
              <>
                <input
                  value={novoTitulo}
                  onChange={(e) => setNovoTitulo(e.target.value)}
                  maxLength={limiteCaracteres}
                />

                <p>{novoTitulo.length}/{limiteCaracteres} caracteres</p>

                <button onClick={() => salvarEdicao(tarefa.id)}>
                  Salvar
                </button>

                <button onClick={() => {
                  setEditando(null)
                  setNovoTitulo('')
                }}>
                  Cancelar
                </button>
              </>
            ) : (
              <>
                <div className="informacoes">
                  <input
                    type="checkbox"
                    checked={tarefa.concluida}
                    onChange={() => concluirTarefa(tarefa)}
                  />

                  <span className={tarefa.concluida ? 'concluida' : ''}>
                    {tarefa.titulo}
                  </span>
                </div>

                <div className="acoes">
                  <button onClick={() => iniciarEdicao(tarefa)}>
                    Editar
                  </button>

                  <button onClick={() => excluirTarefa(tarefa.id)}>
                    Excluir
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </section>
    </main>
  )
}

export default App