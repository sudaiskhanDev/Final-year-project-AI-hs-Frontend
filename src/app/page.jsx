import NavBar from '@/components/Landing Page/NavBar'
import HeroSection from '@/components/Landing Page/HeroSection'
import React from 'react'
import About from '@/components/Landing Page/About'
import Testing from '@/components/Landing Page/Testing'
import RecommendedJobs from '@/components/Landing Page/RecommendedJobs'

const page = () => {
  return (
    <>
    <NavBar />
    <HeroSection />
    <RecommendedJobs />
    <About />
    <Testing />
    </>
  )
}

export default page