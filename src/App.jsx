
import { useState, useEffect } from 'react'
import { supabase } from './services/supabase'
import './App.css'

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
    const { data, error } = await supabase
      .from('tarefas')
      .select('*')
      .order('id', { ascending: false })

    if (error) {
      setErro('Erro ao carregar tarefas.')
    } else {
      setTarefas(data)
      setErro('')
    }
  }

  async function adicionarTarefa(e) {
    e.preventDefault()

    if (!titulo.trim()) return

    const { error } = await supabase
      .from('tarefas')
      .insert([{ titulo: titulo.trim() }])

    if (error) {
      setErro('Erro ao adicionar tarefa.')
      return
    }

    setTitulo('')
    await buscarTarefas()
  }

  function iniciarEdicao(tarefa) {
    setEditando(tarefa.id)
    setNovoTitulo(tarefa.titulo)
  }

  async function salvarEdicao(id) {
    if (!novoTitulo.trim()) return

    const { error } = await supabase
      .from('tarefas')
      .update({ titulo: novoTitulo.trim() })
      .eq('id', id)

    if (error) {
      setErro('Erro ao editar tarefa.')
      return
    }

    setEditando(null)
    setNovoTitulo('')
    await buscarTarefas()
  }

  async function concluirTarefa(tarefa) {
    const { error } = await supabase
      .from('tarefas')
      .update({ concluida: !tarefa.concluida })
      .eq('id', tarefa.id)

    if (error) {
      setErro('Erro ao atualizar tarefa.')
      return
    }

    await buscarTarefas()
  }

  async function excluirTarefa(id) {
    if (!window.confirm('Deseja excluir esta tarefa?')) return

    const { error } = await supabase
      .from('tarefas')
      .delete()
      .eq('id', id)

    if (error) {
      setErro('Erro ao excluir tarefa.')
      return
    }

    await buscarTarefas()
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