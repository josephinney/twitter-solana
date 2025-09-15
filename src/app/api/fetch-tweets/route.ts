import { NextRequest, NextResponse } from "next/server";
import { Tweet } from "@/types";
import { program } from '@/lib/anchor'

// Obtener todos los Tweets
export async function GET(req: NextRequest) {

    try {
        const accounts = await program.account.tweet.all();
        
        const tweets = accounts.map((acc) => ({
            publicKey: acc.publicKey.toString(),
            author: acc.account.author.toString(),
            topic: acc.account.topic,
            content: acc.account.content,
            timestamp: acc.account.timestamp.toString()
        }))

        return NextResponse.json(
            {
                message: 'Tweets retrieved succesfully',
                data: tweets
            
            },
            {status: 200}
        )

    } catch (error) {
        console.error(error)
        return NextResponse.json(
            {error: 'Error fetching tweets'},
            {status: 500}
        )   
    }
}



// const data: Tweet[] = [
    //     {
    //         topic: 'solana',
    //         content: 'gm',
    //         author_display: 'B1Af..wtRN',
    //         created_at: 'Nov 26, 2021 1:03PM',
    //         created_ago: 'just now',
    //         timestamp: 1637932864,
    //     },
    //     {
    //         topic: 'no-code',
    //         content: 'Octohook.com is awesome!',
    //         author_display: 'BnE7..NRGF',
    //         created_at: 'Nov 26, 2021 1:03PM',
    //         created_ago: '2 hours ago',
    //         timestamp: 1637932864,
    //     },
    //     {
    //         topic: '',
    //         content: 'Just setting up my Solana twttr',
    //         author_display: 'B1Af..wtRN',
    //         created_at: 'Nov 26, 2021 1:03PM',
    //         created_ago: '2 days ago',
    //         timestamp: 1637932864,
    //     },
    // ]