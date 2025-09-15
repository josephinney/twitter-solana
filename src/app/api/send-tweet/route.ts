import { NextRequest, NextResponse } from "next/server";
import { SendTweet } from "@/types";
import { Tweet } from "@/types";

export async function POST(req: NextRequest) {

    const { topic, content }: SendTweet = await req.json()

    const data: Tweet = {
        topic: topic,
        content: content,
        author_display: 'B1Af..wtRN',
        created_at: 'Nov 26, 2021 1:03PM',
        created_ago: 'just now',
        timestamp: 1637932868,
    }

    return NextResponse.json(
        {
            message: 'Tweet Sent Succesfully',
            data: data
        },
        {status: 200}
    )

}