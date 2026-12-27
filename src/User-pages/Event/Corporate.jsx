import React from 'react'
import './Event.css'
import CategoryEvents from './CategoryEvents'

function Corporate() {
    return (
        <>
            <div className='wedding'>

                <div className="wedding-img">
                    <img src="https://d1jhy9q0556ci9.cloudfront.net/wp-content/uploads/2018/11/riverwind-meet-corporate-events-main-1200x675.jpg" alt="" width={"100%"} />
                </div>

                <div className="wediing-text">

                    <h2>FEW WORDS ABOUT</h2>
                    <div className="wed-im">
                        <h1>Corporate Event Planner</h1>
                    </div>

                    <h1 className='h1'>_________________</h1>
                    <div className="wedd-text">
                        <p><b>Ensuring a Complete Corporate Event Management</b></p><br />

                        <p>Corporate events are an essential part of a business and organizing regular events like Conferences, Seminars, Annual Award functions, Team Building activities etc is necessary to fill your employees and guests with excitement and enthusiasm.</p><br />

                        <p>We at ARTCORE are one of the top event management companies in India. Originally based in Ahmedabad, we help businesses and enterprises to arrange an ultimate get together with our various corporate event management services.
                        </p><br />

                        <p>While doing this, we ensure all assistance to companies, and businesses including technical assistance, theme selection, sound system management, and all essentials required to make any event a success.</p>
                    </div>

                    <button>Get free consultation for your next event</button>
                </div>

                <div className="bachelor-party">
                    <div className="bachelor-img ing">
                        <img src="https://content.jdmagicbox.com/comp/service_catalogue/exhibition-stall-designer-079pxx79.xx79.211118150155.h9z7-n71qyjx.jpg" width={"80%"} alt="" />
                    </div>

                    <div className="bachelor-text">
                        <h1>Exhibitions</h1>
                        <p>An exhibition is the one way to highlight the ideas/sculptor/selection of Items/art piece or other products. Every exhibition has its unique proposition & theme, based on the concept of the exhibition. Indoor exhibition, Outdoor exhibition, Theme Pavilion, Dome exhibition. Aa a corporate event planner we help you.</p>
                        <button>Know More</button>
                    </div>
                </div>

                <CategoryEvents category="corporate" heading="Upcoming Corporate Events" />
            </div>
        </>
    )
}

export default Corporate
