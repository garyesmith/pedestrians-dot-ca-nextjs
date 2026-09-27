// Determine the census CDUID (Census District ID) for given latitude and longitude in Ontario
// Retrieval is done by the /api/census endpoint which references the census topojson file in /static

export async function getCensusCDUID(lat:string, lng: string): Promise<String> {

    if (lat.length && lng.length) {
            
        const params = new URLSearchParams({
            lat,
            lng
        });

        const apiUrl = `${origin}/api/census?${params.toString()}`;

        try {
            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            if (response.status === 200) {
                const data = await response.json();
                return data.CDUID as String;
            }
        } catch (error) {
            console.error(`Error retrieving census CDUID:`, error);
            return '' as String;
        }

    } 

    console.log("Invalid lat and lng values. Could not retrieve census CDUID.")
    return '' as String;

};