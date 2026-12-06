import Navbar from "./Navbar"
import Banner from "./Banner"
import About from "./About"
import Features from "./Features"
import SolutionsInAction from "./SolutionsInAction"
import Technology from "./Technology"
import Benefits from "./Benefits"
import CaseUse from "./CaseUse"
import Contact from "./Contact"
import Footer from "./Footer"
import "./home.css"
const ClinTechnologiesLanding = () => {
  return (
    <div className="font-[Inter] text-[#f8fafc] bg-[#0f172a] overflow-x-hidden">
      <Navbar />
      <Banner />
      <div className="relative mt-0 bg-[#0f172a] z-5">
        <div className="h-[60px] w-full"></div>
        <About />
        <Features />
        <SolutionsInAction />
        <Technology />
        <Benefits />
        <CaseUse />
        <Contact />
      </div>
      <Footer />
    </div>
  )
}

export default ClinTechnologiesLanding
