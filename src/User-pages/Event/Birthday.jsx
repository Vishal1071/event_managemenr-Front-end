import React from 'react'
import './Event.css'
import CategoryEvents from './CategoryEvents'
function Birthday() {
  return (
    <>
    <div className='wedding'>
        <div className="wedding-img">
        <img src="https://oryzae-celebrations.com/wp-content/uploads/DSC03391.jpg" alt="" width={"100%"} height={"700rem"} />
        </div>

        <div className="birth-img">
            <div className="birth-text">
            <h2>FEW WORDS ABOUT</h2>
            <h1>Birthday Party Planner</h1>
            <h3>Celebrate eventful birthday’s without any hassle</h3>
            <p>A birthday is more than just a date — it marks the beginning of your life’s journey and deserves to be celebrated in the most memorable way. Whether it’s your child’s fifth birthday or a milestone 10th birthday, we at ARTCORE ensure your special day becomes a cherished memory for you and your loved ones.</p>
            <p>As expert Birthday Event Organisers and a trusted Birthday Party Planner in Ahmedabad, we handle everything from start to finish. From theme selection, personalized invitations, vibrant decorations, delicious catering, interactive photo booths, to exciting games and entertainment — we take care of every detail to make your birthday party a seamless celebration.</p>
            <p>Our goal is simple — let you enjoy your party without worrying about the arrangements. So, whether you're looking for a Fifth Birthday Party Planner in Ahmedabad or a professional 10th Birthday Party Planner in Ahmedabad, ARTCORE is your one-stop solution.</p>
            <p>Enjoy a joyful mix of dance, fun, food, and laughter — all in one place, at the most affordable prices. Let your family celebrate the best moments while we handle the rest!</p>
            </div>
        </div>

         <div className="bachelor-party">
         <div className="bachelor-img ing">
          <img src="https://artcoreevent.com/wp-content/uploads/2025/06/hand-painted-watercolor-animals-birthday-invitation-template.png" width={"80%"} alt="" />
        </div>

        <div className="bachelor-text">
          <h1>Invitation Card</h1>
          <p>Send invitations to your friends and families faster and at reasonable prices as we design and print your invitation cards based on your selection. To make the birthday party management easier, we print invitation cards in various themes, styles and designs.</p>
          <button>Know More</button>
        </div>
      </div>

      <CategoryEvents category="birthday" heading="Upcoming Birthday Events" />
    </div>
    </>
  )
}

export default Birthday
