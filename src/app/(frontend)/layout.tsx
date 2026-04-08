import React from 'react'
import './styles.css'

export const metadata = {
  description:
    'This is the main portal for all the tasks of Its All Greek To Me Tours, associates.',
  title: 'My Portal - Its All Greek To Me Tours',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
