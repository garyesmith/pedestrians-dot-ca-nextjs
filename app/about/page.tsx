
export default async function AboutPage() {
    
    return (
        <>
            <h1 className="font-heading font-semibold text-2xl sm:text-3xl mt-2 mb-9">About this Website</h1>

            <p className="font-body text-base my-4">This website monitors breaking news stories about pedestrian-involved collisions in Ontario, Canada. Using a combination of automation and human moderation, each collision is geocoded and mapped, then tagged with attributes that describe the collision location, date, time, and number of pedestrians injured or killed.</p>

            <p className="font-body text-base my-4"><img src="/about6.jpg" alt="A busy Toronto corner with pedestrians and streetcars" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-right sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />The up-to-date pedestrian collision data is also free to download in <a className="text-sky-700 hover:!underline" href="/data/geojson">GeoJSON</a>, <a className="text-sky-700 hover:!underline" href="/data/shapefile">ESRI Shapefile</a>, and <a className="text-sky-700 hover:!underline" href="/data/csv">CSV</a> formats.</p>

            <p className="font-body text-base my-4">This website is maintained by Gary Smith. I’m a <a className="text-sky-700 hover:!underline" href="https://www.garysmith.ca" target="_blank"  rel="noopener noreferrer">web developer</a> living in Toronto, and I'm also studying <a className="text-sky-700 hover:!underline" href="https://continuing.torontomu.ca/public/category/courseCategoryCertificateProfile.do?method=load&certificateId=170501" target="_blank"  rel="noopener noreferrer">Geographic Information Systems</a> part time at Toronto Metropolitan University.</p>

            <p className="font-body text-base my-4">If you have any feedback about this site, or if you would like to help improve or expand its scope, please drop me an email at <a className="text-sky-700 hover:!underline" href="mailto:garyesmith@gmail.com">garyesmith@gmail.com</a>.</p>

            <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1">Don’t governments and the police track this?</h3>

            <p className="font-body text-base my-4">Of course. The Ontario government compiles and releases statistics about traffic collisions, releasing <a className="text-sky-700 hover:!underline" href="https://www.ontario.ca/document/ontario-road-safety-annual-reports-orsar" target="_blank"  rel="noopener noreferrer">Ontario Road Safety Annual Reports</a> (ORSARs) every year. Individual police departments also release statistics in various formats.</p>

            <p className="font-body text-base my-4">However, there is a long delay between the incidents and the release of the government data. For example, as of August 2026, the most most recent ORSAR available describes incidents from 2022. These reports mix pedestrian-related data with many other types of statistics, and they do not reflect more recent trends. </p>

            <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1">How accurate is the data on this website?</h3>

            <p className="font-body text-base my-4">It is as accurate as possible, given the methodology. However, breaking news reports often include errors or missing information, and these may be propogated in the data here. The source data is only a snapshot, and any corrections or changes (such as an injured pedestrian later dying) may not be reflected in the data here. Human error can occur at any phase of the data collection. In the aggregate, however, this data should be accurate enough for useful analysis.</p>

             <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1">What about cyclists, scooter riders, and others?</h3>

            <p className="font-body text-base my-4">Every type of road user has unique risks and concerns, but this website is limited to tracking collisions with pedestrians. Here, that means those who are specifically described as pedestrians in news reports, or who are described as not operating a vehicle of any type when involved in a collision. The only exception is users of mobility scooters, who are classified similar to wheelchair users and are therefore considered pedestrians under Ontario law.</p>


            <h1 className="font-heading font-semibold text-2xl sm:text-3xl mt-12 mb-4">About Pedestrian Safety</h1>

            <p className="font-body text-base my-4"><img src="/about2.jpg" alt="A photo of a pedestrian crosswalk in Toronto" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-right sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />It is often said that pedestrians are the most vulnerable road users, lacking the protection of helmets, seatbelts, airbags, and steel frames. The most recent Ontario road safety report shows that over 100 pedestrians were killed in vehicle collisions in 2022, and over 3,000 more were injured.</p>

            <p className="font-body text-base my-4">Even collisions at relatively low speeds may kill or seriously injure a person. Travelling at 50 km/h, the default speed limit for Ontario cities and towns, a vehicle driver has an 85% chance of killing any person they strike.</p>

            <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1 clear-both">Isn’t road safety a shared responsibility?</h3>

            <p className="font-body text-base my-4">Yes, but the responsibility and risks are not shared equally. Pedestrians do need to make sensible choices to protect themselves from harm. But it worth considering that most road infrastructure, and many of our traffic regulations, have been created for the benefit and convenience of drivers. Pedestrians have historically been afterthoughts in urban planning, in some cases considered a mere 'impedance' by urban planners rather than legitimate road users.</p>

            <p className="font-body text-base my-4"><img src="/about3.jpg" alt="A photo of a pedestrian crosswalk in Toronto" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-left sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />In Ontario’s 2022 road safety report, the majority of pedestrians injured or killed in intersections had the “right of way,” meaning they had obeyed all signals and laws when entering the street. That same year, 11 pedestrians were killed and 183 were injured while walking or standing on sidewalks. Simply obeying traffic rules does not guarantee safety for pedestrians.</p>

            <p className="font-body text-base my-4">The legal infraction deemed “jaywalking” dates back barely a century: when cars first appeared on public streets, collisions were primarily blamed on drivers. Only after intensive lobbying by car manufactures, and growing car ownership rates, did the blame gradually shift to pedestrians. There is no specific law known as jaywalking in Ontario; instead, a mix of regulations dictate when and where it is permissible to cross mid-block, and these rules vary between cities and municipalities.</p>
            
            <p className="font-body text-base my-4">Often, traffic rules implicitly favour drivers. In much of North America right turns on red lights were legalized in the 1970s as a temporary measure to save gasoline during an oil crisis. The practice became permanent, despite the fact that it creates enormous danger for pedestrians as drivers look left for a “gap” in traffic and then accelerate to the right, not always realizing when light cycles have changed. Attempts to have right-turn-on-red laws rescinded have mostly failed, in part because concerns about traffic congestion have been deemed more important than the safety risks to pedestrians.</p>

            <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1">Infrastructure and traffic enforcement</h3>

            <p className="font-body text-base my-4">Traffic infrastructure often forces pedestrians to make dangerous decisions. Infrastructure is often inadequate for the needs of pedestrians, with crosswalks placed unreasonably far apart, interminably long light cycles, faded paint lines, and “beg buttons” that do not work reliably.</p>

            <p className="font-body text-base my-4"><img src="/about5.jpg" alt="A photo of a closed sidewalk in Toronto" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-right sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />Traffic light cycles provide pre-calculated amounts of time for every pedestrian to cross, whether they are young, old, able-bodied, or disabled. The time provided does not consider if the crosswalk is icy, or if large puddles need to be navigated. Illegally parked cars, delivery trucks, signage, trash, and road construction often block sidewalks without warning, leaving pedestrians to improvise their routes and balance safety with the need to get to their destination on time.</p>

            <p className="font-body text-base my-4">Meanwhile, so-called minor driver infractions such as speeding, rolling stop signs, blocking crosswalks, or making turns without looking for pedestrians are rarely enforced strictly. Many people see traffic enforcement as a waste of police resouces or a simple "cash grab" despite the fact that far more Canadians are killed by drivers each year than by violent criminals wielding guns or knives.</p>
        
            <p className="font-body text-base my-4">Hundreds of thousands of charges against Ontario drivers were withdrawn in 2025 due to traffic court backlogs. In Toronto, automated speed cameras were repeatedly vandalized before being banned altogether by the Ontario government in October of 2025. By May of 2026, Toronto speeding incidents had increased 200%.</p>

            <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1">Vehicle design factors</h3>

            <p className="font-body text-base my-4">In recent decades, personal vehicles have continued to grow in both size and weight, a practice sometimes known as “carspreading”. This is due to a combination of factors, including:</p>
            
            <ul className="list-disc pl-6">
                <li className="font-body text-base my-4">marketing that portrays large and tall vehicles as more aggressive and masculine</li>
                <li className="font-body text-base my-4">an "arms race" of well-meaning buyers seeking personal safety inside larger vehicles</li>
                <li className="font-body text-base my-4">the electrification of vehicles through the addition of very heavy batteries</li>
                <li className="font-body text-base my-4">the exclusion of SUVS from the strictest levels of environmental regulation in the US</li>
            </ul>

            <p className="font-body text-base my-4">One consequence of this trend is an increase in danger to pedestrians, with taller front-ends on cars alone potentially causing hundreds of additional pedestrian deaths in the US compared to traditional lower hoods. Canadian automotive designs and safety standards largely mirror those in the US.</p>


            <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1">Insurance concerns</h3>

            <p className="font-body text-base my-4">Those who survive pedestrian collisions often have life-changing injuries that lead to physical disability and economic hardship. To make matters worse, car-free pedestrians cannot purchase collision insurance to preemptively protect themselves. If pedestrians are also car owners they may be covered by their own auto insurance, but otherwise they will be at the mercy of the driver’s insurance status, or a government claims fund if a hit-and-run driver cannot be identified.</p>
            <p className="font-body text-base my-4">Recent changes to driver insurance laws in Ontario may help save drivers money while offloading more risk to pedestrians and hit-and-run victims.</p>

            <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1">"Just buy a car...!"</h3>

            <p className="font-body text-base my-4">Not everybody can drive, or wants to. Some people are not physically able to drive, and some find it very stressful. Many new apartments and condominiums do not provide sufficient parking for all residents.</p>
            
            <p className="font-body text-base my-4">Cars are also much more expensive than they were a few decades ago, with the average cost of car ownership in Canada now exceeding $1,300 per month when a lease, insurance, gasoline, maintenance, and parking are considered. Some people simply prefer to put that money towards other things.</p>

            <p className="font-body text-base my-4">Besides, everyone already agrees there are too many cars, and there is too much traffic congestion. Every person walking (or riding a bike, or taking public transit) is one less person taking up space in a lane with a personal vehicle. Everyone, including car owners, benefits when people don't feel compelled to make every trip inside a motorized vehicle, even if they own one.</p>

            <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1">How can this website help?</h3>

            <p className="font-body text-base my-4">On its own, it probably can't. But knowledge is power, and the more data we have, the better we can determine what changes might be most effective at reducing pedestrian collisions.</p>
            
            <p className="font-body text-base my-4"><img src="/about1.jpg" alt="A photo of a pedestrian crosswalk in Toronto" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-right sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />The goal of this site is to continue tracking and compiling data over time, to create an additional repository of data that can be used for GIS analysis of many types. For example, a robust pedestrian collision data set could be used to compare collision rates across time and space, to find patterns in the locations where most collisions most often occur, or to correlate population density with the risk of pedestrian collisions, among other analyses.</p>

            <p className="font-body text-base my-4">Change is possible. A global perspective shows that pedestrian collisions are not simply “accidents” or isolated mistakes, but are instead a result of the collective choices we make as a society. Pedestrian fatality rates in Europe are far lower than in North America, due to different traffic laws, infrastructure designs, and vehicle regulations. Some of what works there could also work in North America.</p>
            
            <p className="font-body text-base my-4">Initiatives such as <a className="text-sky-700 hover:!underline" href="https://visionzeronetwork.org/" target="_blank"  rel="noopener noreferrer">Vision Zero</a> have proved effective in places where they have been rigorously implemented. Advocacy groups like <a className="text-sky-700 hover:!underline" href="https://www.walktoronto.ca/about/" target="_blank"  rel="noopener noreferrer">Walk Toronto</a> continue to push for positive change. Initiatives to <a className="text-sky-700 hover:!underline" href="aHJvbWUyBggAEEUYOdIBCDM0MjBqMGo0qAIAsAIB&sourceid=chrome&source=chrome.ob&ie=UTF-https://www.cp24.com/politics/toronto-city-hall/2026/07/11/toronto-is-looking-to-have-more-pedestrian-friendly-streets-what-could-that-look-like/" target="_blank"  rel="noopener noreferrer">pedestrianize</a> busy city streets and make them accessible to non-drivers are also helping to slowly challenge the idea that public streets are only for those in cars.</p>

            <p className="font-body text-base my-4">Everyone is a pedestrian sometimes: and even the most dedicated driver magically transforms into a pedestrian when they park and exit their vehicle. Streets that are safer for pedestrians are safer for everyone.</p>

            <hr className="mt-8 mb-2" />

            <h3 className="font-heading font-semibold text-lg sm:text-xl mt-8 mb-1">Sources and Additional reading</h3>

            <p className="font-body text-base my-4">Ontario Ministry of Transportation. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.ontario.ca/document/ontario-road-safety-annual-report-2022" target="_blank" rel="noopener noreferrer">Ontario Road Safety Annual Report 2022.</a> Table 2.14: "Apparent Pedestrian Action by Severity of Injury." 2026.</p>

            <p className="font-body text-base my-4">Lewis, Aidan. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.bbc.com/news/magazine-26073797" target="_blank" rel="noopener noreferrer">Jaywalking: How the Car Industry Outlawed Crossing the Road.</a> BBC News. 2014.</p>

            <p className="font-body text-base my-4">Canadian Association of Road Safety Professionals (CARSP). <a className="text-sky-700 font-semibold hover:!underline" href="https://carsp.ca/en/news/rethinking-rtor/" target="_blank" rel="noopener noreferrer">Rethinking Right Turn on Red (RTOR).</a> 2020.</p>

            <p className="font-body text-base my-4">Toronto Star. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.thestar.com/news/gta/140-000-fewer-speeding-charges-how-toronto-police-traffic-tickets-fell-by-two-thirds-even/article_81768e9d-679e-5cc9-b2f0-3ed8034bd579.html" target="_blank" rel="noopener noreferrer">140,000 Fewer Speeding Charges: How Toronto Police Traffic Tickets Fell by Two-Thirds, Even as Deaths Spiked.</a> 2019.</p>

            <p className="font-body text-base my-4">CTV News. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.ctvnews.ca/canada/article/ontario-system-in-shambles-as-prosecutors-withdraw-huge-numbers-of-charges-against-drivers/" target="_blank" rel="noopener noreferrer">Thousands of Charges Against Drivers Withdrawn in Ontario as Critics Decry System in 'Shambles'.</a> 2025.</p>

            <p className="font-body text-base my-4">CBC News. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.cbc.ca/news/canada/toronto/all-of-toronto-s-speed-cameras-are-gone-how-did-we-get-to-this-point-9.6995207" target="_blank" rel="noopener noreferrer">All of Toronto's Speed Cameras Are Gone. How Did We Get to This Point?</a> 2025.</p>

            <p className="font-body text-base my-4">CTV News Toronto. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.ctvnews.ca/toronto/article/speeding-on-this-toronto-street-up-more-than-200-following-speed-camera-removal-data/" target="_blank" rel="noopener noreferrer">Speeding on This Toronto Street Up More Than 200% Following Speed Camera Removal: Data.</a> 2026.</p>

            <p className="font-body text-base my-4">Transport &amp; Environment. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.transportenvironment.org/articles/ever-bigger-car-size-at-a-crossroads" target="_blank" rel="noopener noreferrer">Ever-Bigger? Car Size at a Crossroads.</a> 2026.</p>

            <p className="font-body text-base my-4">Car and Driver. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.caranddriver.com/news/a71663782/study-vehicle-hood-height-pedestrian-safety/" target="_blank" rel="noopener noreferrer">New Study Shows That Tall Hoods Cause Hundreds of Deaths Per Year.</a> 2026.</p>

            <p className="font-body text-base my-4">CTV News Toronto. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.ctvnews.ca/toronto/article/some-people-injured-in-hit-and-runs-have-benefits-slashed-under-new-ontario-insurance-regime/" target="_blank" rel="noopener noreferrer">Some People Injured in Hit and Runs Have Benefits Slashed Under New Ontario Insurance Regime.</a> 2026.</p>

            <p className="font-body text-base my-4">Think Insure. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.thinkinsure.ca/insurance-help-centre/car-driving-costs-canada-guide-with-savings-tips.html" target="_blank" rel="noopener noreferrer">What Is The Total Cost Of Owning A Car In Canada?</a> 2026.</p>
            <p className="font-body text-base my-4">Buehler, Ralph, and John Pucher. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.mdpi.com/2071-1050/15/7/5719" target="_blank" rel="noopener noreferrer">Overview of Walking Rates, Walking Safety, and Government Policies to Encourage More and Safer Walking in Europe and North America.</a> Sustainability. 2023.</p>

            <p className="font-body text-base my-4">Vision Zero Network. <a className="text-sky-700 font-semibold hover:!underline" href="https://visionzeronetwork.org/about/what-is-vision-zero/" target="_blank" rel="noopener noreferrer">What Is Vision Zero?</a> n.d.</p>

            <p className="font-body text-base my-4">Walk Toronto. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.walktoronto.ca/" target="_blank" rel="noopener noreferrer">Walk Toronto.</a> n.d.</p>

            <p className="font-body text-base my-4">CTV News Toronto. <a className="text-sky-700 font-semibold hover:!underline" href="https://www.ctvnews.ca/toronto/politics/toronto-city-hall/article/toronto-is-looking-to-have-more-pedestrian-friendly-streets-what-could-that-look-like/" target="_blank" rel="noopener noreferrer">Toronto Is Looking to Have More Pedestrian-Friendly Streets. What Could That Look Like?</a> 2026.</p>
        </>
    );
}