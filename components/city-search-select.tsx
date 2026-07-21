
import { createClient } from "@/lib/supabase/server";

export async function CitySearchSelect() {

    const supabase = await createClient();
    const { data, error } = await supabase
    .from("collisions")
    .select('city')
    .eq("status", "approved")
    .eq("category", "collision")
    .order('city', { ascending: true });

     if (error) {
        throw new Error(`Failed to fetch cities: ${error.message}`);
    }

     const cities = [...new Set(
        data
        .map(row => row.city)
        .filter(Boolean)
    )];
    
    //console.log(cities);

    return(
        <select name="city" id="city" className="px-4 py-0 rounded-md border bg-gray-100 border-gray-200 h-10">
            <option value="All">All Ontario Cities</option>
            {cities.map(city => (
                <option key={city} value={city}>
                {city}
                </option>
            ))}
        </select>
    )

}