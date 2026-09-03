"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useActionState } from "react";
import { submitModerateForm, FormState } from "@/lib/form-handlers/moderation-form-handler";
import { getArticleThumb } from '@/lib/get-article-thumb';
import { CollisionRecord } from "@/lib/types/collisions";
import { geocodeAddress } from '@/lib/geocode-address';
import { getCensusCDUID } from '@/lib/models/census_districts';

type PedestrianGender = "unknown" | "female" | "male";
type PedestrianOutcome = "injured" | "fatal";

type Pedestrian = {
  id?: string;
  outcome: PedestrianOutcome;
  age: string;
  gender: PedestrianGender;
};

type Props = {
  row: CollisionRecord;
  existingPedestrians: Pedestrian[];
};

const initialState: FormState = {
  success: false,
  message: '',
}

interface geoLocation {
  location: {
    lat: number;
    lng: number;
  }
}

type geoLocationList = geoLocation[];

export function ModerateForm({ row, existingPedestrians }: Props) {

  const router = useRouter();

  const [state, formAction, isPending] = useActionState(submitModerateForm, initialState)
  const [showStatus, setShowStatus] = useState(false);

  const [titleValue, setTitleValue] = useState(row.title ?? "Untitled");
  const [addressValue, setAddressValue] = useState(row.location ?? "");
  const [cityValue, setCityValue] = useState(row.city ?? "");
  const [censusCduidValue, setCensusCduidValue] = useState(row.census_CDUID ?? "");
  const [categoryValue, setCategoryValue] = useState(row.category ?? "collision");
  const [imageUrlValue, setImageUrlValue] = useState(row.image_url ?? "");
  const [geoLat, setGeoLat] = useState(row.latitude?.toString() ?? "");
  const [geoLong, setGeoLong] = useState(row.longitude?.toString() ?? "");
  const [dateValue, setDateValue] = useState(row.collision_date ?? "");
  const [timeValue, setTimeValue] = useState(row.collision_timeofday ?? "");
  const [hitRunChecked, setHitRunChecked] = useState(!!row.hit_and_run_reported);
  const [influenceChecked, setInfluenceChecked] = useState(!!row.under_influence_reported);
  const [vehicleValue, setVehicleValue] = useState(row.vehicle_type ?? "unknown");
  const [roadValue, setRoadValue] = useState(row.road_type ?? "unknown");
  const [geoError, setGeoError] = useState("");

  const [pedestrians, setPedestrians] = useState<Pedestrian[]>(existingPedestrians);

  const injuredCount = pedestrians.filter(
    p => p.outcome === "injured"
  ).length;

  const fatalCount = pedestrians.filter(
    p => p.outcome === "fatal"
  ).length;
    
  useEffect(() => {
    if (state.message) {
      if (state.message!='Article hidden.') {
        setShowStatus(true);
      }
      router.refresh();
    }
  }, [state]); 

  const updatePedestrian = (
    index: number,
    field: "age" | "gender" | "outcome",
    value: string
  ) => {
    setPedestrians(current =>
      current.map((pedestrian, i) =>
        i === index
          ? { ...pedestrian, [field]: value }
          : pedestrian
      )
    );
  }

  const handleGetThumb = async () => {
    const imageUrl = await getArticleThumb(row.id, row.url);
    if (imageUrl != null && imageUrl.length) {
      setImageUrlValue(imageUrl);
    } else {
      setImageUrlValue('/icon-error.png');
    }
  }

  const handleGeocodeAndCity = async () => {
    if (addressValue) {
        var searchAddress=addressValue;
        if (!addressValue.toLowerCase().includes('canada')) {
          searchAddress+=', Canada';
        }
        if (!addressValue.toLowerCase().includes(', on') && !addressValue.toLowerCase().includes(',on')) {
          searchAddress=searchAddress.replace(', Canada', ', ON, Canada');
        } 
        if (typeof cityValue == "undefined" || !cityValue.length) {
          var cityAddress:string=searchAddress.replace(', ON, Canada','');
          var cityPart:Array<string> = cityAddress.split(',');
          var city:string|undefined = cityPart.at(-1);
          if (typeof city != "undefined") {
            setCityValue(city.trim());
          }
        }
        if (searchAddress!=addressValue) {
          setAddressValue(searchAddress);
        }
        var geoData = (await geocodeAddress(searchAddress)) as geoLocationList;
        if (geoData && geoData.length) {
          setGeoLat(geoData[0].location.lat.toString());
          setGeoLong(geoData[0].location.lng.toString());
          setGeoError("");
          const cduid:String=await getCensusCDUID(geoData[0].location.lat.toString(), geoData[0].location.lng.toString());
          if (typeof cduid == "string") {
            setCensusCduidValue(cduid);
          }
        } else {
          setGeoLat("");
          setGeoLong("");
          setGeoError("Geolocation failed. Please edit the address and try again.");
        }
    }
  } 

  function trimAndSetCityValue(cityInput:string) {
    setCityValue(cityInput.trim());
  }

  return (
    <form 
      className="p-0 m-0 relative" 
      action={formAction}
      onChange={() => setShowStatus(false)}
    >
      <div key={row.updated_at}>
        <input type="hidden" name="article-id" defaultValue={row.id} />

        <input
          type="hidden"
          name="pedestrians"
          value={JSON.stringify(pedestrians)}
        />

        <div className="mt-4">
          <p className="w-full">
            <label htmlFor="title" className="font-bold text-base inline-block w-[70px]">Title:</label>
            <input type="text" 
              id="title" 
              name="title"
              className="w-[89%] text-base max-w-[1024px] font-bold w-96 m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded" 
              defaultValue={titleValue}
              onChange={(e) => setTitleValue(e.target.value)} 
            /> 
            <a href={row.url} target="_blank" className="bg-sky-500 hover:bg-sky-700 text-base text-white font-bold py-1 px-2 rounded">
              ⇗
            </a>
          </p>
          <p className="w-full">
            <label htmlFor="category" className="font-bold inline-block w-[70px]">Category:</label>
            <select
              id="category"
              name="category"
              defaultValue={categoryValue}
              required
              onChange={(e) => setCategoryValue(e.target.value)}
              className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
            >
              <option value="collision">Collision</option>
              <option value="news">News</option>
            </select>
          </p>
          {categoryValue=="news" &&
          <div className="w-full my-3 clear-both h-[30px]">
            <button
              id="get_thumbnail"
              name="get_thumbnail"
              type="button"
              onClick={handleGetThumb} 
              className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-bold py-1 px-2 rounded float-left"
            >Get Thumbnail</button>
            {imageUrlValue && <input id="image_url" name="image_url" type="hidden" disabled defaultValue={imageUrlValue} />}
            {imageUrlValue && <img src={imageUrlValue} className="w-[28px] h-auto block float-left ml-2" />}
          </div>
          }
          {categoryValue=="collision" &&
          <p className="w-full">
            <label htmlFor="address" className="font-bold inline-block w-[70px]">Location:</label>
            <input
              id="address"
              name="address"
              type="text"
              defaultValue={addressValue}
              onChange={(e) => setAddressValue(e.target.value)} 
              className="w-96 m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
            />
            <button
              id="geocode"
              name="geocode"
              type="button"
              onClick={handleGeocodeAndCity} 
              className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-bold py-1 px-2 rounded disabled:hidden"
            >Geolocate ⌖</button>
            {cityValue && addressValue && geoLat && geoLong && <>
              <br />
              <label className="font-bold ml-0">Coordinates:</label><input type="text" name="latitude" defaultValue={geoLat} onChange={(e) => setGeoLat(e.target.value)}  className="m-1 bg-gray-100 text-sm py-1 w-24 px-2 rounded" />
              <span>,</span>
              <input type="text" name="longitude" defaultValue={geoLong} onChange={(e) => setGeoLong(e.target.value)} className="m-1 bg-gray-100 text-sm py-1 w-24 px-2 rounded" />
              {geoError && <span className="text-sm text-red-400">&nbsp; {geoError}</span>}
              <span className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-bold py-1 px-2 rounded"><a href={`https://maps.google.com/?q=${geoLat},${geoLong}`} className="font-bold hover:underline" target="_blank">
                  Map ⇗</a>
              </span>
              <label htmlFor="city" className="font-bold ml-4">City:</label>
              <input 
                type="text"
                name="city"
                id="city"
                className="w-48 m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
                defaultValue={cityValue}
                onChange={(e) => trimAndSetCityValue(e.target.value)} 
                required
              />
              <label htmlFor="city" className="font-bold ml-4">Census CDUID:</label>
              <input 
                type="text"
                name="census_CDUID"
                id="census_CDUID"
                maxLength={4}
                pattern="35\d{2}"
                className="w-24 m-1 bg-gray-100 text-sm text-black select-none py-1 px-2 rounded"
                defaultValue={censusCduidValue}
              />
              &nbsp;<a className="text-sky-600 hover:underline" href="https://public.opendatasoft.com/explore/assets/georef-canada-census-division/view/?orderBy=year+ASC&refine=prov_name_en%3AOntario&page=1" target="_blank">List ⇗</a>         </>}
          </p>
          }
          
          <div className="w-full flex flex-col lg:flex-row gap-4 mt-3">
            <div className="flex-1">
              <b>Date{categoryValue=="collision" && ` & Time` }</b><br />
              <label htmlFor="collision-date" className="w-12 inline-block hidden">Date:</label>
              <input
                id="collision-date"
                name="collision-date"
                defaultValue={dateValue}
                onChange={(e) => setDateValue(e.target.value)} 
                type="date"
                required
                className="m-1 ml-0 bg-gray-100 text-sm text-black py-1 px-2 rounded min-w-[120px]"
              />
              {categoryValue=="collision" && <>
              <br />
              <label htmlFor="collision-timeofday"  className="w-12 inline-block hidden">Time:</label>
              <select
                id="collision-timeofday"
                name="collision-timeofday"
                defaultValue={timeValue}
                onChange={(e) => setTimeValue(e.target.value)} 
                required
                className="m-1 ml-0 bg-gray-100 text-sm text-black py-1 px-2 rounded min-w-[120px]"
              >
                <option value="Unknown Time">Unknown Time</option>
                <option value="Before Sunrise">Before Dawn</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
                <option value="After Sunset">After Sunset</option>
              </select>
              </>}
            </div>

            {categoryValue=="collision" &&
            <div className="flex-1">
              <b>Pedestrian Counts</b><br />
              <p>
                <span className="w-24 inline-block">Injuries:</span>
                <span className="inline-block m-1 text-sm text-black py-1 px-2 min-w-[40px]">
                  {injuredCount}
                </span>
              </p>
              <p>
                <span className="w-24 inline-block">Fatalities:</span>
                <span className="inline-block m-1 text-sm text-black py-1 px-2 min-w-[40px]">
                  {fatalCount}
                </span>
              </p>
            </div>}

            {categoryValue=="collision" &&
            <div className="flex-">
              <b>Context</b><br />
              <p className="whitespace-nowrap">
                <label htmlFor="vehicle-type" className="w-24 inline-block">Vehicle Type:</label>
                <select
                  id="vehicle-type"
                  name="vehicle-type"
                  defaultValue={vehicleValue}
                  onChange={(e) => setVehicleValue(e.target.value)}
                  className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded min-w-[180px]"
                >
                  <option value="unknown">Unknown</option>
                  <option value="car">Passenger Car</option>
                  <option value="suv">SUV</option>
                  <option value="pickup">Pickup Truck</option>
                  <option value="commercial">Commercial Truck/Van</option>
                  <option value="transport">Transport Truck</option>
                  <option value="bus">Bus</option>
                  <option value="streetcar">Streetcar or LRT</option>
                  <option value="train">Train</option>
                  <option value="motorcycle">Motorcycle</option>
                  <option value="ebike">E-Bike</option>
                  <option value="other">Other</option>
                </select>
              </p>
              <p className="whitespace-nowrap">
                <label htmlFor="road-type" className="w-24 inline-block">Road Type:</label>
                <select
                  id="road-type"
                  name="road-type"
                  defaultValue={roadValue}
                  onChange={(e) => setRoadValue(e.target.value)}
                  className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded min-w-[180px]"
                >
                  <option value="unknown">Unknown</option>
                  <option value="local">Local Road (30-49 km/h)</option>
                  <option value="major">Major Road (50-79 km/h)</option>
                  <option value="highway">Highway (80-99 km/h)</option>
                  <option value="400_series">400 Series (100+ km/h)</option>
                  <option value="private_parking_lot">Private (Parking Lot)</option>
                  <option value="private_driveway">Private (Driveway)</option>
                  <option value="private_other">Private (Other)</option>
                  <option value="railway_line">Railway Line</option>
                  <option value="dirt">Dirt Road</option>
                  <option value="park">Park</option>
                  <option value="sidewalk">Sidewalk or Median</option>
                  <option value="other">Left Roadway</option>
                </select>
              </p>
            </div>}
            
            <div className="flex-1">
              {categoryValue=="collision" && <p>
                <b>Factors</b><br />
                <input 
                  name="hit-and-run" 
                  id="hit-and-run" 
                  type="checkbox" 
                  value="true"
                  checked={hitRunChecked}
                  onChange={(e) => setHitRunChecked(e.target.checked)}
                />&nbsp;
                <label htmlFor="hit-and-run">Hit &amp; Run</label>
              </p>}
              {categoryValue=="collision" && <p>
                <input 
                  name="under-influence" 
                  id="under-influence" 
                  type="checkbox" 
                  value="true"
                  checked={influenceChecked}
                  onChange={(e) => setInfluenceChecked(e.target.checked)}
                />&nbsp;
                <label htmlFor="under-influence">DUI</label>
              </p>}

              <p className="block absolute w-[200px] h-auto text-right right-0 bottom-0">
                <button
                  type="submit"
                  name="status"
                  value="hidden"
                  formNoValidate
                  disabled={isPending}
                  className="bg-red-500 hover:bg-red-700 min-w-[100px] text-sm text-white font-bold py-1 px-2 rounded mt-2"
                >
                  {isPending ? "Sending..." : "Hide"}
                </button>
                <br />
                <button
                  type="submit"
                  name="status"
                  value="draft"
                  disabled={isPending}
                  className="bg-slate-400 hover:bg-slate-600 min-w-[100px] text-sm text-white font-bold py-1 px-2 rounded mt-2"
                >
                  {isPending ? "Sending..." : "Save Draft"}
                </button>
                <br />
                <button
                  type="submit"
                  name="status"
                  value="approved"
                  disabled={isPending}
                  className="bg-green-500 hover:bg-green-700 min-w-[100px] text-sm text-white font-bold py-1 px-2 rounded mt-2"
                >
                  {isPending ? "Sending..." : "Approve"}
                </button>
              </p>
            </div>
            <div className="flex-1"><p>&nbsp;</p></div>
          </div>
        </div>

        {/* render pedestrian rows */}
        <div className="mt-4">
          {pedestrians.map((pedestrian, index) => (
            <div
              key={pedestrian.id ?? index}
              className="first:border-t border-b border-slate-200 py-1 my-1 w-3/4"
            >

              <span className="inline-block mr-2">Pedestrian #{index + 1}</span>

              {/* Gender */}
              <select
                value={pedestrian.gender}
                onChange={(e) => {
                  const value = e.target.value as PedestrianGender;

                  setPedestrians(prev =>
                    prev.map((p, i) =>
                      i === index
                        ? { ...p, gender: value }
                        : p
                    )
                  );
                }}
                className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
              >
                <option value="unknown">of unknown gender</option>
                <option value="female">female</option>
                <option value="male">male</option>
              </select>

              {/* Age */}
              <label className="ml-4 mr-2">
                age
              </label>
              <select
                value={pedestrian.age}
                onChange={(e) => {
                  const value = e.target.value;

                  setPedestrians(prev =>
                    prev.map((p, i) =>
                      i === index
                        ? { ...p, age: value }
                        : p
                    )
                  );
                }}
                className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
              >
                <option value="unknown">unknown</option>
                <option value="infant">infant</option>
                <option value="child">child</option>
                <option value="teenager">teenager</option>
                <option value="adult">adult</option>
                <option value="senior">senior</option>
                <option value="20s">20s</option>
                <option value="30s">30s</option>
                <option value="40s">40s</option>
                <option value="50s">50s</option>
                <option value="60s">60s</option>
                <option value="70s">70s</option>
                <option value="80s">80s</option>
                <option value="90s">90s</option>
                <option value="100+">100+</option>
              </select>

              {/* Outcome */}
              <label className="mx-2">
                was
              </label>

              <select
                value={pedestrian.outcome}
                onChange={(e) => {
                  const outcome = e.target.value as "injured" | "fatal";

                  setPedestrians(prev =>
                    prev.map((p, i) =>
                      i === index
                        ? { ...p, outcome }
                        : p
                    )
                  );
                }}
                className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
              >
                <option value="injured">injured</option>
                <option value="fatal">a fatality</option>
              </select>

              {/* Delete */}
              <button
                type="button"
                onClick={() => {
                  setPedestrians(prev =>
                    prev.filter((_, i) => i !== index)
                  );
                }}
                className="ml-4 bg-red-500 hover:bg-red-700 text-white text-sm font-bold py-1 px-2 rounded"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {categoryValue=="collision" && <button
          type="button"
          onClick={() => {
            setPedestrians(prev => [
              ...prev,
              {
                outcome: "injured",
                age: "unknown",
                gender: "unknown",
              },
            ]);
          }}
          className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-bold py-1 px-2 rounded"
        >
          + Add Pedestrian
        </button>}

      </div>
      {showStatus && state.message && (
        <div
          className={`mt-5 p-3 text-left w-1/2 rounded text-sm  ${
            state.success ? 'bg-green-100 text-green-800 uppercase' : 'bg-red-100 text-red-800'
          }`}
        >
          {state.message}
        </div>
      )}
    </form>
    
  );
}
