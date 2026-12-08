import { Cake, Gift, Heart, Sparkles } from 'lucide-react'
import { SlideUp, StaggerContainer, StaggerItem } from './motion/Reveal'

// Claims kept to what the bakery visibly offers (eggless range and celebration cakes appear on its Instagram).
const reasons = [
  { icon: Sparkles, title: 'A rich chocolate experience', text: 'Deep, indulgent flavour in every brownie, with the texture brownie lovers look for.' },
  { icon: Heart, title: 'Eggless options', text: 'Many of our cakes can be made eggless, so everyone at the table can enjoy a slice.' },
  { icon: Cake, title: 'Made for celebrations', text: 'Birthdays, anniversaries and weddings: tell us the occasion and we will bake around it.' },
  { icon: Gift, title: 'Memorable gifting', text: 'Boxed treats that make a thoughtful gift for family, friends and colleagues.' },
]

export default function WhyChooseUs() {
  return (
    <section className="section section--cream" aria-labelledby="why-title">
      <div className="container">
        <SlideUp className="section-head section-head--center">
          <p className="eyebrow">Why Brownie Bakers</p>
          <h2 id="why-title" className="display-2">Baked for the moments that matter</h2>
        </SlideUp>
        <StaggerContainer as="ul" className="why-grid">
          {reasons.map(({ icon: Icon, title, text }) => (
            <StaggerItem as="li" key={title} className="why">
              <span className="why__icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
              <h3 className="why__title">{title}</h3>
              <p>{text}</p>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  )
}
