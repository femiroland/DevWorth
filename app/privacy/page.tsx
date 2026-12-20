export const metadata={title:"Privacy · DevWorth"};
const S=({h,children}:{h:string;children:React.ReactNode})=>(<section className="mt-8"><h2 className="text-lg font-medium">{h}</h2><p className="mt-2 text-white/60">{children}</p></section>);
export default function P(){return(<div className="max-w-2xl pt-6"><h1 className="text-3xl font-semibold">Privacy</h1>
 <S h="No accounts">DevWorth never asks you to sign in, connect a wallet, or authorize GitHub. Calculating, sharing, and downloading a card never need an email.</S>
 <S h="What we read">Only public GitHub data and public website responses for the profile, repository, or site you enter. Results are cached for about an hour.</S>
 <S h="The optional email list">If you opt in, we store three things: your email address, the time you consented, and your subscription status. You must tick an unchecked box, then confirm through a link we email you. Every email includes an unsubscribe link. Unsubscribing keeps only the address and status so we don’t email you again.</S>
 <S h="Your list data">Subscriber data is private. We don’t sell it or transfer it without appropriate consent and a lawful basis. It is held with our database and email delivery providers, which process it on our behalf.</S>
 <S h="Estimates">Every dollar figure is an illustrative estimate, not a verified market or sale price.</S>
 <S h="Contact">Questions or deletion requests: reply to any DevWorth email.</S></div>)}
