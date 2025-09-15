// Estructura de un Tweet
export interface Tweet {
    topic: string,
    content: string,
    author_display: string,
    created_at: string,
    created_ago: string,
    timestamp: number
}

export interface TweetWithPublicKey extends Tweet {
    publicKey: string
}

// DTO para el body de enviar un tweet
export interface SendTweet {
    topic: string,
    content: string
}

