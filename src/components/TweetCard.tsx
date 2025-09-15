import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

// 1. Interfaz actualizada para coincidir con la estructura de datos del tweet.
interface Tweet {
  publicKey: string
  topic: string
  content: string
  author_display: string
  created_at: string
  created_ago: string
  timestamp: number
}

interface TweetCardProps {
  tweet: Tweet
}

const TweetCard = ({ tweet }: TweetCardProps) => {
  // Función para formatear la fecha si no viene created_ago
  const formatDate = (dateString: string) => {
    // Se da prioridad a 'created_ago' si existe, como en tu ejemplo ("just now").
    if (tweet.created_ago) {
      return tweet.created_ago
    }
    
    try {
      // Si no, se formatea la fecha de 'created_at'.
      const date = new Date(dateString)
      return formatDistanceToNow(date, { 
        addSuffix: true,
        locale: es // Cambia a 'en' si prefieres inglés
      })
    } catch (error) {
      // Si hay un error, se muestra la fecha original.
      return dateString
    }
  }

  return (
    <div className="bg-white shadow-md px-8 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <div className="mb-2">
        <h3 
          className="inline font-semibold text-gray-900" 
          // 2. Se usa 'publicKey' para el tooltip del autor.
          title={tweet.publicKey}
        >
          {/* TODO: El enlace debería llevar al perfil del autor, usando su publicKey. */}
          {/* Ejemplo: href={`/profile/${tweet.publicKey}`} */}
          <Link 
            href="/" 
            className="hover:underline hover:text-pink-600 transition-colors"
          >
            Author: {tweet.author_display}
          </Link>
        </h3>
        <span className="text-gray-500 mx-2">•</span>
        <time 
          className="text-gray-500 text-sm" 
          title={tweet.created_at}
        >
          {/* TODO: El enlace debería llevar a la página específica de este tweet. */}
          {/* Ejemplo: href={`/tweet/${tweet.timestamp}`} */}
          <Link 
            href="/" 
            className="hover:underline hover:text-gray-700 transition-colors"
          >
            {formatDate(tweet.created_at)}
          </Link>
        </time>
      </div>
      
      <p className="whitespace-pre-wrap text-gray-800 leading-relaxed mb-3">
        {tweet.content}
      </p>
      
      {tweet.topic && (
        /* TODO: El enlace debería llevar a la página de ese topic. */
        /* Ejemplo: href={`/topics/${tweet.topic}`} */
        <Link 
          href="/" 
          className="inline-block mt-2 text-pink-500 hover:text-pink-600 hover:underline font-medium transition-colors"
        >
          #{tweet.topic}
        </Link>
      )}
    </div>
  )
}

export default TweetCard