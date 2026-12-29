import React from 'react'
import { useStore } from '../store'
import { IsolatedText } from './ui'

export default function AnnouncementBar() {
  const { state } = useStore()
  const text = state.announcement[state.lang] || state.announcement.fr
  return (
    <div className="bg-charcoal text-ivory text-[11px] sm:text-xs tracking-wide">
      <div className="no-scrollbar overflow-x-auto whitespace-nowrap text-center px-4 py-2 font-sans">
        <IsolatedText>{text}</IsolatedText>
      </div>
    </div>
  )
}
