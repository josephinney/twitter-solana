"use client"

import React, { FormEvent, useEffect } from 'react'
import { useState } from 'react';
import { SendTweet, TweetWithPublicKey } from '@/types';
import Sidebar from "@/components/Sidebar"
import TweetCard from '@/components/TweetCard';
import { useConnection } from '@solana/wallet-adapter-react';
import { useSendTweet } from '@/hooks/useSendTweet';

const Home = () => {

  const [isFetchingTweets, setIsFetchingTweets] = useState(false)
  const [isFetchingSpecificTweets, setIsFetchingSpecificTweets] = useState(false)
  const [isSendingTweet, setIsSendingTweet] = useState(false)
  const [tweetData, setTweetData] = useState<SendTweet>({
    topic: '',
    content: ''
  })

  const [tweet, setTweet] = useState<TweetWithPublicKey | undefined>()

  const {connection} = useConnection()

  const { sendTweet } = useSendTweet()

  useEffect(() => {
    connection.getSlot().then(s => console.log('slot local:', s)) 
  }, [connection])

  useEffect(() => {
    handletFecthSpecificTweets()
  }, [])

  const handletFecthTweets = async () => {
    setIsFetchingTweets(true)

    try {
      const responseTweets = await fetch(`/api/fetch-tweets`)
      const data = await responseTweets.json()
      setIsFetchingTweets(false)
      return data
    } catch (error) {
      throw error
    }
  }

  const handletFecthSpecificTweets = async () => {
    const publickKey = "Fhb6DkuY6hQxFGgboZwu2U4aVN3ngYS3a5ZPiougrxbC";
    setIsFetchingSpecificTweets(true)

    try {
      const response = await fetch(`/api/fetch-tweets/${publickKey}`)
      const data = await response.json()
      console.log("Original: ", response)
      console.log("data: ", data.data)
      setIsFetchingSpecificTweets(false)
      if (data) setTweet(data.data)
    } catch (error) {
      throw error
    }
  }

  const handleSendTweet = async (e: FormEvent) => {
    e.preventDefault()
    setIsSendingTweet(true)

    try {
      const response = await sendTweet(tweetData.topic, tweetData.content)
      if (response) {
        alert("Tweet Sent Correctly")
      }
      // Limpiar el formulario después de enviar
      setTweetData({
        topic: '',
        content: ''
      })

    } catch (error) {
      console.error('Error sending tweet:', error)
      throw error
    } finally {
      setIsSendingTweet(false)
    }
  }



  return (
    <div className='flex min-h-screen'>
      {/* Sidebar - Fixed width máximo 300px */}
      <div className='w-[300px] flex-shrink-0'>
        <Sidebar />
      </div>

      {/* Main Content - Ocupa el resto del espacio */}
      <main className='flex-1 p-6 bg-gray-50'>
        <div className='max-w-4xl mx-auto'>
          <h2 className='text-3xl font-bold mb-6 text-gray-800'>Home</h2>

          <div className='space-y-4 mb-8'>
            <button
              className='w-full sm:w-auto border p-3 rounded-md bg-blue-500 text-white font-bold disabled:cursor-not-allowed disabled:opacity-50 hover:bg-blue-600 transition-colors'
              onClick={handletFecthTweets}
              disabled={isFetchingTweets}
            >
              {isFetchingTweets ? 'Loading...' : 'Get Tweets'}
            </button>

            <button
              className='w-full sm:w-auto border p-3 rounded-md bg-green-500 text-white font-bold disabled:cursor-not-allowed disabled:opacity-50 hover:bg-green-600 transition-colors ml-0 sm:ml-4'
              onClick={handletFecthSpecificTweets}
              disabled={isFetchingSpecificTweets}
            >
              {isFetchingSpecificTweets ? 'Loading...' : 'Get Specific Tweets'}
            </button>
          </div>

          <div className='bg-white rounded-lg shadow-md p-6'>
            <h3 className='text-xl font-semibold mb-4 text-gray-800'>Send Tweet</h3>

            <form className='space-y-4' onSubmit={handleSendTweet}>
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  Topic
                </label>
                <input
                  type='text'
                  value={tweetData.topic}
                  onChange={e => setTweetData(prev => ({
                    ...prev,
                    topic: e.target.value
                  }))}
                  className='w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='Enter topic...'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  Content
                </label>
                <textarea
                  value={tweetData.content}
                  onChange={e => setTweetData(prev => ({
                    ...prev,
                    content: e.target.value
                  }))}
                  className='w-full border border-gray-300 rounded-md px-3 py-2 h-32 resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='What is on your mind?'
                />
              </div>

              <button
                type='submit'
                className='w-full sm:w-auto bg-blue-800 text-white font-bold py-2 px-6 rounded-md disabled:cursor-not-allowed disabled:opacity-50 hover:bg-blue-900 transition-colors'
                disabled={isSendingTweet}
              >
                {isSendingTweet ? 'Sending...' : 'Send Tweet'}
              </button>
            </form>
          </div>

          {/* Solo mostramos TweetCard si 'tweet' tiene un valor */}
          <div className='mt-8'>
            <h3 className='text-2xl font-bold mb-4 text-gray-800'>Specific Tweet</h3>
            {isFetchingSpecificTweets ? (
              <p>Loading tweet...</p>
            ) : tweet ? (
              <TweetCard tweet={tweet} />
            ) : (
              <p>No tweet found.</p>
            )}
          </div>
        </div>
      </main>


    </div>
  )
}

export default Home