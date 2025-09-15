import * as anchor from '@coral-xyz/anchor'
import { Program } from '@coral-xyz/anchor'
import { Basic } from '../target/types/basic'
import * as assert from 'assert'
import * as bs58 from "bs58";

describe('basic', () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env())

  const program = anchor.workspace.Basic as Program<Basic>

  it('can send a new tweet', async () => {
    // Before sending the transaction to the blockchain.
    const tweet = anchor.web3.Keypair.generate();

    await program.methods
      .sendTweet('music', 'Daft Punk are cooler than Coldplay')
      .accounts({
        tweet: tweet.publicKey,
        author: program.provider.wallet?.publicKey,
      })
      .signers([tweet])
      .rpc()

    // After sending the transaction to the blockchain.
    const tweetAccount = await program.account.tweet.fetch(tweet.publicKey)

    // Ensure it has the right data
    assert.equal(tweetAccount.author.toBase58(), program.provider.wallet?.publicKey.toBase58());
    assert.equal(tweetAccount.topic, 'music');
    assert.equal(tweetAccount.content, 'Daft Punk are cooler than Coldplay');
    assert.ok(tweetAccount.timestamp);


  })

  it('can send a new tweet without topic', async () => {
    const tweet = anchor.web3.Keypair.generate();
    await program.methods
      .sendTweet('', 'Any topic is allowed')
      .accounts({
        tweet: tweet.publicKey,
        author: program.provider.wallet?.publicKey
      })
      .signers([tweet])
      .rpc()

    const tweetAccount = await program.account.tweet.fetch(tweet.publicKey)

    assert.equal(tweetAccount.author.toBase58(), program.provider.wallet?.publicKey.toBase58());
    assert.equal(tweetAccount.topic, '')
    assert.equal(tweetAccount.content, 'Any topic is allowed');
    assert.ok(tweetAccount.timestamp);
  })

  it('can send another tweet from a different author', async () => {
    // Generate another user and airdrop them somr SOL
    const otherUser = anchor.web3.Keypair.generate();

    // Request airdrop
    const signature = await program.provider.connection.requestAirdrop(otherUser.publicKey, 1_000_000_000);
    const latestBlockhash = await program.provider.connection.getLatestBlockhash();
    await program.provider.connection.confirmTransaction({
      signature: signature,
      blockhash: latestBlockhash.blockhash,
      lastValidBlockHeight: latestBlockhash.lastValidBlockHeight
    });

    // Call the "SendTweet" instruction on behalf of this new user
    const tweet = anchor.web3.Keypair.generate();

    await program.methods
      .sendTweet('sports', 'Messi is the GOAT')
      .accounts({
        tweet: tweet.publicKey,
        author: otherUser.publicKey,
      })
      .signers([otherUser, tweet])
      .rpc()

    // Fetch the account of the new tweet
    const tweetAccount = await program.account.tweet.fetch(tweet.publicKey)

    // Ensure the new tweet has the right data
    assert.equal(tweetAccount.author.toBase58(), otherUser.publicKey.toBase58());
    assert.equal(tweetAccount.topic, 'sports');
    assert.equal(tweetAccount.content, 'Messi is the GOAT');
    assert.ok(tweetAccount.timestamp);
  })

  it('cannot provide a topic with more than 50 characters', async () => {

    try {
      const tweet = anchor.web3.Keypair.generate();
      const topicWith51Characters = 'x'.repeat(51);

      await program.methods
        .sendTweet(topicWith51Characters, 'Am i right?')
        .accounts({
          tweet: tweet.publicKey,
          author: program.provider.wallet?.publicKey
        })
        .signers([tweet])
        .rpc()
    } catch (error: any) {
      // Handle AnchorError properly
      assert.equal(error.error.errorMessage, 'The provided topic should be 50 characters long maximum.');
      return;
    }

    assert.fail('The instruction should have failed with a 51-character topic')

  })

  it('cannot provide a content with more than 280 characters', async () => {

    try {
      const tweet = anchor.web3.Keypair.generate();
      const contentWith281Characters = 'x'.repeat(281);

      await program.methods
        .sendTweet('sports', contentWith281Characters)
        .accounts({
          tweet: tweet.publicKey,
          author: program.provider.wallet?.publicKey
        })
        .signers([tweet])
        .rpc()
    } catch (error: any) {
      // Handle AnchorError properly
      assert.equal(error.error.errorMessage, 'The provided content should be 280 characters long maximum.');
      return;
    }

    assert.fail('The instruction should have failed with a 281-character content')

  })

  it('can fetch all tweets', async () => {
    const tweetAccounts = await program.account.tweet.all();
    assert.equal(tweetAccounts.length, 3)
  })

  it('can filter tweets by author', async () => {
    const authorPublicKey = program.provider.wallet?.publicKey
    const tweetAccounts = await program.account.tweet.all([
      {
        memcmp: {
          offset: 8, // Discriminator
          bytes: authorPublicKey!.toBase58()
        }
      }
    ]);

    assert.equal(tweetAccounts.length, 2)
    assert.ok(tweetAccounts.every(tweetAccount => {
      return tweetAccount.account.author.toBase58() === authorPublicKey?.toBase58()
    }))
  })

  it('can filter tweets by topics', async () => {
    const tweetAccounts = await program.account.tweet.all([
      {
        memcmp: {
          offset: 8 + // Discriminator
                  32 + // Author public key
                  8 + // Timestamp
                  4, // Topic string prefix
          bytes: bs58.encode(Buffer.from('music')) 
        }
      }
    ])

    assert.equal(tweetAccounts.length, 1)
    assert.ok(tweetAccounts.every(tweetAccount => {
      return tweetAccount.account.topic === 'music'
    }))
  })
})
