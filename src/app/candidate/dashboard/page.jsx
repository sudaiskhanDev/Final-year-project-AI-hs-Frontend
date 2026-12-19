import Experience from '@/components/Candidate/Experience'
import Languages from '@/components/Candidate/Languages'
import Profile from '@/components/Candidate/Profile'
import Qqualifications from '@/components/Candidate/Qqualifications'
import Resumes from '@/components/Candidate/Resumes'
import Skills from '@/components/Candidate/Skills'
import React from 'react'

const page = () => {
  return (
    <>
    <Profile />
    <Resumes />
    <Skills />
    <Experience />
    <Languages  />
    <Qqualifications />
    </>
  )
}

export default page