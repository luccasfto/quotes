'use client'

import { useState, useEffect } from 'react'
import { Plus, Minus, Trophy } from 'lucide-react'
import useSWR from 'swr'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { HistoryChart } from '@/components/history-chart'

interface Speaker {
  id: string
  name: string
  current_count: number
  created_at: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function Dashboard() {
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { data: speakers = [], mutate: mutateUsers } = useSWR<Speaker[]>(
    '/api/speakers',
    fetcher,
    { refreshInterval: 2000 }
  )

  const handleAddSpeaker = async () => {
    if (!inputValue.trim()) return

    setIsLoading(true)
    setError(null)
    try {
      console.log('[v0] Enviando novo participante:', inputValue)
      const response = await fetch('/api/speakers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: inputValue.trim() }),
      })

      const data = await response.json()
      console.log('[v0] Resposta da API:', data)

      if (response.ok) {
        setInputValue('')
        mutateUsers()
      } else {
        setError(data.error || 'Erro ao adicionar participante')
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido'
      console.error('[v0] Erro ao adicionar:', errorMsg)
      setError(errorMsg)
    } finally {
      setIsLoading(false)
    }
  }

  const handleIncrement = async (id: string) => {
    try {
      await fetch('/api/count', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ speaker_id: id, action: 'increment' }),
      })
      mutateUsers()
    } catch (error) {
      console.error('Error incrementing:', error)
    }
  }

  const handleDecrement = async (id: string) => {
    try {
      await fetch('/api/count', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ speaker_id: id, action: 'decrement' }),
      })
      mutateUsers()
    } catch (error) {
      console.error('Error decrementing:', error)
    }
  }

  const handleReset = async () => {
    if (!confirm('Tem certeza? Isso zerará TODOS os contadores e o histórico.')) return

    try {
      await fetch('/api/reset', { method: 'POST' })
      mutateUsers()
    } catch (error) {
      console.error('Error resetting:', error)
    }
  }

  const sortedSpeakers = [...speakers].sort((a, b) => b.current_count - a.current_count)

  return (
    <div className="min-h-screen bg-background p-6 dark">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              É não, é?
            </h1>
            <p className="text-muted-foreground">
              Gerencie contadores de falas e acompanhe o histórico em tempo real
            </p>
          </div>
          <Button
            onClick={handleReset}
            variant="destructive"
            size="sm"
          >
            Resetar Tudo
          </Button>
        </div>

        {/* Add Speaker Section */}
        <Card className="mb-8 border-border bg-card p-6">
          <h2 className="text-lg font-semibold text-card-foreground mb-4">
            Adicionar Novo Participante
          </h2>
          {error && (
            <div className="mb-4 p-3 bg-destructive/20 border border-destructive rounded-md text-destructive text-sm">
              {error}
            </div>
          )}
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Nome da pessoa..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddSpeaker()
                }
              }}
              className="flex-1 bg-input text-foreground border-border"
              disabled={isLoading}
            />
            <Button
              onClick={handleAddSpeaker}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={isLoading}
            >
              Adicionar
            </Button>
          </div>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-8">
          {/* Cards Section (Takes 3/4 width on desktop) */}
          <div className="lg:col-span-3">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Contadores
            </h2>
            {speakers.length === 0 ? (
              <Card className="border-border bg-card p-8 text-center">
                <p className="text-muted-foreground">
                  Nenhum participante cadastrado ainda. Adicione um para começar!
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {speakers.map((speaker) => (
                  <Card
                    key={speaker.id}
                    className="border-border bg-card p-4 flex flex-col justify-between hover:bg-card/80 transition-colors"
                  >
                    <div className="mb-3">
                      <h3 className="text-sm font-semibold text-card-foreground mb-2 line-clamp-2">
                        {speaker.name}
                      </h3>
                      <div className="text-3xl font-bold text-primary mb-2 transition-all duration-300">
                        {speaker.current_count}
                      </div>
                      <div className="text-xs font-medium text-accent-foreground bg-accent px-2 py-1 rounded-full inline-block">
                        {speaker.current_count * 5} RC
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button
                        onClick={() => handleDecrement(speaker.id)}
                        variant="outline"
                        size="sm"
                        className="flex-1 border-border bg-input hover:bg-input/80 text-foreground h-8"
                        disabled={speaker.current_count === 0}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <Button
                        onClick={() => handleIncrement(speaker.id)}
                        variant="outline"
                        size="sm"
                        className="flex-1 border-border bg-input hover:bg-input/80 text-foreground h-8"
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Leaderboard Section (Takes 1/4 width on desktop) */}
          <div className="lg:col-span-1">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Top Faladores
            </h2>
            {sortedSpeakers.length === 0 ? (
              <Card className="border-border bg-card p-6 text-center">
                <p className="text-muted-foreground text-sm">
                  Sem dados ainda
                </p>
              </Card>
            ) : (
              <Card className="border-border bg-card p-4">
                <div className="space-y-3">
                  {sortedSpeakers.map((speaker, index) => (
                    <div
                      key={speaker.id}
                      className={`flex items-center justify-between p-2 rounded-lg transition-all ${index === 0
                        ? 'bg-accent/30 border border-accent'
                        : 'bg-input/50'
                        }`}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {index === 0 && (
                          <Trophy className="w-4 h-4 text-accent flex-shrink-0" />
                        )}
                        <span
                          className={`text-sm font-medium truncate ${index === 0
                            ? 'text-accent-foreground'
                            : 'text-foreground'
                            }`}
                        >
                          {index + 1}. {speaker.name}
                        </span>
                      </div>
                      <span
                        className={`text-base font-bold flex-shrink-0 ${index === 0 ? 'text-accent' : 'text-primary'
                          }`}
                      >
                        {speaker.current_count}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Chart Section (Moved to bottom) */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Histórico de Falas
          </h2>
          <Card className="border-border bg-card p-6">
            {speakers.length === 0 ? (
              <div className="w-full h-96 flex items-center justify-center text-muted-foreground">
                Adicione participantes para ver o gráfico
              </div>
            ) : (
              <HistoryChart speakers={speakers} />
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
