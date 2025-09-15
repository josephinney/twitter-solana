import { NextRequest, NextResponse } from "next/server";
import { TweetWithPublicKey } from "@/types";
import { program } from '@/lib/anchor'
import { PublicKey } from '@solana/web3.js'

// Obtener un Tweet especifico
export async function GET(
    req: NextRequest,
    context: {
        params: Promise<{ publicKey: string }>
    }
) {

    try {
        const { publicKey } = await context.params

        // 1. Obtener la cuenta on-chain
        const tweetAccount = await program.account.tweet.fetch(
            new PublicKey(publicKey)
        )

        // 2. Mapeo de datos
        const data = {
            publicKey,
            author: tweetAccount.author.toString(),
            topic: tweetAccount.topic,
            content: tweetAccount.content,
            timestamp: tweetAccount.timestamp.toString(),
            author_display: tweetAccount.author.toBase58().slice(0, 5) + '…' + tweetAccount.author.toBase58().slice(-4),
            created_at: new Date(tweetAccount.timestamp.toNumber() * 1000).toLocaleString(),
            created_ago: 'on-chain', // o usa una lib como "timeago-js" si quieres
        };



        return NextResponse.json(
            {
                message: 'Tweet fetched succesfully!',
                data: data
            },
            { status: 200 }
        )
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: 'Tweet not found or invalid publicKey' },
            { status: 404 }
        );
    }

}



// const data: TweetWithPublicKey = {
//         publicKey,
//         topic: 'solana',
//         content: 'gm',
//         author_display: 'B1Af..wtRN',
//         created_at: 'Nov 26, 2021 1:03PM',
//         created_ago: 'just now',
//         timestamp: 1637932864,
//     }