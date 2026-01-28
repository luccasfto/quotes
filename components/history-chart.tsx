'use client'

import useSWR from 'swr'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const colors = [
  'oklch(0.65 0.25 262)',
  'oklch(0.55 0.22 200)',
  'oklch(0.6 0.24 160)',
  'oklch(0.7 0.26 280)',
  'oklch(0.5 0.2 180)',
]

export function HistoryChart({ speakers }: { speakers: any[] }) {
  const { data: allHistory } = useSWR('/api/history', fetcher, {
    refreshInterval: 2000,
  })

  if (!allHistory) {
    return (
      <div className="w-full h-96 flex items-center justify-center text-muted-foreground">
        Carregando gráfico...
      </div>
    )
  }

  // Group history by speaker and create chart data
  const chartData: any[] = []
  const speakerCounts: Record<string, number> = {}

  allHistory.forEach((entry: any) => {
    const date = new Date(entry.timestamp).toLocaleDateString('pt-BR')
    const existing = chartData.find((d) => d.timestamp === date)
    const speakerName = speakers.find((s) => s.id === entry.speaker_id)?.name || 'Unknown'

    // Sempre sobrescreve com o último valor encontrado para aquele dia (assumindo ordem cronológica)
    // Se o array já vier ordenado por timestamp asc, o último valor processado será o do fim do dia.
    if (existing) {
      existing[speakerName] = entry.count
    } else {
      // Inicializa com os valores conhecidos até então (para manter linha contínua) ou começa do zero?
      // Simples: conta do dia.
      chartData.push({
        timestamp: date,
        [speakerName]: entry.count,
      })
    }

    speakerCounts[speakerName] = entry.count
  })

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={400}>
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="oklch(0.25 0.01 0)"
          />
          <XAxis
            dataKey="timestamp"
            stroke="oklch(0.65 0.01 0)"
            style={{ fontSize: '12px' }}
          />
          <YAxis stroke="oklch(0.65 0.01 0)" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'oklch(0.165 0.004 280)',
              border: '1px solid oklch(0.25 0.01 0)',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'oklch(0.95 0.001 0)' }}
          />
          <Legend />
          {speakers.map((speaker, index) => (
            <Line
              key={speaker.id}
              type="monotone"
              dataKey={speaker.name}
              stroke={colors[index % colors.length]}
              dot={false}
              strokeWidth={2}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
