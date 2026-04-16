import { Link } from 'react-router-dom'
import type { SteamSearchItem } from '../types/steam'
import { getDisplayPrice, toMoney } from '../utils/format'

interface GameCardProps {
  game: SteamSearchItem
}

export function GameCard({ game }: GameCardProps) {
  const discount = game.price?.discount_percent ?? 0
  const overFifty = discount >= 50

  return (
    <Link to={`/game/${game.id}`} className="group block">
      <article className="miku-card relative h-full overflow-hidden">
        {overFifty && (
          <span className="sticker">葱价出击！超值！</span>
        )}
        <img
          src={game.tiny_image}
          alt={game.name}
          className="h-36 w-full rounded-2xl object-cover"
        />
        <div className="mt-3 space-y-2">
          <h3 className="line-clamp-2 text-lg font-bold text-miku-ink">{game.name}</h3>
          <div className="ticket-price">
            <span>{getDisplayPrice(game.price)}</span>
            {discount > 0 && (
              <span className="text-sm font-bold text-rose-600">
                -{discount}%
                {game.price?.initial
                  ? `（原价 ${toMoney(game.price.initial, game.price.currency)}）`
                  : ''}
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  )
}
