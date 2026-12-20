import Search from "@/components/Search";import Slabs from "@/components/Slabs";import EmailForm from "@/components/EmailForm";
export default function Home(){return(<>
 <section className="flex flex-col items-center pt-8 text-center sm:pt-14">
  <Slabs/>
  <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">What’s your GitHub profile worth?</h1>
  <p className="mt-4 max-w-xl text-lg text-white/60">Explore the estimated value of your GitHub profile, repositories, and websites.</p>
  <div className="mt-9 flex w-full justify-center"><Search/></div>
 </section>
 <section className="mx-auto mt-24 max-w-2xl" aria-labelledby="how">
  <h2 id="how" className="text-xl font-medium">How the estimate works</h2>
  <p className="mt-3 text-white/60">Each original repository is valued from its stars, forks, and watchers, then scaled by how recently it was pushed. Forks and archived repositories are excluded. Followers add a small audience value. The formula is deterministic, so the same data always gives the same number.</p>
 </section><EmailForm/></>)}
