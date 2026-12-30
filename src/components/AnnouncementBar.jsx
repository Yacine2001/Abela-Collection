import React, { useState } from 'react'
import { useStore } from '../store'
import { ANNOUNCEMENT_TEXT } from '../i18n'
import { IsolatedText } from './ui'

export default function AnnouncementBar() {
  const { state } = useStore()
  const lang = state.lang
  const isAr = lang === 'ar'
  const [paused, setPaused] = useState(false)
  const text = state.announcement?.[lang] || ANNOUNCEMENT_TEXT[lang] || ANNOUNCEMENT_TEXT.fr
  const groupDirection = isAr ? 'rtl' : 'ltr'
  const pause = () => setPaused(true)
  const resume = () => setPaused(false)

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="announcement-marquee-wrap overflow-hidden bg-charcoal text-ivory text-[11px] sm:text-xs tracking-wide"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onTouchStart={pause}
      onTouchEnd={resume}
      onTouchCancel={resume}
    >
      <div className="overflow-hidden whitespace-nowrap py-2 font-sans">
        <div dir="ltr" className="overflow-hidden">
          <div
            className="announcement-marquee flex w-max shrink-0 hover:[animation-play-state:paused] active:[animation-play-state:paused]"
            style={paused ? { animationPlayState: 'paused' } : undefined}
          >
            <div dir={groupDirection} className="w-max flex shrink-0 items-center px-4">
              <IsolatedText>{text}</IsolatedText>
            </div>
            <div aria-hidden="true" dir={groupDirection} className="w-max flex shrink-0 items-center px-4">
              <IsolatedText>{text}</IsolatedText>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
