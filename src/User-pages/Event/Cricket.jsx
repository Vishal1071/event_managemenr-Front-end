import './Event.css'
import CategoryEvents from './CategoryEvents'

function Cricket() {
    return (
        <div className='wedding'>
            <div className="wedding-img">
                <img
                    src="https://gujaratcricketassociation.com/wp-content/uploads/2021/01/motera-stadium.jpg"
                    alt="Cricket Stadium"
                    width={"100%"}
                    height={"700rem"}
                />
            </div>

            <div className="wediing-text">
                <h2>FEW WORDS ABOUT</h2>
                <div className="wed-im">
                    <h1>Cricket Event Planner</h1>
                </div>

                <h1 className='h1'>_________________</h1>
                <div className="wedd-text">
                    <p><b>Your Trusted Cricket Tournament & Match Management Partner</b></p><br />
                    <p>Cricket is more than a sport — it brings communities, fans, and teams together with unmatched energy and excitement. From thrilling local box-cricket leagues and corporate tournaments to grand stadium matches, every detail counts toward delivering an unforgettable game day experience.</p><br />
                    <p>At HARMONI Event Management, we handle complete end-to-end cricket event planning including venue and pitch coordination, team scheduling, live score displays, sound systems, commentary setup, seating arrangements, hospitality, and crowd management.</p><br />
                    <p>Whether you are organizing a corporate cup, society premier league, or public championship match, our experienced crew ensures seamless execution from the toss to the trophy presentation.</p>
                </div>

                <button>Organize a Cricket Event</button>
            </div>

            <div className="bachelor-party">
                <div className="bachelor-img ing">
                    <img
                        src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRBeZQsBFt_fxaMYN6ktKFG9psYkD1jVXgsw&s"
                        width={"80%"}
                        alt="Cricket Tournament"
                    />
                </div>

                <div className="bachelor-text">
                    <h1>Tournaments & Leagues</h1>
                    <p>From knockout weekends to full-season premier leagues, we manage registrations, match fixtures, umpiring coordination, sponsor branding, and prize ceremonies so players and spectators enjoy every over.</p>
                    <button>Know More</button>
                </div>
            </div>

            <CategoryEvents category="cricket" heading="Upcoming Cricket Events" />
        </div>
    )
}

export default Cricket
