
export const metadata = {
  title: "Pedestrians.ca | About the site",
  description:
    "Information about the Ontario Pedestrian Collision Tracker website and issues impacting pedestrian safety in Ontario.",
}

export default async function AboutPage() {
    
    return (
        <>
            <h1 className="font-heading text-balanced font-semibold text-xl sm:text-2xl mt-2 mb-9">About this Website</h1>

            <p className="font-body text-lg sm:text-xl font-semibold my-7">This website monitors daily breaking news about pedestrian-involved collisions in Ontario, Canada. Each collision is geocoded and tagged to describe the location, date, time, and number of pedestrians injured or killed.</p>

            <p className="font-body text-base my-4"><img src="/about6.jpg" alt="A busy Toronto corner with pedestrians and streetcars" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-right sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />Pedestrians.ca is maintained by <a className="text-sky-700 hover:!underline" href="https://www.garysmith.ca" target="_blank"  rel="noopener noreferrer">Gary Smith</a>. I’m a web developer living and working in Toronto, Ontario. I have a degree in Computer Science, and I'm currently studying <a className="text-sky-700 hover:!underline" href="https://continuing.torontomu.ca/public/category/courseCategoryCertificateProfile.do?method=load&certificateId=170501" target="_blank"  rel="noopener noreferrer">Geographic Information Systems</a> part time at Toronto Metropolitan University.</p>

            <p className="font-body text-base my-4">If you have feedback about this site, or would like to help me expand its scope to cover additional regions of Canada, please email me at <a className="text-sky-700 hover:!underline" href="mailto:garyesmith@gmail.com">garyesmith@gmail.com</a>.</p>
            
            <p className="font-body text-base my-4">The current collision data can be downloaded in <a className="text-sky-700 hover:!underline" href="/downloads/geojson">GeoJSON</a>, <a className="text-sky-700 hover:!underline whitespace-nowrap" href="/downloads/shapefile">ESRI Shapefile</a>, and <a className="text-sky-700 hover:!underline" href="/downloads/csv">CSV</a> formats. You are welcome to use this data in your own projects. Please let me know if you found it useful, or if you have any suggestions to improve it.</p>

             <p className="font-body text-base my-4">The source code for this project is <a href="https://github.com/garyesmith/pedestrians-dot-ca-nextjs" className="text-sky-700 hover:!underline" target="_blank" rel="nofollow">available on GitHub</a>.</p>
             
            <p className="font-body text-base my-4">All posts here are automatically published to Bluesky at <a href="https://bsky.app/profile/pedestrians.ca" className="text-sky-700 hover:!underline" target="_blank" rel="nofollow">@pedestrians.ca</a>.</p>

            <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1">Don’t governments track this?</h3>

            <p className="font-body text-base my-4">Of course. The Ontario government compiles statistics about traffic collisions and releases <a className="text-sky-700 hover:!underline" href="https://www.ontario.ca/document/ontario-road-safety-annual-reports-orsar" target="_blank"  rel="noopener noreferrer">Ontario Road Safety Annual Reports</a> (ORSARs) every year. Individual police departments also collect statistics.</p>

            <p className="font-body text-base my-4">But there is a long delay between incidents and the release of the government data. For example, as of August 2026, the most most recent ORSAR available describes incidents from 2022. These reports mix pedestrian-related data with other statistics, and do not reflect more recent trends. </p>

            <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1">How accurate is the data on this website?</h3>

            <p className="font-body text-base my-4">It is as accurate as possible given the methodology, which combines automated keyword search scripts with human moderation. Breaking news reports sometimes contain errors, and these errors may be propagated in the data here. And since the news stories are only a snapshot, any corrections or changes (such as an injured pedestrian later dying) may not be reflected in this data.</p>

             <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1">What about cyclists, scooter riders, and others?</h3>

            <p className="font-body text-base my-4">Every type of road user has unique risks, but this website tracks only pedestrian collisions. That means those who are specifically described as pedestrians in news reports, or who are described as not using a vehicle when involved in a collision. One exception is users of mobility scooters, who, like wheelchair users, are classified as pedestrians under Ontario's traffic laws.</p>


            <h1 className="font-heading text-balanced font-semibold text-2xl sm:text-3xl mt-12 mb-4">About Pedestrian Safety</h1>

            <p className="font-body text-base my-4"><img src="/about2.jpg" alt="A photo of a pedestrian crosswalk in Toronto" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-right sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />It is often said that pedestrians are the most vulnerable road users, lacking the protection of helmets, seatbelts, and steel frames. The most recent Ontario road safety report shows that over 100 pedestrians were killed in vehicle collisions in 2022, and over 3,000 were injured.</p>

            <p className="font-body text-base my-4">Even low-speed collisions can kill or seriously injure. At 50 km/h, the default speed limit in Ontario cities and towns, a vehicle driver has an 85% chance of killing any person they strike.</p>

            <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1 clear-both">Isn’t road safety a shared responsibility?</h3>

            <p className="font-body text-base my-4">Yes, but the responsibilities and risks are not shared equally. Pedestrians must obey laws and protect themselves from danger, but do not typically put others at risk when they make a poor decision. Careless and aggressive drivers, on the other hand, endanger everyone.</p>
            
            <p className="font-body text-base my-4">Additionally, road infrastructure and traffic regulations were primarily created with drivers in mind. Pedestrians have historically been afterthoughts in urban planning, treated as a mere "impedance" rather than legitimate road users.</p>

            <p className="font-body text-base my-4"><img src="/about3.jpg" alt="A photo of a pedestrian crosswalk in Toronto" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-left sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />In Ontario’s 2022 road safety report, most pedestrians injured or killed in intersections had the right of way. That same year, 11 pedestrians were killed and 183 were injured while walking or standing on sidewalks. Dutifully following traffic rules does not guarantee safety for pedestrians.</p>

            <p className="font-body text-base my-4">Not every pedestrian crossing outside a marked crosswalk is necessarily breaking the law. There is no single violation called "jaywalking" in Ontario. A mix of regulations dictate when, where and how it is permissible to cross mid-block in each municipality.</p>
            
            <p className="font-body text-base my-4">Traffic rules often implicitly favour driver convenience over safety. For example, in much of North America, right turns on red lights were temporarily legalized in the 1970s to save gasoline during an oil crisis. The rule became permanent, despite creating enormous danger for pedestrians as many drivers look left for a gap in traffic while accelerating to the right. Attempts to overturn right-turn-on-red laws have mostly failed, in part because fears of traffic congestion have superseded the risks to pedestrians.</p>

            <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1">Infrastructure and traffic enforcement</h3>

            <p className="font-body text-base my-4">Inadequate traffic infrastructure can force pedestrians to make dangerous decisions. Too often, crosswalks are placed unreasonably far apart, light cycles are interminably long, crosswalk paint is faded, and “beg buttons” do not work.</p>

            <p className="font-body text-base my-4"><img src="/about5.jpg" alt="A photo of a closed sidewalk in Toronto" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-right sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />Traffic light cycles provide the same amount of time for every pedestrian to cross, whether they are young, old, able-bodied, or disabled. Parked cars, delivery trucks, signage, and construction barricades often obstruct sidewalks, leaving pedestrians to improvise their routes and balance safety with the need to get to their destination on time.</p>

            <p className="font-body text-base my-4">Meanwhile, so-called minor driver infractions such as speeding, rolling stops, blocking crosswalks, or making turns without yielding to pedestrians are rarely enforced strictly. Many people see traffic enforcement as a waste of police resources or a simple "cash grab" despite the fact that far more Canadians are killed by drivers each year than by criminals with guns or knives.</p>
        
            <p className="font-body text-base my-4">Hundreds of thousands of charges against Ontario drivers were withdrawn in 2025 due to traffic court backlogs. In Toronto, automated speed cameras were repeatedly vandalized before being banned altogether by the Ontario government in October of 2025. By May of 2026, Toronto speeding incidents had increased 200%.</p>

            <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1">Vehicle design factors</h3>

            <p className="font-body text-base my-4">In recent decades, personal vehicles have steadily grown in physical size and weight, a practice sometimes known as “carspreading”. This is a result of several factors, including:</p>
            
            <ul className="list-disc pl-6">
                <li className="font-body text-base my-4">marketing that suggests large and tall vehicles are more aggressive and masculine</li>
                <li className="font-body text-base my-4">an "arms race" of well-meaning buyers seeking personal safety inside larger vehicles</li>
                <li className="font-body text-base my-4">the electrification of vehicles through the addition of very heavy batteries</li>
            </ul>

            <p className="font-body text-base my-4">Additionally, the exclusion of SUVS from the strictest levels of environmental regulation in the US made them more profitable for manufacturers, which led to the discontinuing of many compact vehicle models.</p>
            
            <p className="font-body text-base my-4">Larger vehicles are more dangerous for pedestrians, and a recent studying found that taller front-ends on cars may have contributed to hundreds of additional pedestrian deaths in the US compared to traditional lower hoods.</p>
            
            <p className="font-body text-base my-4">Canadian automotive designs and safety standards largely mirror those in the US.</p>

            <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1">Insurance concerns</h3>

            <p className="font-body text-base my-4">Pedestrians who survive serious collisions often have life-changing injuries that lead to physical disability and economic hardship. To make matters worse, car-free pedestrians cannot purchase collision insurance to preemptively protect themselves. If pedestrians are also car owners, they may be covered by their own auto insurance. Otherwise, they are at the mercy of the driver’s insurance, or a government claims fund if a hit-and-run driver cannot be identified.</p>
            <p className="font-body text-base my-4">Recent changes to driver insurance laws in Ontario are intended to save drivers money, but they may also offload even more risk onto pedestrians and hit-and-run victims.</p>

            <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1">"Just buy a car!"</h3>

            <p className="font-body text-base my-4">Not everybody can drive, or wants to. Some people are not physically able to drive, and some find it very stressful. Many new residential buildings do not provide parking for all residents. In dense urban neighbourhoods, driving can be more of a hassle than a convenience.</p>
            
            <p className="font-body text-base my-4">Cars are also much more expensive than they were a few decades ago, with the average cost of car ownership in Canada now exceeding $1,300 per month ($15,600 per year) when leasing, insurance, gasoline, maintenance, and parking are considered. Some people prefer to put that money towards other things, such as rent, mortgage, or food.</p>

            <p className="font-body text-base my-4">Besides, most Canadians already agree there is too much traffic congestion. Every person walking (or riding a bike, or taking public transit) is one less person taking up space in a lane with a large personal vehicle. Everyone, including car owners, benefits when people don't feel compelled to make every trip inside a motorized vehicle.</p>

            <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1">How can this website help?</h3>

            <p className="font-body text-base my-4">On its own, it probably can't. But the more data we have, the better we can determine what changes might be most effective at reducing pedestrian collisions.</p>
            
            <p className="font-body text-base my-4"><img src="/about1.jpg" alt="A photo of a pedestrian crosswalk in Toronto" className="clear-both w-[98%] min-w-[80px] max-w-[640px] mx-0 my-5 sm:float-right sm:w-[42%] sm:mx-4 sm:mb-4 sm:mt-1 border-0 rounded-md" />The long-term goal of this site is to track and compile information over time into a data repository that can be used for GIS analysis. For example, a robust pedestrian collision data set could be used to compare collision rates across time and space, to find patterns in the locations where most collisions most often occur, or to correlate population density with the risk of pedestrian collisions.</p>

            <p className="font-body text-base my-4">Change is possible. A global perspective shows that pedestrian collisions are not just accidents or isolated mistakes, but are instead a result of the collective choices we make as a society. Pedestrian fatality rates in Europe are far lower than in North America, due to different traffic laws, infrastructure designs, and vehicle regulations. Some of what works there could also work in North America.</p>
            
            <p className="font-body text-base my-4">Initiatives such as <a className="text-sky-700 hover:!underline" href="https://visionzeronetwork.org/" target="_blank"  rel="noopener noreferrer">Vision Zero</a> have proved effective in places where they have been rigorously implemented. Advocacy groups like <a className="text-sky-700 hover:!underline" href="https://www.walktoronto.ca/about/" target="_blank"  rel="noopener noreferrer">Walk Toronto</a> continue to push for positive change. Initiatives to <a className="text-sky-700 hover:!underline" href="aHJvbWUyBggAEEUYOdIBCDM0MjBqMGo0qAIAsAIB&sourceid=chrome&source=chrome.ob&ie=UTF-https://www.cp24.com/politics/toronto-city-hall/2026/07/11/toronto-is-looking-to-have-more-pedestrian-friendly-streets-what-could-that-look-like/" target="_blank"  rel="noopener noreferrer">pedestrianize</a> busy city streets and make them accessible to non-drivers are also helping to slowly challenge the idea that public streets are only for those in cars.</p>

            <p className="font-body text-base my-4">Everyone is a pedestrian sometimes, and even the most dedicated driver transforms into a pedestrian when they park and exit their vehicle. Streets that are safer for pedestrians are safer for everyone.</p>

            <hr className="mt-8 mb-2" />

            <h3 className="font-heading text-balanced font-semibold text-lg sm:text-xl mt-8 mb-1">Sources and additional reading</h3>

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