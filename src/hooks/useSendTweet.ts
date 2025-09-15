import { useConnection, useAnchorWallet } from '@solana/wallet-adapter-react'
import { Program, AnchorProvider, web3 } from '@coral-xyz/anchor'
import type { Basic } from '../../anchor/target/types/basic'
import idl from '../../anchor/target/idl/basic.json'

export const useSendTweet = () => {

    const { connection } = useConnection()
    const wallet = useAnchorWallet()

    const sendTweet = async (topic: string, content: string) => {

        if (!wallet) {
            throw new Error("Wallet not connected")
        }

        const provider = new AnchorProvider(connection, wallet, {})
        const program = new Program<Basic>(idl as Basic, provider)

        const tweetKeypair = web3.Keypair.generate();

        const tx = await program.methods
            .sendTweet(topic, content)
            .accounts({
                tweet: tweetKeypair.publicKey,
                author: wallet.publicKey
            })
            .signers([tweetKeypair])
            .rpc()

        console.log("Tweet sent in tx:", tx)
        
        return {
            tx,
            tweetKeypair: tweetKeypair.publicKey.toString()
        }

    }

    return {
        sendTweet
    }

}