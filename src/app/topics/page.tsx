"use client"
import Sidebar from '@/components/Sidebar'
import React from 'react'

const Topics = () => {
  return (
    <div className='flex min-h-screen'>
      
      {/* Sidebar - Fixed width máximo 300px */}
      <div className='w-[300px] flex-shrink-0'>
        <Sidebar/>
      </div>
      
      {/* Main Content - Ocupa el resto del espacio */}
      <main className='flex-1 bg-gray-50 p-6'>
        Topics
      </main>
    </div>
  )
}

export default Topics