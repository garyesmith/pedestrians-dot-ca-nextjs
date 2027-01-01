"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useActionState } from "react";
import { submitModerateForm, FormState } from "@/lib/form-handlers/moderation-form-handler";
import { getCollisionThumb } from '@/lib/get-collision-thumb';
import { CollisionRecord } from "@/lib/types/collisions";
import { geocodeAddress } from '@/lib/geocode-address';
import { getCensusCDUID } from '@/lib/models/census-districts';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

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
  const [urlValue, setUrlValue] = useState(row.url ?? "Untitled");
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
      if (state.message!='Collision hidden.') {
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
    const imageUrl = await getCollisionThumb(row.id, row.url);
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
        <Input type="hidden" name="collision-id" defaultValue={row.id} />
        <Input
          type="hidden"
          name="pedestrians"
          value={JSON.stringify(pedestrians)}
        />

        <div className="mt-4">
          <p className="w-full flex items-center">
            <Label htmlFor="title" className="w-[100px] shrink-0 text-base">
              Title:
            </Label>
            <Input
              type="text"
              id="title"
              name="title"
              className="flex-1 max-w-[720px] !text-base my-1 bg-gray-100 text-black py-1 px-2 rounded"
              defaultValue={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
            />
          </p>

          <p className="w-full flex items-center">
            <Label htmlFor="url" className="w-[100px] shrink-0 text-base">
              URL:
            </Label>
            <Input
              type="text"
              id="url"
              name="url"
              className="flex-1 max-w-[640px] !text-base my-1 bg-gray-100 text-black py-1 px-2 rounded"
              defaultValue={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
            />
            <a
              href={row.url}
              target="_blank"
              className="bg-sky-500 hover:bg-sky-700 w-auto text-sm text-white font-heading py-1 py-2 px-2 ml-2 rounded"
            >
              Open ⇗
            </a>
          </p>

          <p className="w-full flex items-center">
            <Label htmlFor="category" className="w-[100px] shrink-0 text-base">
              Category:
            </Label>
            <select
              id="category"
              name="category"
              defaultValue={categoryValue}
              required
              onChange={(e) => setCategoryValue(e.target.value)}
              className="mx-0 h-9 border border-input shadow-sm transition-colors file:border-0 file:bg-transparent file:text-base file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-base m-1 bg-gray-100 text-base text-black py-1 px-2 rounded"
            >
              <option value="collision">Collision</option>
              <option value="news">News</option>
            </select>
          </p>

          {categoryValue == "news" && (
            <div className="w-full flex items-center py-2 pl-[100px]">
              <Button
                id="get_thumbnail"
                name="get_thumbnail"
                type="button"
                onClick={handleGetThumb}
                className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-heading py-1 px-4 rounded"
              >
                Get Thumbnail ▣
              </Button>

              {imageUrlValue && (
                <Input
                  id="image_url"
                  name="image_url"
                  type="hidden"
                  disabled
                  defaultValue={imageUrlValue}
                />
              )}

              {imageUrlValue && (
                <img
                  src={imageUrlValue}
                  className="w-[35px] rounded-sm h-auto block ml-2"
                />
              )}
            </div>
          )}

          {categoryValue == "collision" && (
            <p className="w-full flex items-center py-2">
              <Label htmlFor="address" className="w-[100px] shrink-0 text-base">
                Location:
              </Label>
              <Input
                id="address"
                name="address"
                type="text"
                defaultValue={addressValue}
                onChange={(e) => setAddressValue(e.target.value)}
                className="w-96 my-0 ml-0 mr-2 bg-gray-100 text-base text-black py-1 px-2 rounded"
              />
              <Button
                id="geocode"
                name="geocode"
                type="button"
                onClick={handleGeocodeAndCity}
                className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-heading py-1 px-2 rounded disabled:hidden"
              >
                Geolocate ⌖
              </Button>
            </p>
          )}

          {categoryValue == "collision" &&
            cityValue &&
            addressValue &&
            geoLat &&
            geoLong && (
              <p className="w-full flex items-center py-2">
                <Label className="w-[100px] shrink-0 text-base">Coords:</Label>
                <Input
                  type="text"
                  name="latitude"
                  defaultValue={geoLat}
                  onChange={(e) => setGeoLat(e.target.value)}
                  className="m-1 bg-gray-100 text-base py-1 w-24 px-2 rounded"
                />
                <span>,</span>
                <Input
                  type="text"
                  name="longitude"
                  defaultValue={geoLong}
                  onChange={(e) => setGeoLong(e.target.value)}
                  className="m-1 bg-gray-100 text-base py-1 w-24 px-2 rounded"
                />
                {geoError && (
                  <span className="text-base text-red-400">
                    &nbsp; {geoError}
                  </span>
                )}
                <span className="bg-sky-500 hover:bg-sky-700 text-base text-white py-1 px-2 rounded">
                  <a
                    href={`https://maps.google.com/?q=${geoLat},${geoLong}`}
                    className="font-heading hover:underline"
                    target="_blank"
                  >
                    Map ⇗
                  </a>
                </span>
              </p>
            )}

          {categoryValue == "collision" &&
            cityValue &&
            addressValue &&
            geoLat &&
            geoLong && (
              <p className="w-full flex items-center py-2">
                <Label htmlFor="city" className="w-[100px] shrink-0 text-base">
                  City:
                </Label>
                <Input
                  type="text"
                  name="city"
                  id="city"
                  className="w-48 m-1 bg-gray-100 text-base text-black py-1 px-2 rounded"
                  defaultValue={cityValue}
                  onChange={(e) => trimAndSetCityValue(e.target.value)}
                  required
                />

                <Label htmlFor="city" className="ml-6 mr-2">
                  Census CDUID:
                </Label>
                <Input
                  type="text"
                  name="census_CDUID"
                  id="census_CDUID"
                  maxLength={4}
                  pattern="35\d{2}"
                  className="w-24 m-1 bg-gray-100 text-base text-black select-none py-1 px-2 rounded"
                  defaultValue={censusCduidValue}
                />

                &nbsp;
                <a
                  className="text-sky-600 hover:underline"
                  href="https://public.opendatasoft.com/explore/assets/georef-canada-census-division/view/?orderBy=year+ASC&refine=prov_name_en%3AOntario&page=1"
                  target="_blank"
                >
                  List ⇗
                </a>
              </p>
            )}

          <p className="w-full flex items-center py-2">
            <Label htmlFor="collision-date" className="w-[100px] shrink-0 text-base">
              Date:
            </Label>
            <Input
              id="collision-date"
              name="collision-date"
              defaultValue={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
              type="date"
              required
              className="w-[150px] m-1 ml-0 bg-gray-100 !text-base text-black py-1 px-2 rounded shrink-0"
            />

            {categoryValue == "collision" && (
              <Label
                htmlFor="collision-timeofday"
                className="w-12 hidden"
              >
                Time:
              </Label>
            )}

            {categoryValue == "collision" && (
              <select
                id="collision-timeofday"
                name="collision-timeofday"
                defaultValue={timeValue}
                onChange={(e) => setTimeValue(e.target.value)}
                required
                className="w-[150px] mx-0 h-9 border border-input shadow-sm transition-colors file:border-0 file:bg-transparent file:text-base file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-base m-1 bg-gray-100 text-base text-black py-1 px-2 rounded"
              >
                <option value="Unknown Time">Unknown Time</option>
                <option value="Before Sunrise">Before Dawn</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
                <option value="After Sunset">After Sunset</option>
              </select>
            )}
          </p>

          {categoryValue == "collision" && (
            <p className="w-full flex items-center py-2">
              <Label htmlFor="vehicle-type" className="w-[100px] shrink-0 text-base">
                Vehicle Type:
              </Label>
              <select
                id="vehicle-type"
                name="vehicle-type"
                defaultValue={vehicleValue}
                onChange={(e) => setVehicleValue(e.target.value)}
                className="mx-0 h-9 border border-input shadow-sm transition-colors file:border-0 file:bg-transparent file:text-base file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-base m-1 ml-0 bg-gray-100 text-base text-black py-1 px-2 rounded"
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

              <Label htmlFor="road-type" className="w-20 inline-block ml-10 mr-2 text-base">
                Road Type:
              </Label>
              <select
                id="road-type"
                name="road-type"
                defaultValue={roadValue}
                onChange={(e) => setRoadValue(e.target.value)}
                className="mx-0 h-9 border border-input shadow-sm transition-colors file:border-0 file:bg-transparent file:text-base file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-base m-1 bg-gray-100 text-base text-black py-1 px-2 rounded"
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
          )}

          {categoryValue == "collision" && (
            <p className="w-full flex items-center py-2">
              <Label htmlFor="vehicle-type" className="w-[100px] shrink-0 text-base">
                Factors:
              </Label>
              <input
                name="hit-and-run"
                id="hit-and-run"
                type="checkbox"
                value="true"
                checked={hitRunChecked}
                className="p-4 h-auto mr-2"
                onChange={(e) => setHitRunChecked(e.target.checked)}
              />
              <Label htmlFor="hit-and-run" className="text-base">Hit &amp; Run</Label>

              <input
                name="under-influence"
                id="under-influence"
                type="checkbox"
                value="true"
                checked={influenceChecked}
                className="p-4 h-auto ml-8 mr-2"
                onChange={(e) => setInfluenceChecked(e.target.checked)}
              />
              <Label htmlFor="under-influence" className="text-base">DUI</Label>
            </p>
          )}

          {categoryValue == "collision" && (
            <p className="w-full flex items-center py-2">
              <Label className="w-[100px] shrink-0 text-base">
                Pedestrians:
              </Label>
              <span className="text-base text-black py-1 pr-2 min-w-[40px]">
                {injuredCount} Injured and {fatalCount} Fatal
              </span>
            </p>
          )}

          <p className="block absolute w-[200px] h-auto text-right right-0 bottom-0">
            <Button
              type="submit"
              name="status"
              value="hidden"
              formNoValidate
              disabled={isPending}
              className="bg-red-500 hover:bg-red-700 min-w-[100px] shrink-0 text-sm text-white font-heading py-1 px-2 rounded mt-2"
            >
              {isPending ? "Sending..." : "Hide"}
            </Button>
            <br />

            <Button
              type="submit"
              name="status"
              value="draft"
              disabled={isPending}
              className="bg-slate-400 hover:bg-slate-600 min-w-[100px] shrink-0 text-sm text-white font-heading py-1 px-2 rounded mt-2"
            >
              {isPending ? "Sending..." : "Save Draft"}
            </Button>
            <br />

            <Button
              type="submit"
              name="status"
              value="approved"
              disabled={isPending}
              className="bg-green-500 hover:bg-green-700 min-w-[100px] shrink-0 text-sm text-white font-heading py-1 px-2 rounded mt-2"
            >
              {isPending ? "Sending..." : "Approve"}
            </Button>
          </p>
        </div>

        {/* render pedestrian rows */}
        <div className="mt-1 pl-[100px]">
          {pedestrians.map((pedestrian, index) => (
            <div
              key={pedestrian.id ?? index}
              className="py-2 m-0 w-full"
            >
              <span className="mr-2">
                Pedestrian #{index + 1}
              </span>

              {/* Gender */}
              <select
                value={pedestrian.gender}
                onChange={(e) => {
                  const value = e.target.value as PedestrianGender;

                  setPedestrians((prev) =>
                    prev.map((p, i) =>
                      i === index
                        ? { ...p, gender: value }
                        : p
                    )
                  );
                }}
                className="mx-0 h-9 border border-input shadow-sm transition-colors file:border-0 file:bg-transparent file:text-base file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-base m-1 bg-gray-100 text-base text-black py-1 px-2 rounded"
              >
                <option value="unknown">of unknown gender</option>
                <option value="female">female</option>
                <option value="male">male</option>
              </select>

              {/* Age */}
              <Label className="mx-2">
                age
              </Label>
              <select
                value={pedestrian.age}
                onChange={(e) => {
                  const value = e.target.value;

                  setPedestrians((prev) =>
                    prev.map((p, i) =>
                      i === index
                        ? { ...p, age: value }
                        : p
                    )
                  );
                }}
                className="mx-0 h-9 border border-input shadow-sm transition-colors file:border-0 file:bg-transparent file:text-base file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-base m-1 bg-gray-100 text-base text-black py-1 px-2 rounded"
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
              <Label className="mx-2">
                was
              </Label>

              <select
                value={pedestrian.outcome}
                onChange={(e) => {
                  const outcome =
                    e.target.value as "injured" | "fatal";

                  setPedestrians((prev) =>
                    prev.map((p, i) =>
                      i === index
                        ? { ...p, outcome }
                        : p
                    )
                  );
                }}
                className="mx-0 h-9 border border-input shadow-sm transition-colors file:border-0 file:bg-transparent file:text-base file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-base m-1 bg-gray-100 text-base text-black py-1 px-2 rounded"
              >
                <option value="injured">injured</option>
                <option value="fatal">a fatality</option>
              </select>

              {/* Delete */}
              <Button
                type="button"
                onClick={() => {
                  setPedestrians((prev) =>
                    prev.filter((_, i) => i !== index)
                  );
                }}
                className="ml-4 bg-red-500 hover:bg-red-700 text-white text-sm font-heading py-1 px-2 rounded"
              >
                Remove
              </Button>
            </div>
          ))}
        </div>

        {categoryValue == "collision" && (
          <Button
            type="button"
            onClick={() => {
              setPedestrians((prev) => [
                ...prev,
                {
                  outcome: "injured",
                  age: "unknown",
                  gender: "unknown",
                },
              ]);
            }}
            className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-heading py-1 px-3 ml-[100px] rounded"
          >
            Add Pedestrian +
          </Button>
        )}
      </div>

      {showStatus && state.message && (
        <div
          className={`mt-5 p-3 text-left w-1/2 rounded text-base ${
            state.success
              ? "bg-green-100 text-green-800 uppercase"
              : "bg-red-100 text-red-800"
          }`}
        >
          {state.message}
        </div>
      )}
    </form>
  );

}
