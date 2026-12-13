'use client'
import { GatedLink as Link } from '@/components/step1/GatedLink'
import { Header } from '@/components/layout/Header'
import { useStepStars } from '@/hooks/useStepStars'

interface TopicCardProps {
  href?: string
  emoji: string
  title: string
  hebrewTitle: string
  description: string
  hebrewDesc: string
  color: string
  textColor: string
  available: boolean
}

function TopicCard({ href, emoji, title, hebrewTitle, description, hebrewDesc, color, textColor, available }: TopicCardProps) {
  const inner = (
    <div className={`
      bg-gradient-to-br ${color} rounded-3xl p-6
      shadow-lg border-4 border-white/50
      card-3d flex flex-col gap-3 h-full
      ${available ? 'group-hover:rotate-1' : 'opacity-60'}
    `}>
      <div className="flex items-start justify-between gap-2">
        <span className={`text-6xl leading-none inline-block ${available ? 'transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1' : ''}`}>
          {emoji}
        </span>
        {!available && (
          <span className="bg-black/20 text-white text-xs font-black px-2 py-1 rounded-full flex-shrink-0">
            Soon
          </span>
        )}
      </div>
      <div>
        <h2 className={`font-display font-bold text-xl leading-tight ${textColor}`}>{title}</h2>
        <p className={`font-bold text-sm opacity-80 ${textColor}`} dir="rtl">{hebrewTitle}</p>
      </div>
      <p className={`text-sm font-bold opacity-75 ${textColor}`}>{description}</p>
      <p className={`text-xs font-bold opacity-60 ${textColor}`} dir="rtl">{hebrewDesc}</p>
    </div>
  )

  if (!available || !href) return <div className="h-full">{inner}</div>
  return (
    <Link href={href} className="no-underline group block h-full">
      {inner}
    </Link>
  )
}

export default function Step5Page() {
  const { starsFor } = useStepStars()
  const step5Stars = starsFor('step5')

  return (
    <div className="min-h-screen">
      <Header />

      <section className="text-center py-8 px-4">
        <div className="text-6xl mb-3">🚀</div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-indigo-700 mb-2">
          Step 5
        </h1>
        <p className="text-xl font-bold text-indigo-600 mb-1">Sight Words and Advanced Grammar!</p>

        {step5Stars > 0 && (
          <div className="inline-flex items-center gap-2 mt-4 bg-indigo-50 border-2 border-indigo-300 rounded-2xl px-4 py-2">
            <span className="text-2xl">⭐</span>
            <span className="font-black text-indigo-700 text-lg">{step5Stars} stars earned!</span>
          </div>
        )}
      </section>

      <div className="max-w-2xl mx-auto px-4 pb-16 grid grid-cols-1 sm:grid-cols-2 gap-5">
        <TopicCard
          href="/step5/sight-words"
          emoji="👁️"
          title="Sight Words"
          hebrewTitle=""
          description="More common words to recognize instantly"
          hebrewDesc="עוד מילים נפוצות לזיהוי מיידי"
          color="from-emerald-400 to-green-500"
          textColor="text-white"
          available
        />
        <TopicCard
          href="/step5/grammar"
          emoji="📝"
          title="Grammar"
          hebrewTitle="דקדוק"
          description="Tenses, nouns, adjectives and more"
          hebrewDesc="זמנים, שמות עצם, תארים ועוד"
          color="from-indigo-500 to-blue-600"
          textColor="text-white"
          available
        />
      </div>
    </div>
  )
}
